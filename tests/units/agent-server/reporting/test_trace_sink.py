import asyncio
import json

from server.infrastructure.tracing_sink import (
    reset_trace_context,
    set_trace_context,
    timed_trace,
    trace_event,
)


def test_trace_sink_persists_execution_events_without_interrupting_execution(tmp_path, monkeypatch):
    monkeypatch.setenv("VERAUD_TRACE_DIR", str(tmp_path / "logs"))
    token = set_trace_context("trace-123", 129, "architecture_context")
    try:
        trace_event("provider.error", status="error", error_code="http_429", message="Provider failed", details={"apiKey": "secret"})
    finally:
        reset_trace_context(token)

    directory = next((tmp_path / "logs").iterdir())
    event = json.loads((directory / "trace.ndjson").read_text(encoding="utf-8").splitlines()[0])
    assert event["traceId"] == "trace-123"
    assert event["executionId"] == 129
    assert event["details"]["apiKey"] == "[redacted]"
    assert "secret" not in (directory / "agent-server.log").read_text(encoding="utf-8")


def test_timed_trace_records_duration_and_preserves_result_and_exception(tmp_path, monkeypatch):
    monkeypatch.setenv("VERAUD_TRACE_DIR", str(tmp_path / "logs"))
    token = set_trace_context("trace-timed", 130, "quality-audit")
    details = {"stage": "report"}

    async def run():
        async with timed_trace("audit.ok", details=details):
            details["bytes"] = 12
            value = 7
        try:
            async with timed_trace("audit.error", details=details):
                raise ValueError("boom")
        except ValueError as error:
            return value, str(error)

    try:
        assert asyncio.run(run()) == (7, "boom")
    finally:
        reset_trace_context(token)

    directory = next((tmp_path / "logs").iterdir())
    events = [json.loads(line) for line in (directory / "trace.ndjson").read_text(encoding="utf-8").splitlines()]
    assert [event["event"] for event in events] == ["audit.ok", "audit.error"]
    assert all(event["durationMs"] is not None for event in events)
    assert events[0]["status"] == "ok"
    assert events[0]["details"] == {"stage": "report", "bytes": 12}
    assert events[1]["status"] == "error"
    assert events[1]["errorCode"] == "ValueError"
