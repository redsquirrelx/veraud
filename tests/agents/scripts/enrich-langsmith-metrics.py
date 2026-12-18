#!/usr/bin/env python3
"""Completa los registros de las suites de verificación con métricas de LangSmith.

Para cada registro migrado sin ``langsmith``: localiza su trace raíz por el
``output_dir`` que aparece en la salida del trace, agrega latencia (trace raíz),
tokens y coste (solo spans LLM) y lo escribe en el propio registro. No ejecuta
ningún agente: solo lee trazas ya existentes.

Uso (desde agent-server):
    uv run python ../tests/agents/scripts/enrich-langsmith-metrics.py
"""

import json
import statistics
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
AGENTS_ROOT = HERE.parent
REPO_ROOT = AGENTS_ROOT.parents[1]
PROJECT = "analyzer-agent"
SUITES = [AGENTS_ROOT / "finding-test-generation", AGENTS_ROOT / "testability-probe"]


def percentile(values, pct):
    if not values:
        return None
    ordered = sorted(values)
    index = min(len(ordered) - 1, max(0, round((pct / 100) * (len(ordered) - 1))))
    return ordered[index]


def aggregate(runs):
    llm_runs = [run for run in runs if run.run_type == "llm"]
    root = next((run for run in runs if run.parent_run_id is None), None)
    root_latency = (
        (root.end_time - root.start_time).total_seconds()
        if root is not None and root.start_time and root.end_time
        else None
    )
    by_name = {}
    for run in runs:
        group = by_name.setdefault(run.name or "(sin nombre)", {"runs": 0, "errors": 0, "total_tokens": 0, "total_cost": 0.0})
        group["runs"] += 1
        group["errors"] += 1 if run.error else 0
        group["total_tokens"] += run.total_tokens or 0
        group["total_cost"] += float(run.total_cost or 0)
    for group in by_name.values():
        group["total_cost"] = round(group["total_cost"], 6)
    return {
        "totals": {
            "latency_s": round(root_latency, 3) if root_latency is not None else None,
            "runs": len(runs),
            "errors": sum(1 for run in runs if run.error),
            "llm_runs": len(llm_runs),
            # Solo spans LLM: los padres de cadena propagan el uso de sus hijos.
            "prompt_tokens": sum(run.prompt_tokens or 0 for run in llm_runs),
            "completion_tokens": sum(run.completion_tokens or 0 for run in llm_runs),
            "total_tokens": sum(run.total_tokens or 0 for run in llm_runs),
            "total_cost": round(sum(float(run.total_cost or 0) for run in llm_runs), 6),
        },
        "by_name": [
            {"name": name, **values} for name, values in sorted(by_name.items())
        ],
    }


def poll_runs(client, trace_id, timeout_s=240):
    deadline = time.monotonic() + timeout_s
    last_count = -1
    stable = 0
    runs = []
    while time.monotonic() < deadline:
        runs = list(client.list_runs(project_name=PROJECT, trace_id=trace_id))
        root = next((run for run in runs if str(run.id) == str(trace_id)), None)
        if root is not None and root.end_time is not None and len(runs) == last_count:
            stable += 1
            if stable >= 2:
                break
        else:
            stable = 0
        last_count = len(runs)
        time.sleep(5)
    try:
        llm_runs = list(client.list_runs(project_name=PROJECT, trace_id=trace_id, run_type="llm"))
        by_id = {str(run.id): run for run in llm_runs}
        for run in runs:
            source = by_id.get(str(run.id))
            if source is not None:
                run.prompt_tokens = source.prompt_tokens
                run.completion_tokens = source.completion_tokens
                run.total_tokens = source.total_tokens
                run.prompt_cost = source.prompt_cost
                run.completion_cost = source.completion_cost
                run.total_cost = source.total_cost
    except Exception:  # noqa: BLE001, S110 - el árbol sin tokens sigue siendo útil
        pass
    return runs


def main():
    import argparse
    from datetime import UTC, datetime, timedelta

    from langsmith import Client

    from server.config.settings import get_tracing_settings

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--since", default=None, help="Refresca traces raíz desde este instante (ISO 8601) antes de casar registros")
    parser.add_argument("--recent-hours", type=float, default=None, help="Igual que --since, con una ventana de N horas hacia atrás")
    args = parser.parse_args()
    since = args.since
    if since is None and args.recent_hours:
        since = (datetime.now(UTC) - timedelta(hours=args.recent_hours)).isoformat()
    settings = get_tracing_settings()
    client = Client(api_key=settings.langsmith_api_key, api_url=settings.langsmith_endpoint)
    project = client.read_project(project_name=PROJECT)
    base_url = f"https://smith.langchain.com/o/{project.tenant_id}/a/{PROJECT}/projects/p/{project.id}"

    for suite in SUITES:
        runs_dir = suite / "langsmith-runs"
        traces_path = runs_dir / "langsmith-traces.json"
        if not traces_path.exists():
            continue
        traces = json.loads(traces_path.read_text(encoding="utf-8"))["traces"]
        if since:
            since_dt = datetime.fromisoformat(since)
            known = {trace["trace_id"] for trace in traces}
            for run in client.list_runs(project_name=PROJECT, start_time=since_dt):
                if run.parent_run_id is not None or str(run.id) in known:
                    continue
                latency = (
                    round((run.end_time - run.start_time).total_seconds(), 3)
                    if run.start_time and run.end_time
                    else None
                )
                traces.append({
                    "trace_id": str(run.id),
                    "name": run.name,
                    "start_time": run.start_time.isoformat() if run.start_time else None,
                    "latency_s": latency,
                    "url": f"{base_url}?peek={run.id}",
                })
            traces.sort(key=lambda trace: trace["start_time"] or "")
            traces_path.write_text(
                json.dumps({"project": PROJECT, "project_id": str(project.id), "traces": traces}, indent=2, ensure_ascii=False),
                encoding="utf-8",
            )
        root_outputs = {}
        for trace in traces:
            root = client.read_run(trace["trace_id"])
            root_outputs[trace["trace_id"]] = json.dumps(root.outputs or {}, ensure_ascii=False)
        for path in sorted(runs_dir.glob("*.json")):
            if path.name in {"langsmith-traces.json"}:
                continue
            record = json.loads(path.read_text(encoding="utf-8-sig"))
            if record.get("langsmith"):
                continue
            key = Path(str(record.get("output_dir") or "")).name
            trace_id = next((tid for tid, text in root_outputs.items() if key and key in text), None)
            if trace_id is None and key:
                # El directorio local puede haberse saneado (clean-artifact-paths.py): casa por el
                # sufijo <stamp>-<hash>, que se conserva igual en la salida original del trace.
                suffix = "-".join(key.split("-")[-2:])
                matches = [tid for tid, text in root_outputs.items() if suffix and suffix in text]
                if len(matches) == 1:
                    trace_id = matches[0]
            if trace_id is None:
                print(f"sin trace para {record.get('run_id')}")
                continue
            runs = poll_runs(client, trace_id)
            record["langsmith"] = aggregate(runs)
            record["langsmith"]["ingested_runs"] = len(runs)
            record["trace_id"] = trace_id
            record["trace_url"] = f"{base_url}?peek={trace_id}"
            path.write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8")
            totals = record["langsmith"]["totals"]
            print(f"{path.stem}: latencia={totals['latency_s']}s tokens={totals['total_tokens']} coste=${totals['total_cost']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
