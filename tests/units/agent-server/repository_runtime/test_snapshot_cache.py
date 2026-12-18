import asyncio
import json

from server.config.settings import resolve_workspace_root
from server.infrastructure.tracing_sink import reset_trace_context, set_trace_context
from server.services.repository_analysis import cache as snapshot_cache
from server.services.repository_analysis.schemas import RepositoryAnalysisInput
from server.services.repository_analysis.service import RepositoryAnalysisService


def _events(tmp_path, trace_id, execution_id):
    directory = tmp_path / "traces" / f"{trace_id}-quality-audit-exec-{execution_id}"
    return [json.loads(line) for line in (directory / "trace.ndjson").read_text(encoding="utf-8").splitlines()]


def _run(root, trace_id, execution_id):
    token = set_trace_context(trace_id, execution_id, "quality-audit")
    try:
        return asyncio.run(
            RepositoryAnalysisService().analyze_cached(
                RepositoryAnalysisInput(root_path=str(root))
            )
        )
    finally:
        reset_trace_context(token)


def test_snapshot_cache_survives_memory_clear(tmp_path, monkeypatch):
    monkeypatch.setenv("VERAUD_SNAPSHOT_CACHE_DIR", str(tmp_path / "cache"))
    monkeypatch.setenv("VERAUD_TRACE_DIR", str(tmp_path / "traces"))
    monkeypatch.delenv("VERAUD_SNAPSHOT_CACHE_ENABLED", raising=False)
    snapshot_cache.clear()
    root = tmp_path / "checkout"
    root.mkdir()
    (root / "app.py").write_text("def add(a, b):\n    return a + b\n", encoding="utf-8")

    first = _run(root, "trace-cache-1", 201)
    second = _run(root, "trace-cache-2", 202)
    snapshot_cache.clear(memory_only=True)
    third = _run(root, "trace-cache-3", 203)

    assert first.repository.snapshot_hash == second.repository.snapshot_hash == third.repository.snapshot_hash
    assert first.files == third.files
    sources = [
        next(event for event in _events(tmp_path, f"trace-cache-{n}", 200 + n)
             if event["event"] == "audit.repository_snapshot")["details"]["cache"]
        for n in (1, 2, 3)
    ]
    assert sources == ["miss", "memory", "disk"]


def test_snapshot_cache_invalidates_on_content_change_without_new_commit(tmp_path, monkeypatch):
    monkeypatch.setenv("VERAUD_SNAPSHOT_CACHE_DIR", str(tmp_path / "cache"))
    monkeypatch.setenv("VERAUD_TRACE_DIR", str(tmp_path / "traces"))
    monkeypatch.delenv("VERAUD_SNAPSHOT_CACHE_ENABLED", raising=False)
    snapshot_cache.clear()
    root = tmp_path / "checkout"
    root.mkdir()
    source = root / "app.py"
    source.write_text("VALUE = 1\n", encoding="utf-8")

    first = _run(root, "trace-change-1", 211)
    source.write_text("VALUE = 2\n", encoding="utf-8")
    second = _run(root, "trace-change-2", 212)

    assert first.repository.snapshot_hash != second.repository.snapshot_hash
    event = next(event for event in _events(tmp_path, "trace-change-2", 212)
                 if event["event"] == "audit.repository_snapshot")
    assert event["details"]["cache"] == "miss"


def test_snapshot_cache_can_be_disabled(tmp_path, monkeypatch):
    monkeypatch.setenv("VERAUD_SNAPSHOT_CACHE_DIR", str(tmp_path / "cache"))
    monkeypatch.setenv("VERAUD_TRACE_DIR", str(tmp_path / "traces"))
    monkeypatch.setenv("VERAUD_SNAPSHOT_CACHE_ENABLED", "0")
    snapshot_cache.clear()
    root = tmp_path / "checkout"
    root.mkdir()
    (root / "app.py").write_text("VALUE = 1\n", encoding="utf-8")

    _run(root, "trace-off-1", 221)
    _run(root, "trace-off-2", 222)

    event = next(event for event in _events(tmp_path, "trace-off-2", 222)
                 if event["event"] == "audit.repository_snapshot")
    assert event["details"]["cache"] == "disabled"
    assert not list((tmp_path / "cache").glob("*.json"))


def test_default_cache_directory_lives_under_the_workspace(tmp_path, monkeypatch):
    monkeypatch.delenv("VERAUD_SNAPSHOT_CACHE_DIR", raising=False)
    monkeypatch.setattr(
        "server.services.repository_analysis.cache.resolve_workspace_root",
        lambda: tmp_path,
    )
    assert snapshot_cache.directory() == tmp_path / "cache" / "repository-snapshots"
    assert resolve_workspace_root is not None  # imported contract still resolves
