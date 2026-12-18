"""Pruebas sin red de las métricas locales de Adecuación Funcional."""

import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
from langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel
from langchain_core.messages import AIMessage

from server.agents.functional_adequacy.agent import FunctionalAdequacyAgent
from server.agents.functional_adequacy.schemas import CodeEvidence
from server.app import execution_service, local_execution_metrics, pipeline_service
from server.app.usage_reporting import ReportingModel
from server.infrastructure import execution_events
from server.infrastructure.execution_events import (
    action_event,
    execution_event_scope,
    record_event,
)
from server.run_functional_adequacy import main


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "offline")
    monkeypatch.setattr(execution_service.tracing, "setup", lambda: None)
    forbidden = Mock(side_effect=AssertionError("No debe crearse un cliente del backend"))
    monkeypatch.setattr(execution_service, "default_callback_sink", forbidden)
    monkeypatch.setattr(pipeline_service, "default_callback_sink", forbidden)
    yield
    forbidden.assert_not_called()


@pytest.fixture
def paths(tmp_path):
    source = tmp_path / "input.json"
    source.write_text("{}", encoding="utf-8")
    result = tmp_path / "result.json"
    return [str(source), "--output", str(result)], result, tmp_path / "result.metrics.json"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def test_exploratory_cli_isolates_runs_and_records_actual_graph_nodes(paths, monkeypatch):
    args, result, metrics = paths
    monkeypatch.setattr(execution_service, "build_model", Mock(side_effect=AssertionError))
    journal = execution_events.execution_event_buffer()
    with execution_event_scope(42):
        assert main(args) == 0
        first = read(metrics)
        record_event("phase.changed", name="outer")
        assert main(args) == 0
    second = read(metrics)
    assert first["execution_id"] != second["execution_id"]
    assert {item["streamId"] for item in first["events"]}.isdisjoint(
        item["streamId"] for item in second["events"]
    )
    assert [event["kind"] for _, _, event in journal.pending()] == [
        "execution.started", "phase.changed", "execution.finished",
    ]
    assert read(result)["audit_mode"] == "exploratory"
    for report in (first, second):
        assert report["status"] == "completed" and report["error_type"] is None
        assert report["tokens"] == {"input_tokens": None, "output_tokens": None, "estimated_tokens": 0}
        assert not any(item["kind"] == "model.finished" for item in report["events"])
        nodes = {item["name"]: item["metadata"]["seconds"] for item in report["events"]
                 if item["kind"] == "node.finished"}
        assert {"prepare", "exploratory_analysis", "build_exploratory_results"} <= nodes.keys()
        assert all(0 <= seconds <= report["duration_seconds"] for seconds in nodes.values())


def test_export_separates_total_and_action_duration_and_keeps_original_result(paths, monkeypatch):
    args, result, default = paths
    custom = result.parent / "reports" / "metrics.json"
    clock = [100.0]
    monkeypatch.setattr(local_execution_metrics, "perf_counter", lambda: clock[0])
    monkeypatch.setattr(execution_events, "monotonic", lambda: clock[0])
    original = {"results": [], "recommendations": ["Información privada"]}

    async def run(self, **kwargs):
        assert "execution_ids" not in kwargs
        clock[0] += 3
        with action_event("tool", name="inspect"):
            clock[0] += 2
        return original

    monkeypatch.setattr(pipeline_service.GenericPipelineService, "run", run)
    assert main([*args, "--metrics-output", str(custom)]) == 0
    assert not default.exists()
    assert result.read_text(encoding="utf-8") == json.dumps(original, indent=2, ensure_ascii=False) + "\n"
    report = read(custom)
    assert "privada" not in custom.read_text(encoding="utf-8")
    assert report["duration_seconds"] == 5
    [tool] = [item for item in report["events"] if item["kind"] == "tool.finished"]
    assert tool["metadata"]["seconds"] == 2
    assert tool["name"] == "inspect"


def test_requirements_cli_counts_each_call_once_with_nested_langchain(paths, monkeypatch):
    args, result, metrics = paths
    payload = {
        "requirements": [{"requirement_id": key, "description": key} for key in ("r1", "r2")],
        "code_fragments": [{"fragment_id": "f", "file_path": "a.py", "code": "pass"}],
    }
    (result.parent / "input.json").write_text(json.dumps(payload), encoding="utf-8")
    evidence = CodeEvidence(fragment_id="f", file_path="a.py", similarity=0.5)
    monkeypatch.setattr(FunctionalAdequacyAgent, "_retrieve_candidates",
                        lambda self, state: {"candidates": {"r1": [evidence], "r2": [evidence]}})
    model = FakeMessagesListChatModel(responses=[
        AIMessage(content='{"status":"cumple","justification":"Evidencia privada."}',
                  usage_metadata={"input_tokens": incoming, "output_tokens": outgoing,
                                  "total_tokens": incoming + outgoing})
        for incoming, outgoing in [(7, 3), (11, 4)]
    ])
    monkeypatch.setattr(execution_service, "build_model",
                        lambda settings, credentials: SimpleNamespace(settings=settings, generate=model.ainvoke))
    assert main(args) == 0
    assert read(result)["fulfilled_requirements"] == 2
    assert "privada" not in metrics.read_text(encoding="utf-8")
    report = read(metrics)
    calls = [item for item in report["events"] if item["kind"] == "model.finished"]
    wrappers = [item for item in calls if item["name"] == "text_model"]
    native = [item for item in calls if item["name"] == "chat_model"]
    assert [item["sourceId"] for item in native] == [item["actionId"] for item in wrappers]
    for group in (native, wrappers):
        assert [item["metadata"]["input_tokens"] for item in group] == [7, 11]
        assert [item["metadata"]["output_tokens"] for item in group] == [3, 4]
    assert report["tokens"] == {"input_tokens": 18, "output_tokens": 7, "estimated_tokens": 0}


@pytest.mark.parametrize("text_only", [False, True])
def test_native_model_preserves_counts_directly_or_through_text_adapter(paths, text_only):
    _, _, metrics = paths
    model = FakeMessagesListChatModel(responses=[AIMessage(content="ok", usage_metadata={
        "input_tokens": 5, "output_tokens": 1, "total_tokens": 6,
    })])

    async def generate(prompt):
        return (await model.ainvoke(prompt)).content

    with local_execution_metrics.local_execution_metrics(metrics):
        if text_only:
            asyncio.run(ReportingModel(SimpleNamespace(generate=generate), None, None).generate("private"))
        else:
            asyncio.run(model.ainvoke("private"))
    assert read(metrics)["tokens"] == {"input_tokens": 5, "output_tokens": 1, "estimated_tokens": 0}


@pytest.mark.parametrize(("usage", "expected"), [
    (None, (None, None, 3)),
    ({"input_tokens": 0, "output_tokens": 0}, (0, 0, 0)),
    ({"input_tokens": 9}, (9, None, 1)),
    ({"output_tokens": 2}, (None, 2, 2)),
    (SimpleNamespace(prompt_token_count=6, candidates_token_count=3), (6, 3, 0)),
])
def test_usage_preserves_missing_partial_zero_and_reported_counts(paths, usage, expected):
    _, _, metrics = paths
    response = SimpleNamespace(content="ok", usage_metadata=usage)
    delegate = SimpleNamespace(generate=AsyncMock(return_value=response))
    with local_execution_metrics.local_execution_metrics(metrics):
        asyncio.run(ReportingModel(delegate, None, None).generate("input"))
    report = read(metrics)
    [call] = [item for item in report["events"] if item["kind"] == "model.finished"]
    for counts in (call["metadata"], report["tokens"]):
        assert (counts.get("input_tokens"), counts.get("output_tokens"), counts["estimated_tokens"]) == expected


@pytest.mark.parametrize(("error", "status"), [
    (RuntimeError("private"), "failed"),
    (TimeoutError("private"), "timeout"),
    (asyncio.CancelledError("private"), "cancelled"),
])
def test_cli_exports_failures_and_reraises_without_exposing_messages(paths, monkeypatch, error, status):
    args, result, metrics = paths
    delegate = SimpleNamespace(generate=AsyncMock(side_effect=error), settings=SimpleNamespace(max_tokens=20))

    async def run(self, **kwargs):
        await ReportingModel(delegate, None, None).generate("input")

    monkeypatch.setattr(pipeline_service.GenericPipelineService, "run", run)
    with pytest.raises(type(error)):
        main(args)
    assert not result.exists()
    assert "private" not in metrics.read_text(encoding="utf-8")
    report = read(metrics)
    assert report["status"] == status
    assert report["error_type"] == type(error).__name__
    assert report["tokens"] == {"input_tokens": None, "output_tokens": None, "estimated_tokens": 22}
    [model] = [item for item in report["events"] if item["kind"] == "model.finished"]
    assert model["status"] == status and model["metadata"]["seconds"] >= 0


def test_metrics_cannot_overwrite_input_or_result(paths):
    args, result, _ = paths
    result.write_text("original", encoding="utf-8")
    alias = result.parent / "alias.json"
    alias.hardlink_to(result)
    for path in (args[0], result, alias):
        with pytest.raises(SystemExit, match="2"):
            main([*args, "--metrics-output", str(path)])
    assert result.read_text(encoding="utf-8") == "original"


def test_concurrent_calls_do_not_include_other_calls_in_their_usage(paths):
    _, _, metrics = paths

    async def generate(prompt):
        await asyncio.sleep(0)
        return SimpleNamespace(content="ok", usage_metadata={"input_tokens": len(prompt), "output_tokens": 1})

    model = ReportingModel(SimpleNamespace(generate=generate), None, None)

    async def run():
        await asyncio.gather(model.generate("one"), model.generate("second"))

    with local_execution_metrics.local_execution_metrics(metrics):
        asyncio.run(run())
    report = read(metrics)
    assert report["tokens"] == model.usage.model_dump() == {
        "input_tokens": 9, "output_tokens": 2, "estimated_tokens": 0,
    }
    assert sorted(item["metadata"]["input_tokens"] for item in report["events"]
                  if item["kind"] == "model.finished") == [3, 6]


def test_failed_export_does_not_hide_input_failure(paths):
    args, result, metrics = paths
    (result.parent / "input.json").write_text("{", encoding="utf-8")
    metrics.mkdir()
    with pytest.raises(json.JSONDecodeError) as raised:
        main(args)
    assert not result.exists()
    assert "métricas locales" in raised.value.__notes__[0]
