#!/usr/bin/env python3
"""Prueba del agente con modelo real (metricas) de la jerarquia Maintainability V2, trazada en LangSmith.

A diferencia de la suite determinista (47 tests, LLM simulado), esta corrida
usa el proveedor configurado en produccion y graba el arbol completo en
LangSmith. Es acumulativa: cada intento crea su propio archivo en
``artifacts/langsmith-runs/<run_id>.json`` y agrega una linea a
``artifacts/langsmith-runs.jsonl``; ninguna corrida sobrescribe a otra. Los
intentos cortados por limites del proveedor (``rate_limit``,
``limit_exceeded``, ``token_limit``) se descartan sin escribir artefactos.

Configuracion en paridad con los runners historicos de test-agents: la
politica de presupuestos sale de ``agent-server/launch.json`` (con budgets
desactivados, llamadas/herramientas sin tope efectivo en el runtime) y el
tope de salida por llamada es 32000.

Uso:
    uv run --directory agent-server python ../tests/agents/maintainability/scripts/run-langsmith-metrics.py
"""

import argparse
import asyncio
import json
import os
import shutil
import statistics
import sys
import tempfile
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
PROJECT = "maintainability-agent-tests"
# Ruta fija: el checkout se hashea en ids y no debe variar entre corridas.
WORK_DIR = Path(tempfile.gettempdir()) / "veraud-maintainability"
AGENTS_CONFIG = SUITE / "config" / "agents.yaml"

# Debe ir antes de importar el servidor: el proyecto/tags se fijan por entorno.
os.environ["LANGSMITH_PROJECT"] = PROJECT
os.environ["LANGSMITH_TAGS"] = f"{PROJECT},langsmith-metrics"

sys.path[:0] = [str(SUITE / "support"), str(REPO_ROOT / "agent-server" / "src")]

AGENT_NAMES = {
    "maintainability-v2-manager",
    "modularity-v2-coordinator",
    "reusability-v2-coordinator",
    "testability-v2-coordinator",
    "architecture-boundary",
    "responsibility",
    "abstraction-v2-investigator",
    "reuse-parametrization-doc-driven",
    "test_isolation",
    "test_controllability",
}
# Solo errores duros de cuota: las esperas del pacer (provider_rate_limit_wait)
# no cuentan como rate_limit.
RATE_MARKERS = (
    "429",
    "googleratelimiterror",
    "quota_exhausted",
    "resource_exhausted",
    "too many requests",
)
TOKEN_MARKERS = (
    "token_limit",
    "max_output_tokens",
    "max_tokens",
    "context_limit",
    "output token",
    "tokens limit",
)
LIMIT_MARKERS = (
    "model_call_limit",
    "tool_budget_exhausted",
    "call_limit",
    "tool_limit",
)
# Límites del proveedor: el intento se descarta sin escribir ningún artefacto.
DISCARDED_CLASSES = {"rate_limit", "limit_exceeded", "token_limit"}


def classify(text, manager_status=None):
    low = (text or "").lower()
    # Una corrida completada no es rate_limit solo porque el pacer espero
    # (provider_rate_limit_wait): las esperas internas no son errores.
    if manager_status == "completed":
        return "ok"
    if any(marker in low for marker in RATE_MARKERS):
        return "rate_limit"
    if any(marker in low for marker in LIMIT_MARKERS):
        return "limit_exceeded"
    if any(marker in low for marker in TOKEN_MARKERS):
        return "token_limit"
    if "timeout" in low or "time_limit" in low:
        return "timeout"
    if manager_status == "completed":
        return "ok"
    if manager_status == "partial":
        return "partial_other"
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
        group["types"][run.run_type or "?"] = (
            group["types"].get(run.run_type or "?", 0) + 1
        )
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
    totals = {
        "latency_s": round(root_latency, 3) if root_latency is not None else None,
        "runs": len(runs),
        "errors": sum(1 for run in runs if run.error),
        "llm_runs": len(llm_runs),
        "tool_runs": sum(1 for run in runs if run.run_type == "tool"),
        # Solo runs LLM: los chain padres propagan el uso de sus hijos y sumarlo duplicaria.
        "prompt_tokens": sum(run.prompt_tokens or 0 for run in llm_runs),
        "completion_tokens": sum(run.completion_tokens or 0 for run in llm_runs),
        "total_tokens": sum(run.total_tokens or 0 for run in llm_runs),
        "total_cost": round(sum(float(run.total_cost or 0) for run in llm_runs), 6),
    }
    return {"totals": totals, "by_name": [groups[k] for k in sorted(groups)]}


def make_client():
    from langsmith import Client

    from server.config.settings import get_tracing_settings

    settings = get_tracing_settings()
    return Client(
        api_key=settings.langsmith_api_key, api_url=settings.langsmith_endpoint
    )


def poll_runs(client, trace_id, timeout_s=240):
    """LangSmith ingiere con retraso: esperar a que el arbol este completo."""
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
    # La consulta sin filtro devuelve los campos de tokens/coste a cero; la
    # consulta filtrada por run_type=llm si trae el usage. Se fusiona por id.
    try:
        llm_runs = list(
            client.list_runs(project_name=PROJECT, trace_id=trace_id, run_type="llm")
        )
        by_id = {str(r.id): r for r in llm_runs}
        for run in runs:
            source = by_id.get(str(run.id))
            if source is not None:
                run.prompt_tokens = source.prompt_tokens
                run.completion_tokens = source.completion_tokens
                run.total_tokens = source.total_tokens
                run.prompt_cost = source.prompt_cost
                run.completion_cost = source.completion_cost
                run.total_cost = source.total_cost
    except Exception:  # noqa: BLE001, S110 - el arbol sin tokens sigue siendo util
        pass
    return runs


def force_rmtree(path):
    """Borra en Windows aunque ``.git`` deje archivos read-only."""

    def onexc(func, target, _error):
        try:
            os.chmod(target, 0o777)
            func(target)
        except OSError:
            pass

    shutil.rmtree(path, onexc=onexc)


def sanitize_paths(text):
    """Quita rutas locales del registro para que el artefacto no dependa de la máquina."""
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
    coordinators = []
    for record in result.coordinator_results or []:
        invocations = []
        for item in (record.result or {}).get("invocations", []):
            inner = item.get("result") or {}
            invocations.append(
                {
                    "investigator_id": item["assignment"]["investigator_id"],
                    "status": item["status"],
                    "termination_reason": inner.get("termination_reason"),
                    "tool_calls": inner.get("tool_calls"),
                    "model_calls": inner.get("model_calls"),
                    "findings": len(inner.get("findings") or []),
                    "limitations_tail": (inner.get("limitations") or [])[-3:],
                }
            )
        coordinators.append(
            {
                "coordinator_id": record.assignment.coordinator_id,
                "status": record.status,
                "invocations": invocations,
            }
        )
    return {
        "status": result.status,
        "termination_reason": result.termination_reason,
        "snapshot_hash": result.snapshot_hash,
        "commit": result.commit,
        "findings": len(result.findings or {}),
        "evidence": len(result.evidence or {}),
        "consumption": result.consumption.model_dump(mode="json")
        if result.consumption
        else None,
        "coordinators": coordinators,
        "limitations_tail": (result.limitations or [])[-5:],
    }


async def run_hierarchy(args, run_id, holder):
    from helpers import checkout, packaged_documentary_context
    from langsmith import traceable
    from langsmith.run_helpers import get_current_run_tree

    from server.agent_services.budgeting.policy import using_token_budget_policy
    from server.agents.maintainability.v2.manager import (
        MaintainabilityManager,
        MaintainabilityRequest,
    )
    from server.agents.maintainability.v2.manager.config import MaintainabilityConfig
    from server.app.execution_config import ExecutionConfig
    from server.app.model_configuration import resolve_default_model_settings
    from server.config.runner import load_runner_config
    from server.config.tracing import setup as tracing_setup
    from server.infrastructure.llm.chat import build_chat_model
    from server.infrastructure.tracing import LangSmithTracingBackend
    from server.runtimes.repository.context import RepositoryContext

    # Paridad con los runners historicos (test-agents): la politica sale de
    # launch.json (budgets_enabled=false) y los topes de llamadas/herramientas
    # y tokens quedan efectivamente sin efecto en el runtime.
    config, token_policy = load_runner_config(MaintainabilityConfig, None)
    # 32000 efectivo: el runtime aplica min(config, budget) por llamada, asi
    # que hay que subirlo en la config del manager y en el envelope que el
    # coordinador pasa a cada investigador (si no, manda el default 4000).
    from config.agents import InvestigationConfig
    from server.agents.maintainability.v2.modularity.coordinator.config import (
        ModularityConfig,
    )

    config = config.model_copy(
        update={
            "max_output_tokens": 32000,
            "invocation_limits": ModularityConfig(
                max_output_tokens=32000,
                invocation_limits=InvestigationConfig(
                    max_output_tokens=32000,
                    max_total_tokens=60_000,
                    max_tool_calls=16,
                    timeout_seconds=180,
                    max_context_characters=100_000,
                ),
            ),
        }
    )
    holder["budgets_enabled"] = token_policy.budgets_enabled
    holder["runner_config"] = {
        "max_output_tokens_per_call": 32000,
        "max_total_tokens_config": config.max_total_tokens,
        "timeout_seconds_config": config.timeout_seconds,
        "max_output_tokens_config": config.max_output_tokens,
    }

    tracing_setup()
    settings, credentials, _timeout = resolve_default_model_settings(
        "dummy", ExecutionConfig()
    )
    model = build_chat_model(settings, credentials)
    holder["model"] = {"provider": settings.provider, "name": settings.name}
    manager = MaintainabilityManager(
        model,
        config,
        tracing_backend=LangSmithTracingBackend(),
    )

    @traceable(
        name=f"maintainability-agent-metrics:{run_id}",
        tags=[PROJECT, "langsmith-metrics", run_id],
        metadata={
            "run_id": run_id,
            "fixture": "parceldesk",
            "suite": "maintainability-agent-tests",
        },
    )
    async def execute():
        tree = get_current_run_tree()
        if tree is not None:
            holder["trace_id"] = str(tree.id)
            holder["trace_url"] = tree.url() if hasattr(tree, "url") else None
        if WORK_DIR.exists():
            force_rmtree(WORK_DIR)
        WORK_DIR.mkdir(parents=True)
        try:
            tools = checkout(WORK_DIR)
            tools.context = RepositoryContext(
                tools.context.snapshot,
                tools.context.input.model_copy(
                    update={
                        "budget": tools.context.input.budget.model_copy(
                            update={
                                "max_model_calls": config.max_model_calls,
                                "max_tool_calls": max(1, config.max_tool_calls),
                                "max_total_tokens": config.max_total_tokens,
                                "max_tokens_per_objective": config.max_total_tokens,
                                "max_input_tokens_per_call": max(
                                    500, config.max_context_characters // 2
                                ),
                                "max_output_tokens_per_call": 32000,
                                "max_elapsed_seconds": config.timeout_seconds,
                            }
                        )
                    }
                ),
            )
            holder["snapshot_hash"] = tools.context.snapshot.repository.snapshot_hash
            holder["commit"] = tools.context.snapshot.repository.commit
            request = MaintainabilityRequest(
                objective="Inspeccionar la mantenibilidad de parceldesk.",
                targets=["src"],
                constraints=["No modificar archivos."],
                documented_architecture=packaged_documentary_context(tools),
            )
            with using_token_budget_policy(token_policy):
                return await manager.run(tools, request)
        finally:
            try:
                force_rmtree(WORK_DIR)
            except OSError:
                pass

    return await execute()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ingest-timeout", type=int, default=240)
    parser.add_argument(
        "--reextract-run-id",
        default=None,
        help="Re-extrae LangSmith para una corrida ya registrada, sin re-ejecutarla",
    )
    args = parser.parse_args()

    from server.config import dev_agents_config

    # El perfil de modelo vive en la suite, no en el dev-agents.yaml local.
    if not AGENTS_CONFIG.is_file():
        raise SystemExit(f"Falta la configuración de modelos de la suite: {AGENTS_CONFIG}")
    dev_agents_config.CONFIG_PATH = AGENTS_CONFIG

    if args.reextract_run_id:
        per_run = RUNS_DIR / f"{args.reextract_run_id}.json"
        record = json.loads(per_run.read_text(encoding="utf-8"))
        runs = poll_runs(
            make_client(), record["trace_id"], timeout_s=args.ingest_timeout
        )
        record["langsmith"] = aggregate(runs)
        record["langsmith"]["ingested_runs"] = len(runs)
        record.pop("langsmith_error", None)
        root = next((r for r in runs if str(r.id) == str(record["trace_id"])), None)
        if root is not None and getattr(root, "url", None):
            record["trace_url"] = root.url
        record["status_class"] = classify(
            json.dumps(record.get("summary") or {}, ensure_ascii=False),
            (record.get("summary") or {}).get("status"),
        )
        per_run.write_text(
            json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8", newline="\n"
        )
        with LEDGER.open("a", encoding="utf-8", newline="\n") as handle:
            handle.write(
                json.dumps(
                    {
                        "event": "reextract",
                        "run_id": record["run_id"],
                        "at": datetime.now(UTC).isoformat(),
                        "status_class": record["status_class"],
                        "trace_url": record.get("trace_url"),
                        "ingested_runs": len(runs),
                    },
                    ensure_ascii=False,
                )
                + "\n"
            )
        print(json.dumps(record["langsmith"]["totals"], indent=2))
        print(f"trace_url={record.get('trace_url')}")
        return 0

    run_id = f"{datetime.now(UTC):%Y%m%dT%H%M%S}-{uuid4().hex[:6]}"
    started = datetime.now(UTC)
    holder = {}
    record = {
        "run_id": run_id,
        "started_at": started.isoformat(),
        "fixture": "parceldesk",
        "project": PROJECT,
        "budgets": {
            "source": "agent-server/launch.json via load_runner_config (paridad runners)"
        },
        "status_class": None,
        "error": None,
        "trace_id": None,
        "model": None,
        "summary": None,
        "langsmith": None,
        "finished_at": None,
    }
    exit_code = 0
    try:
        result = asyncio.run(run_hierarchy(args, run_id, holder))
        record["summary"] = result_summary(result)
        # Probe solo sobre limitaciones/terminaciones: escanear el dump
        # completo dispara falsos positivos ("429" dentro de hashes/IDs).
        dumped = result.model_dump(mode="json")
        probe_parts = []

        def collect(node):
            if isinstance(node, dict):
                for key, value in node.items():
                    if key in ("limitations", "termination_reason", "error") and value:
                        probe_parts.append(
                            json.dumps(value, ensure_ascii=False, default=str)
                        )
                    else:
                        collect(value)
            elif isinstance(node, list):
                for item in node:
                    collect(item)

        collect(dumped)
        text_probe = " ".join(probe_parts)
        record["status_class"] = classify(text_probe, result.status)
        if record["status_class"] != "ok":
            exit_code = 2
    except Exception as exc:  # noqa: BLE001 - el intento debe quedar en el ledger igualmente
        record["error"] = f"{type(exc).__name__}: {exc}"[:2000]
        record["status_class"] = classify(record["error"])
        exit_code = 3
    finally:
        record["trace_id"] = holder.get("trace_id")
        record["trace_url"] = holder.get("trace_url")
        record["model"] = holder.get("model")
        record["snapshot_hash"] = holder.get("snapshot_hash")
        record["commit"] = holder.get("commit")
        record["budgets_enabled"] = holder.get("budgets_enabled")
        record["runner_config"] = holder.get("runner_config")
        record["finished_at"] = datetime.now(UTC).isoformat()

    # Un límite del proveedor no deja rastro local: ni registro ni línea en el
    # ledger (y no se consulta LangSmith para un intento descartado).
    if record["status_class"] in DISCARDED_CLASSES:
        print(f"run_id={run_id} class={record['status_class']} descartado: no se escriben artefactos")
        return exit_code

    if record["trace_id"]:
        try:
            runs = poll_runs(
                make_client(), record["trace_id"], timeout_s=args.ingest_timeout
            )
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
    per_run.write_text(
        json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8", newline="\n"
    )
    with LEDGER.open("a", encoding="utf-8", newline="\n") as handle:
        handle.write(
            json.dumps(
                {
                    "run_id": run_id,
                    "started_at": record["started_at"],
                    "finished_at": record["finished_at"],
                    "status_class": record["status_class"],
                    "error": record["error"],
                    "trace_id": record["trace_id"],
                    "trace_url": record.get("trace_url"),
                    "model": record["model"],
                    "record": f"langsmith-runs/{run_id}.json",
                },
                ensure_ascii=False,
            )
            + "\n"
        )
    print(
        json.dumps(record.get("langsmith") or record, indent=2, ensure_ascii=False)[
            :4000
        ]
    )
    print(
        f"run_id={run_id} class={record['status_class']} trace_id={record['trace_id']}"
    )
    print(f"registro: {per_run}")
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
