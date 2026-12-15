#!/usr/bin/env python3
"""Resume una tanda de corridas de la verification suite en el ledger acumulado.

Lee los result-batch-*.json de finding_test_generation y testability_probe,
copia los resultados a verification-suite-runs/<run_id>.json y agrega una linea
por corrida a verification-suite-runs.jsonl (idempotente: nunca repite ni
sobrescribe un run_id existente). Tambien localiza en LangSmith los traces
raiz creados desde el marcador de la tanda y los guarda para capturarlos.

Uso (desde agent-server):
    uv run python ../tests/agents/maintainability/scripts/collect-verification-suite-runs.py
"""

import argparse
import json
import os
import shutil
import sys
from datetime import UTC, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
SUITE = HERE.parent
ART = SUITE / "artifacts" / "polleria-best-audit"
RUNS = SUITE / "verification-suite-runs"
LEDGER = SUITE / "verification-suite-runs.jsonl"
MARKER = Path(os.environ.get("TEMP", ".")) / "opencode" / "vs-batch-marker.txt"
PROJECT = "analyzer-agent"

sys.path[:0] = [str(SUITE.parents[2] / "agent-server" / "src")]


def run_slug(result):
    """run_id estable a partir del output_dir: <timestamp UTC>-<hash8>."""
    name = Path(str(result.get("output_dir") or "")).name
    parts = name.split("-")
    for index, part in enumerate(parts):
        if len(part) >= 16 and part[:8].isdigit() and "T" in part:
            stamp = part[:15]
            tail = next((p for p in reversed(parts[index + 1:]) if p), "")
            return f"{stamp}-{tail}" if tail else stamp
    return f"{datetime.now(UTC):%Y%m%dT%H%M%S}-{os.getpid()}"


def classify(agent, result):
    if result.get("ok"):
        return "ok"
    text = json.dumps(result.get("errors") or [], ensure_ascii=False).lower()
    text += " " + str(result.get("termination_reason") or "").lower()
    if any(marker in text for marker in ("429", "quota", "resource_exhausted", "rate limit")):
        return "rate_limit"
    if any(marker in text for marker in ("model_call_limit", "tool_budget", "call_limit", "tool_limit")):
        return "limit_exceeded"
    if result.get("validation_status") == "environment_blocked":
        return "ok" if result.get("ok") else "partial_other"
    return "partial_other" if result.get("ok") is not None else "failed_other"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-traces", action="store_true", help="No consultar LangSmith para localizar los traces de la tanda")
    args = parser.parse_args(argv)
    RUNS.mkdir(exist_ok=True)
    existing = set()
    if LEDGER.exists():
        for line in LEDGER.read_text(encoding="utf-8").splitlines():
            if line.strip():
                entry = json.loads(line)
                if entry.get("record"):
                    existing.add(entry["run_id"])
    appended = []
    for agent_dir, agent in ((ART / "ftg", "finding_test_generation"), (ART / "probe", "testability_probe")):
        for path in sorted(agent_dir.glob("result-batch-*.json")):
            try:
                result = json.loads(path.read_text(encoding="utf-8-sig"))
            except json.JSONDecodeError:
                continue
            run_id = f"{agent.replace('_', '-')}-{run_slug(result)}"
            if run_id in existing:
                continue
            record_rel = f"verification-suite-runs/{run_id}.json"
            shutil.copyfile(path, SUITE / record_rel)
            entry = {
                "run_id": run_id,
                "agent": agent,
                "status_class": classify(agent, result),
                "llm": "provider (dummy)",
                "ok": result.get("ok"),
                "termination_reason": result.get("termination_reason"),
                "suite_id": result.get("suite_id"),
                "validation_status": result.get("validation_status"),
                "output_dir": result.get("output_dir"),
                "record": record_rel,
                "at": datetime.now(UTC).isoformat(),
            }
            if agent == "finding_test_generation":
                entry["specs"] = len(result.get("specs") or [])
            else:
                entry["verifications"] = len(result.get("verifications") or [])
            with LEDGER.open("a", encoding="utf-8") as handle:
                handle.write(json.dumps(entry, ensure_ascii=False) + "\n")
            existing.add(run_id)
            appended.append(entry)

    # Traces raiz de la tanda en LangSmith (para las capturas).
    traces = []
    if MARKER.exists() and not args.no_traces:
        since = datetime.fromisoformat(MARKER.read_text(encoding="utf-8").strip())
        if since.tzinfo is None:
            since = since.astimezone()
        from langsmith import Client

        from server.config.settings import get_tracing_settings

        settings = get_tracing_settings()
        client = Client(api_key=settings.langsmith_api_key, api_url=settings.langsmith_endpoint)
        project = client.read_project(project_name=PROJECT)
        roots = [
            run for run in client.list_runs(project_name=PROJECT, start_time=since)
            if run.parent_run_id is None
        ]
        for run in sorted(roots, key=lambda r: r.start_time or since):
            traces.append({
                "trace_id": str(run.id),
                "name": run.name,
                "start_time": run.start_time.isoformat() if run.start_time else None,
                "latency_s": round((run.end_time - run.start_time).total_seconds(), 3)
                if run.start_time and run.end_time else None,
                "url": f"https://smith.langchain.com/o/{project.tenant_id}/a/{PROJECT}/projects/p/{project.id}?peek={run.id}",
            })
        (RUNS / "langsmith-traces.json").write_text(
            json.dumps({"project": PROJECT, "project_id": str(project.id), "traces": traces}, indent=2, ensure_ascii=False),
            encoding="utf-8",
        )

    print(json.dumps({"appended": appended, "traces": len(traces)}, indent=2, ensure_ascii=False)[:5000])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
