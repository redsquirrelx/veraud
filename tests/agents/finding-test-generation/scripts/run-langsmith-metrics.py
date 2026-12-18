#!/usr/bin/env python3
"""Corrida acumulada de FindingTestGenerationAgent con modelo real, trazada en LangSmith.

Cada intento crea ``artifacts/langsmith-runs/<run_id>.json`` y agrega una línea a
``artifacts/langsmith-runs.jsonl``; ninguna corrida sobrescribe a otra. Los
intentos cortados por límites del proveedor (``rate_limit``, ``limit_exceeded``,
``token_limit``) se descartan sin escribir artefactos.

El checkout del repositorio auditado sale del fixture empaquetado y tracked
(``tests/agents/fixtures/polleria/polleria-b516646.zip``): se descomprime en un
directorio temporal fijo y se inicializa con un commit reproducible, así el
snapshot y las rutas no dependen de la máquina.

Uso (desde el repo):
    uv run --directory agent-server python ../tests/agents/finding-test-generation/scripts/run-langsmith-metrics.py
"""

import argparse
import asyncio
import json
import os
import statistics
import sys
import time
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

HERE = Path(__file__).resolve().parent
SUITE = HERE.parent
REPO_ROOT = SUITE.parents[2]
ARTIFACTS = SUITE / "artifacts"
RUNS_DIR = ARTIFACTS / "langsmith-runs"
LEDGER = ARTIFACTS / "langsmith-runs.jsonl"
OUTPUT_DIR = ARTIFACTS / "ftg"
PROJECT = "analyzer-agent"
AGENTS_CONFIG = SUITE / "config" / "agents.yaml"

# Debe ir antes de importar el servidor: proyecto/tags se fijan por entorno.
os.environ["LANGSMITH_PROJECT"] = PROJECT
os.environ["LANGSMITH_TAGS"] = f"{PROJECT},langsmith-metrics"

sys.path[:0] = [str(SUITE / "support"), str(REPO_ROOT / "agent-server" / "src")]

AGENT_NAMES = {
    "prepare_input",
    "plan_tests",
    "generate_tests",
    "execute_tests",
    "evaluate_results",
    "package_suite",
}
RATE_MARKERS = ("429", "quota", "resource_exhausted", "too many requests", "rate limit")
LIMIT_MARKERS = ("model_call_limit", "tool_budget", "call_limit", "tool_limit")
TOKEN_MARKERS = ("token_limit", "max_output_tokens", "max_tokens", "context_limit", "output token")
DISCARDED_CLASSES = {"rate_limit", "limit_exceeded", "token_limit"}


def classify(text, ok=None):
    low = (text or "").lower()
    if ok:
        return "ok"
    if any(marker in low for marker in RATE_MARKERS):
        return "rate_limit"
    if any(marker in low for marker in LIMIT_MARKERS):
        return "limit_exceeded"
    if any(marker in low for marker in TOKEN_MARKERS):
        return "token_limit"
    if "timeout" in low or "time_limit" in low:
        return "timeout"
    return "failed_other"


def percentile(values, pct):
    if not values:
        return None
    ordered = sorted(values)
    index = min(len(ordered) - 1, max(0, round((pct / 100) * (len(ordered) - 1))))
    return ordered[index]


def aggregate(runs):
    groups = {}
    for run in runs:
        name = run.name or "(sin nombre)"
        group = groups.setdefault(
            name,
            {
                "name": name,
                "is_agent": name in AGENT_NAMES,
                "runs": 0,
                "errors": 0,
                "latency_s": [],
                "prompt_tokens": 0,
                "completion_tokens": 0,
                "total_tokens": 0,
                "total_cost": 0.0,
                "types": {},
            },
        )
        group["runs"] += 1
        group["types"][run.run_type or "?"] = group["types"].get(run.run_type or "?", 0) + 1
        if run.error:
            group["errors"] += 1
        if run.start_time and run.end_time:
            group["latency_s"].append((run.end_time - run.start_time).total_seconds())
        group["prompt_tokens"] += run.prompt_tokens or 0
        group["completion_tokens"] += run.completion_tokens or 0
        group["total_tokens"] += run.total_tokens or 0
        group["total_cost"] += float(run.total_cost or 0)
    for group in groups.values():
        values = group.pop("latency_s")
        group["latency_mean_s"] = round(statistics.mean(values), 3) if values else None
        group["latency_p50_s"] = round(percentile(values, 50), 3) if values else None
        group["latency_p95_s"] = round(percentile(values, 95), 3) if values else None
        group["latency_max_s"] = round(max(values), 3) if values else None
        group["total_cost"] = round(group["total_cost"], 6)
    llm_runs = [run for run in runs if run.run_type == "llm"]
    root = next((run for run in runs if run.parent_run_id is None), None)
    root_latency = (
        (root.end_time - root.start_time).total_seconds()
        if root is not None and root.start_time and root.end_time
        else None
    )
    return {
        "totals": {
            "latency_s": round(root_latency, 3) if root_latency is not None else None,
            "runs": len(runs),
            "errors": sum(1 for run in runs if run.error),
            "llm_runs": len(llm_runs),
            "tool_runs": sum(1 for run in runs if run.run_type == "tool"),
            # Solo runs LLM: los chain padres propagan el uso de sus hijos y sumarlo duplicaría.
            "prompt_tokens": sum(run.prompt_tokens or 0 for run in llm_runs),
            "completion_tokens": sum(run.completion_tokens or 0 for run in llm_runs),
            "total_tokens": sum(run.total_tokens or 0 for run in llm_runs),
            "total_cost": round(sum(float(run.total_cost or 0) for run in llm_runs), 6),
        },
        "by_name": [groups[key] for key in sorted(groups)],
    }


def make_client():
    from langsmith import Client

    from server.config.settings import get_tracing_settings

    settings = get_tracing_settings()
    return Client(api_key=settings.langsmith_api_key, api_url=settings.langsmith_endpoint)


def poll_runs(client, trace_id, timeout_s=240):
    """LangSmith ingiere con retraso: esperar a que el árbol esté completo."""
    deadline = time.monotonic() + timeout_s
    last_count = -1
    stable = 0
    runs = []
    while time.monotonic() < deadline:
        runs = list(client.list_runs(project_name=PROJECT, trace_id=trace_id))
        root = next((r for r in runs if str(r.id) == str(trace_id)), None)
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


def sanitize_paths(text):
    """Quita rutas locales del registro para que el artefacto no dependa de la máquina."""
    import tempfile

    replacements = []
    for path, label in (
        (REPO_ROOT, ""),
        (Path(tempfile.gettempdir()), "%TEMP%"),
        (Path.home(), "~"),
    ):
        raw = str(path)
        for variant in (raw, raw.replace("\\", "/"), raw.replace("\\", "\\\\")):
            replacements.append((variant, label))
    for old, new in sorted(replacements, key=lambda item: len(item[0]), reverse=True):
        text = text.replace(old, new)
    return text


def sanitize_value(value):
    if isinstance(value, str):
        return sanitize_paths(value)
    if isinstance(value, dict):
        return {key: sanitize_value(item) for key, item in value.items()}
    if isinstance(value, list):
        return [sanitize_value(item) for item in value]
    return value


def result_summary(result):
    statuses = {}
    for item in result.verification_results:
        statuses[item.status] = statuses.get(item.status, 0) + 1
    records = {}
    for item in result.validation_records:
        records[item.status] = records.get(item.status, 0) + 1
    return {
        "ok": result.ok,
        "termination_reason": result.termination_reason,
        "suite_id": result.suite_id,
        "audit_id": result.audit_id,
        "validation_status": result.validation_status,
        "specs": len(result.specs),
        "verification_results": statuses,
        "validation_records": records,
        "baseline_available": result.baseline_available,
        "llm_tokens": result.llm_tokens,
        "limitations": len(result.limitations),
        "warnings": len(result.warnings),
        "errors": result.errors,
        "limitations_tail": result.limitations[-5:],
    }


async def run_generation(args, run_id, holder):
    from agent_context import cleanup_checkout, prepare_checkout
    from langsmith import traceable
    from langsmith.run_helpers import get_current_run_tree

    from server.agents.finding_test_generation.agent import FindingTestGenerationAgent
    from server.agents.finding_test_generation.config import FindingTestConfig
    from server.agents.finding_test_generation.llm_client import ProviderFindingLLMClient
    from server.agents.finding_test_generation.schemas import FindingTestGenerationRequest
    from server.config import tracing as tracing_config

    tracing_config.setup()
    overrides = {}
    if args.max_provider_retries is not None:
        overrides["max_provider_retries"] = args.max_provider_retries
    if args.retry_backoff is not None:
        overrides["provider_retry_backoff_seconds"] = args.retry_backoff
    if args.request_interval is not None:
        overrides["provider_request_interval_seconds"] = args.request_interval
    config = FindingTestConfig(
        allow_local_unsafe_execution=args.allow_local_unsafe_execution,
        provider_temperature_override=args.temperature,
        **overrides,
    )
    llm = None
    if args.llm == "provider":
        llm = ProviderFindingLLMClient(config, args.agent_config)
        holder["model"] = {
            "profile": args.agent_config,
            "provider": llm.settings.provider,
            "name": llm.settings.name,
        }
    agent = FindingTestGenerationAgent(config=config, llm_client=llm)

    @traceable(
        name=f"finding-test-generation-metrics:{run_id}",
        tags=[PROJECT, "langsmith-metrics", run_id],
        metadata={"run_id": run_id, "fixture": "polleria-best-audit", "suite": "finding-test-generation"},
    )
    async def execute():
        tree = get_current_run_tree()
        if tree is not None:
            holder["trace_id"] = str(tree.id)
        checkout = prepare_checkout()
        holder["checkout"] = str(checkout)
        try:
            request = FindingTestGenerationRequest(
                findings_path=str(args.findings),
                repo_path=str(checkout),
                output_path=str(args.output),
            )
            return await agent.run(request)
        finally:
            cleanup_checkout()

    return await execute()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--findings", type=Path, default=REPO_ROOT / "tests" / "agents" / "fixtures" / "polleria-best-audit" / "audit-export.json")
    parser.add_argument("--output", type=Path, default=OUTPUT_DIR)
    parser.add_argument("--llm", choices=("none", "provider"), default="provider")
    parser.add_argument("--agent-config", default="dummy")
    parser.add_argument("--temperature", type=float, default=None)
    parser.add_argument("--allow-local-unsafe-execution", action="store_true")
    parser.add_argument("--max-provider-retries", type=int, default=None)
    parser.add_argument("--retry-backoff", type=float, default=None)
    parser.add_argument("--request-interval", type=float, default=None)
    parser.add_argument("--ingest-timeout", type=int, default=240)
    parser.add_argument("--dry-run", action="store_true", help="Muestra rutas y opciones sin ejecutar el agente")
    parser.add_argument("--reextract-run-id", default=None, help="Re-extrae LangSmith para una corrida ya registrada, sin re-ejecutarla")
    args = parser.parse_args()

    from server.config import dev_agents_config

    if not AGENTS_CONFIG.is_file():
        raise SystemExit(f"Falta la configuración de modelos de la suite: {AGENTS_CONFIG}")
    dev_agents_config.CONFIG_PATH = AGENTS_CONFIG

    if args.dry_run:
        print(json.dumps({
            "findings": str(args.findings),
            "output": str(args.output),
            "ledger": str(LEDGER),
            "runs_dir": str(RUNS_DIR),
            "agents_config": str(AGENTS_CONFIG),
            "llm": args.llm,
            "agent_config": args.agent_config,
        }, indent=2, ensure_ascii=False))
        return 0

    if args.reextract_run_id:
        per_run = RUNS_DIR / f"{args.reextract_run_id}.json"
        record = json.loads(per_run.read_text(encoding="utf-8"))
        runs = poll_runs(make_client(), record["trace_id"], timeout_s=args.ingest_timeout)
        record["langsmith"] = aggregate(runs)
        record["langsmith"]["ingested_runs"] = len(runs)
        record.pop("langsmith_error", None)
        root = next((r for r in runs if str(r.id) == str(record["trace_id"])), None)
        if root is not None and getattr(root, "url", None):
            record["trace_url"] = root.url
        summary = record.get("summary") or {}
        record["status_class"] = classify(json.dumps(summary, ensure_ascii=False), summary.get("ok"))
        per_run.write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8", newline="\n")
        with LEDGER.open("a", encoding="utf-8", newline="\n") as handle:
            handle.write(json.dumps({
                "event": "reextract",
                "run_id": record["run_id"],
                "at": datetime.now(UTC).isoformat(),
                "status_class": record["status_class"],
                "trace_url": record.get("trace_url"),
                "ingested_runs": len(runs),
            }, ensure_ascii=False) + "\n")
        print(json.dumps(record["langsmith"]["totals"], indent=2))
        print(f"trace_url={record.get('trace_url')}")
        return 0

    run_id = f"{datetime.now(UTC):%Y%m%dT%H%M%S}-{uuid4().hex[:6]}"
    started = datetime.now(UTC)
    holder = {}
    record = {
        "run_id": run_id,
        "started_at": started.isoformat(),
        "fixture": "polleria-best-audit",
        "project": PROJECT,
        "status_class": None,
        "error": None,
        "trace_id": None,
        "trace_url": None,
        "model": None,
        "summary": None,
        "langsmith": None,
        "finished_at": None,
    }
    exit_code = 0
    try:
        result = asyncio.run(run_generation(args, run_id, holder))
        record["summary"] = result_summary(result)
        text_probe = " ".join([
            json.dumps(result.errors, ensure_ascii=False) if result.errors else "",
            json.dumps(result.limitations[-10:], ensure_ascii=False) if result.limitations else "",
            result.termination_reason or "",
        ])
        record["status_class"] = classify(text_probe, result.ok)
        if record["status_class"] != "ok":
            exit_code = 2
    except Exception as exc:  # noqa: BLE001 - el intento debe quedar en el ledger igualmente
        record["error"] = f"{type(exc).__name__}: {exc}"[:2000]
        record["status_class"] = classify(record["error"])
        exit_code = 3
    finally:
        record["trace_id"] = holder.get("trace_id")
        record["model"] = holder.get("model")
        record["finished_at"] = datetime.now(UTC).isoformat()

    if record["status_class"] in DISCARDED_CLASSES:
        print(f"run_id={run_id} class={record['status_class']} descartado: no se escriben artefactos")
        return exit_code

    if record["trace_id"]:
        try:
            runs = poll_runs(make_client(), record["trace_id"], timeout_s=args.ingest_timeout)
            record["langsmith"] = aggregate(runs)
            record["langsmith"]["ingested_runs"] = len(runs)
            root = next((r for r in runs if str(r.id) == str(record["trace_id"])), None)
            if root is not None and getattr(root, "url", None):
                record["trace_url"] = root.url
        except Exception as exc:  # noqa: BLE001
            record["langsmith_error"] = f"{type(exc).__name__}: {exc}"[:1000]

    per_run = RUNS_DIR / f"{run_id}.json"
    record = sanitize_value(record)
    RUNS_DIR.mkdir(parents=True, exist_ok=True)
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    per_run.write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8", newline="\n")
    with LEDGER.open("a", encoding="utf-8", newline="\n") as handle:
        handle.write(json.dumps({
            "run_id": run_id,
            "started_at": record["started_at"],
            "finished_at": record["finished_at"],
            "status_class": record["status_class"],
            "error": record["error"],
            "trace_id": record["trace_id"],
            "trace_url": record.get("trace_url"),
            "model": record["model"],
            "record": f"langsmith-runs/{run_id}.json",
        }, ensure_ascii=False) + "\n")
    print(json.dumps(record.get("langsmith") or record, indent=2, ensure_ascii=False)[:4000])
    print(f"run_id={run_id} class={record['status_class']} trace_id={record['trace_id']}")
    print(f"registro: {per_run}")
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
