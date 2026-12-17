#!/usr/bin/env python3
"""Pruebas del agente architecture_context (V1) con modelo real (métricas).

Acumulativo y separado de la suite de maintainability: cada intento crea
``artifacts/langsmith-runs/<run_id>.json`` (métricas), ``<run_id>-context.json``
(resultado canónico del agente) y ``<run_id>.log`` (consola), y agrega una línea
a ``artifacts/langsmith-runs.jsonl``. Ningún intento sobrescribe a otro ni toca
los JSON de maintainability. Los intentos cortados por límites del proveedor
(``rate_limit``, ``limit_exceeded``, ``token_limit``) se descartan sin escribir
artefactos.

Configuración en paridad con los runners históricos: la política de
presupuestos sale de ``agent-server/launch.json`` (budgets desactivados) y el
modelo es el perfil ``architecture_context`` de ``config/agents.yaml`` de esta
suite (google/gemini-3.1-flash-lite), con 32000 tokens de salida por llamada.

Uso:
    uv run --directory agent-server python ../tests/agents/architecture-context/scripts/run-langsmith-metrics.py
"""

import argparse
import io
import json
import os
import shutil
import statistics
import subprocess
import sys
import tempfile
import time
from contextlib import redirect_stderr, redirect_stdout
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

HERE = Path(__file__).resolve().parent
SUITE = HERE.parent
REPO_ROOT = SUITE.parents[2]
ARTIFACTS = SUITE / "artifacts"
RUNS_DIR = ARTIFACTS / "langsmith-runs"
LEDGER = ARTIFACTS / "langsmith-runs.jsonl"
AGENTS_CONFIG = SUITE / "config" / "agents.yaml"
# Rutas fijas: el runner hashea la ruta absoluta del checkout en sus ids y la
# escribe en el log. Una ruta estable evita que eso varíe entre corridas.
WORK_DIR = Path(tempfile.gettempdir()) / "veraud-architecture-context"
CHECKOUT = WORK_DIR / "parceldesk"
PROJECT = "architecture-context-agent-tests"
REPOSITORY = REPO_ROOT / "tests" / "agents" / "fixtures" / "parceldesk"
PROFILE = "architecture_context"
WORKFLOW = "v1"
MAX_OUTPUT_TOKENS = 32000
TIMEOUT_SECONDS = 300

# Debe ir antes de importar el servidor: el proyecto/tags se fijan por entorno.
os.environ["LANGSMITH_PROJECT"] = PROJECT
os.environ["LANGSMITH_TAGS"] = f"{PROJECT},langsmith-metrics"

sys.path[:0] = [str(REPO_ROOT / "agent-server" / "src")]

# Solo errores duros de cuota: las esperas del pacer no cuentan como rate_limit.
RATE_MARKERS = (
    "429",
    "googleratelimiterror",
    "quota_exhausted",
    "resource_exhausted",
    "too many requests",
    "rate limit",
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


def classify(text, execution_status=None):
    low = (text or "").lower()
    # Una ejecución completa no es rate_limit solo porque el pacer esperó.
    if execution_status == "complete":
        return "ok"
    if any(marker in low for marker in RATE_MARKERS):
        return "rate_limit"
    if any(marker in low for marker in LIMIT_MARKERS):
        return "limit_exceeded"
    if any(marker in low for marker in TOKEN_MARKERS):
        return "token_limit"
    if "timeout" in low or "time_limit" in low:
        return "timeout"
    if execution_status == "partial":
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
        group["types"] = dict(sorted(group["types"].items()))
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
        # Solo runs LLM: los chain padres propagan el uso de sus hijos y sumarlo duplicaría.
        "prompt_tokens": sum(run.prompt_tokens or 0 for run in llm_runs),
        "completion_tokens": sum(run.completion_tokens or 0 for run in llm_runs),
        "total_tokens": sum(run.total_tokens or 0 for run in llm_runs),
        "total_cost": round(sum(float(run.total_cost or 0) for run in llm_runs), 6),
    }
    return {"totals": totals, "by_name": [groups[key] for key in sorted(groups)]}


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
        root = next((run for run in runs if str(run.id) == str(trace_id)), None)
        if root is not None and root.end_time is not None and len(runs) == last_count:
            stable += 1
            if stable >= 2:
                break
        else:
            stable = 0
        last_count = len(runs)
        time.sleep(5)
    # La consulta sin filtro devuelve tokens/coste a cero; la filtrada por
    # run_type=llm sí trae el usage. Se fusiona por id.
    try:
        llm_runs = list(
            client.list_runs(project_name=PROJECT, trace_id=trace_id, run_type="llm")
        )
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


def probe_text(log, result):
    """Solo eventos de error/cierre: no escanear texto libre evita falsos 429."""
    parts = []
    prefix = "[architecture_context] "
    for line in log.splitlines():
        if not line.startswith(prefix):
            continue
        try:
            event = json.loads(line[len(prefix):])
        except json.JSONDecodeError:
            continue
        if event.get("event") in {"provider_error", "exception", "node_failed", "execution_finished"}:
            parts.append(
                json.dumps(
                    {
                        key: event[key]
                        for key in ("event", "http_status", "diagnostic", "error_type", "stop_reason")
                        if event.get(key) is not None
                    },
                    ensure_ascii=False,
                )
            )
    for key in ("finalization_reason", "execution_error"):
        if result.get(key):
            parts.append(str(result[key]))
    for error in (result.get("validation_errors") or [])[-5:]:
        parts.append(json.dumps(error, ensure_ascii=False, default=str)[:500])
    for issue in (result.get("knowledge_issues") or [])[-5:]:
        parts.append(json.dumps(issue, ensure_ascii=False, default=str)[:500])
    for comment in (result.get("comments") or [])[-5:]:
        parts.append(str(comment))
    return " ".join(parts)


def sanitize_paths(text):
    """Quita rutas locales del log para que el artefacto no dependa de la máquina."""
    replacements = []
    for path, label in (
        (REPO_ROOT, ""),
        (Path(tempfile.gettempdir()), "%TEMP%"),
        (Path.home(), "~"),
    ):
        raw = str(path)
        # Ruta normal, con barras y escapada dentro de JSON.
        for variant in (raw, raw.replace("\\", "/"), raw.replace("\\", "\\\\")):
            replacements.append((variant, label))
    for old, new in sorted(replacements, key=lambda item: len(item[0]), reverse=True):
        text = text.replace(old, new)
    return text


def canonicalize_index_ids(result):
    """Fija los ids del índice derivados de la ruta absoluta del checkout."""
    document_index = result.get("document_index")
    if isinstance(document_index, dict):
        for key in ("index_id", "repository_id"):
            if key in document_index:
                document_index[key] = f"<{key}>"
    return result


def force_rmtree(path):
    """Borra en Windows aunque ``.git`` deje archivos read-only."""
    def onexc(func, target, _error):
        try:
            os.chmod(target, 0o777)
            func(target)
        except OSError:
            pass

    shutil.rmtree(path, onexc=onexc)


def checkout_fixture():
    """Copia el fixture empaquetado a un repo git de ruta fija.

    El fixture no versiona ``.git``; el runner de architecture-context exige un
    repositorio real. La ruta fija (y las fechas e identidad fijas del commit)
    mantiene deterministas los ids derivados de la ruta.
    """
    root = CHECKOUT
    root.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(REPOSITORY, root)
    # El checkout del repo puede tener CRLF en Windows y LF en otras
    # plataformas: se normaliza para que el commit y el texto indexado sean
    # iguales en cualquier máquina.
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        raw = path.read_bytes()
        if b"\0" in raw:
            continue
        try:
            raw.decode("utf-8")
        except UnicodeDecodeError:
            continue
        normalized = raw.replace(b"\r\n", b"\n")
        if normalized != raw:
            path.write_bytes(normalized)
    env = {
        **os.environ,
        "GIT_AUTHOR_NAME": "Tests",
        "GIT_AUTHOR_EMAIL": "tests@example.invalid",
        "GIT_COMMITTER_NAME": "Tests",
        "GIT_COMMITTER_EMAIL": "tests@example.invalid",
        "GIT_AUTHOR_DATE": "2000-01-01T00:00:00 +0000",
        "GIT_COMMITTER_DATE": "2000-01-01T00:00:00 +0000",
    }
    for arguments in (
        ["init", "-q"],
        ["config", "core.autocrlf", "false"],
        ["config", "core.fileMode", "false"],
        ["add", "."],
        ["commit", "-qm", "fixture"],
    ):
        subprocess.run(
            ["git", "-C", str(root), *arguments], check=True, capture_output=True, env=env
        )
    return root


def execute(run_id, holder, discovery_only=False):
    from langsmith import traceable
    from langsmith.run_helpers import get_current_run_tree

    from server import run_architecture_context as runner
    from server.config.dev_agents_config import load_dev_agents_config
    from server.config.tracing import setup as tracing_setup

    tracing_setup()
    _, settings = load_dev_agents_config()[PROFILE]
    holder["model"] = {
        "profile": PROFILE,
        "provider": settings.provider,
        "name": settings.name,
        "temperature": settings.temperature,
        "max_tokens": settings.max_tokens,
    }

    @traceable(
        name=f"architecture-context-metrics:{run_id}",
        run_type="chain",
        project_name=PROJECT,
        tags=[PROJECT, "langsmith-metrics", run_id],
        metadata={
            "run_id": run_id,
            "fixture": "parceldesk",
            "suite": "architecture-context-agent-tests",
            "workflow": WORKFLOW,
        },
    )
    def run():
        tree = get_current_run_tree()
        if tree is not None:
            holder["trace_id"] = str(tree.id)
            holder["trace_url"] = tree.url() if hasattr(tree, "url") else None
        if WORK_DIR.exists():
            force_rmtree(WORK_DIR)
        WORK_DIR.mkdir(parents=True)
        repository = checkout_fixture()
        database = WORK_DIR / "index.sqlite"
        output = WORK_DIR / "report.json"
        buffer = io.StringIO()
        try:
            with redirect_stdout(buffer), redirect_stderr(buffer):
                code = runner.main(
                    [
                        str(repository),
                        "--database",
                        str(database),
                        "--workflow",
                        WORKFLOW,
                        "--agent-config",
                        PROFILE,
                        "--max-output-tokens",
                        str(MAX_OUTPUT_TOKENS),
                        "--timeout",
                        str(TIMEOUT_SECONDS),
                        "--output",
                        str(output),
                        "--diagnostics",
                        *(["--discovery-only"] if discovery_only else []),
                    ]
                )
            log = buffer.getvalue()
            holder["exit_code"] = code
            holder["log"] = log
            if output.exists():
                data = json.loads(output.read_text(encoding="utf-8"))
                holder["report"] = data
                holder["result"] = canonicalize_index_ids(data["state"]["result"])
        finally:
            try:
                force_rmtree(WORK_DIR)
            except OSError:
                pass
        return holder.get("exit_code", 1)

    return run()


def summarize(holder, run_id):
    result = holder.get("result") or {}
    data = holder.get("report") or {}
    state = data.get("state") or {}
    usage = data.get("model_usage") or {}
    return {
        "execution_status": result.get("execution_status"),
        "finalization_reason": result.get("finalization_reason"),
        "execution_error": result.get("execution_error"),
        "knowledge": len(result.get("knowledge") or []),
        "knowledge_issues": len(result.get("knowledge_issues") or []),
        "consulted_documents": len(result.get("consulted_documents") or []),
        "section_paths": len(result.get("section_paths") or {}),
        "covered_categories": result.get("covered_categories") or [],
        "pending_categories": result.get("pending_categories") or [],
        "evaluated_categories": result.get("evaluated_categories") or [],
        "coverage_assessment_status": result.get("coverage_assessment_status"),
        "validation_errors": len(result.get("validation_errors") or []),
        "comments_tail": (result.get("comments") or [])[-5:],
        "retrieval_rounds": state.get("retrieval_round"),
        "documents": len(state.get("documents") or []),
        "processed_sections": len(state.get("processed_section_ids") or []),
        "model_usage": usage.get("total"),
        "model_usage_by_phase": {
            key: {
                "model_calls": value.get("model_calls"),
                "reported_total_tokens": value.get("reported_total_tokens"),
            }
            for key, value in (usage.get("by_phase") or {}).items()
        },
        "exit_code": holder.get("exit_code"),
        "context": f"langsmith-runs/{run_id}-context.json",
        "log": f"langsmith-runs/{run_id}.log",
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ingest-timeout", type=int, default=240)
    parser.add_argument(
        "--discovery-only",
        action="store_true",
        help="Solo descubrimiento documental: no usa el planificador LLM (verificación determinista).",
    )
    args = parser.parse_args(argv)

    from server.agent_services.budgeting import policy
    from server.agents.architecture_context.config import ArchitectureContextConfig
    from server.config import dev_agents_config

    # El perfil de modelo vive en la suite, no en el dev-agents.yaml local.
    if not AGENTS_CONFIG.is_file():
        raise SystemExit(f"Falta la configuración de modelos de la suite: {AGENTS_CONFIG}")
    dev_agents_config.CONFIG_PATH = AGENTS_CONFIG

    limits = ArchitectureContextConfig(
        max_output_tokens=MAX_OUTPUT_TOKENS, timeout_seconds=TIMEOUT_SECONDS
    )
    run_id = f"{datetime.now(UTC):%Y%m%dT%H%M%S}-{uuid4().hex[:6]}"
    holder = {}
    record = {
        "run_id": run_id,
        "agent": "architecture_context_v1",
        "workflow": WORKFLOW,
        "fixture": "parceldesk",
        "repository": str(REPOSITORY.relative_to(REPO_ROOT)).replace("\\", "/"),
        "project": PROJECT,
        "budgets": {
            "source": "agent-server/launch.json via policy.budgets_enabled (paridad runners)"
        },
        "status_class": None,
        "error": None,
        "trace_id": None,
        "model": None,
        "summary": None,
        "langsmith": None,
    }
    exit_code = 0
    try:
        execute(run_id, holder, discovery_only=args.discovery_only)
        record["summary"] = summarize(holder, run_id)
        record["status_class"] = classify(
            probe_text(holder.get("log") or "", holder.get("result") or {}),
            (holder.get("result") or {}).get("execution_status"),
        )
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
        record["commit"] = ((holder.get("report") or {}).get("indexing") or {}).get("commit")
        record["budgets_enabled"] = policy.budgets_enabled()
        record["runner_config"] = {
            "max_output_tokens_per_call": MAX_OUTPUT_TOKENS,
            "timeout_seconds": TIMEOUT_SECONDS,
            "max_model_calls_config": limits.max_model_calls,
            "max_tool_calls_config": limits.max_tool_calls,
            "max_total_tokens_config": limits.max_total_tokens,
            "max_iterations_config": limits.max_iterations,
        }

    # Un límite del proveedor no deja rastro local: ni registro, ni contexto,
    # ni log, ni línea en el ledger.
    if record["status_class"] in DISCARDED_CLASSES:
        print(f"run_id={run_id} class={record['status_class']} descartado: no se escriben artefactos")
        return exit_code

    RUNS_DIR.mkdir(parents=True, exist_ok=True)
    if record["trace_id"]:
        try:
            runs = poll_runs(
                make_client(), record["trace_id"], timeout_s=args.ingest_timeout
            )
            record["langsmith"] = aggregate(runs)
            record["langsmith"]["ingested_runs"] = len(runs)
            root = next((run for run in runs if str(run.id) == str(record["trace_id"])), None)
            if root is not None and getattr(root, "session_id", None):
                record["trace_url"] = (
                    f"https://smith.langchain.com/projects/{root.session_id}/runs/{record['trace_id']}"
                )
        except Exception as exc:  # noqa: BLE001
            record["langsmith_error"] = f"{type(exc).__name__}: {exc}"[:1000]

    if holder.get("log"):
        (RUNS_DIR / f"{run_id}.log").write_text(
            sanitize_paths(holder["log"]), encoding="utf-8", newline="\n"
        )
    if holder.get("result"):
        (RUNS_DIR / f"{run_id}-context.json").write_text(
            json.dumps(holder["result"], indent=2, ensure_ascii=False), encoding="utf-8", newline="\n"
        )
    per_run = RUNS_DIR / f"{run_id}.json"
    per_run.write_text(
        json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8", newline="\n"
    )
    with LEDGER.open("a", encoding="utf-8", newline="\n") as handle:
        handle.write(
            json.dumps(
                {
                    "run_id": run_id,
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
        json.dumps(record.get("langsmith") or record.get("summary") or record, indent=2, ensure_ascii=False)[:4000]
    )
    print(f"run_id={run_id} class={record['status_class']} trace_id={record['trace_id']}")
    print(f"registro: {per_run}")
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
