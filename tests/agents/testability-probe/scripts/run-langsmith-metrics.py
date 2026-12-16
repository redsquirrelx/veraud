#!/usr/bin/env python3
"""Una corrida acumulada de TestabilityProbeAgent con modelo real.

Todo el arnés vive bajo tests/agents/: importa el agente de producción de
agent-server, ejecuta su CLI en el mismo proceso y acumula el resultado en
langsmith-runs.jsonl (nunca sobrescribe intentos anteriores).

Uso (desde agent-server):
    uv run python ../tests/agents/testability-probe/scripts/run-langsmith-metrics.py
    uv run python ../tests/agents/testability-probe/scripts/run-langsmith-metrics.py --dry-run
"""

import argparse
import io
import json
import sys
from contextlib import redirect_stderr, redirect_stdout
from datetime import UTC, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
SUITE = HERE.parent
REPO_ROOT = SUITE.parents[2]
FIXTURE = REPO_ROOT / "tests" / "agents" / "fixtures" / "polleria-best-audit"
DEFAULT_REPO = REPO_ROOT / "appdata" / "workspace" / "1373928788-Cesar-Sanchez-sof-Polleria"
RUNS = SUITE / "langsmith-runs"
LEDGER = SUITE / "langsmith-runs.jsonl"
ART = SUITE / "artifacts" / "probe"
AGENT = "testability_probe"

sys.path[:0] = [str(REPO_ROOT / "agent-server" / "src")]


def run_slug(result):
    name = Path(str(result.get("output_dir") or "")).name
    parts = name.split("-")
    for index, part in enumerate(parts):
        if len(part) >= 16 and part[:8].isdigit() and "T" in part:
            stamp = part[:15]
            tail = next((p for p in reversed(parts[index + 1:]) if p), "")
            return f"{stamp}-{tail}" if tail else stamp
    return f"{datetime.now(UTC):%Y%m%dT%H%M%S}-{datetime.now(UTC).microsecond:06d}"


def classify(result, code, stderr_text):
    if result.get("ok"):
        return "ok"
    text = (json.dumps(result.get("errors") or [], ensure_ascii=False) + " " + stderr_text).lower()
    if any(marker in text for marker in ("429", "quota", "resource_exhausted", "rate limit")):
        return "rate_limit"
    if any(marker in text for marker in ("model_call_limit", "tool_budget", "call_limit", "tool_limit")):
        return "limit_exceeded"
    if result.get("validation_status") == "environment_blocked":
        return "partial_other"
    return "failed_other" if code != 0 else "partial_other"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--findings", type=Path, default=FIXTURE / "probe-input.json", help="Input del probe (audit export convertido)")
    parser.add_argument("--repo", type=Path, default=DEFAULT_REPO, help="Checkout del repositorio auditado")
    parser.add_argument("--architecture-context", type=Path, default=FIXTURE / "architecture-context.json")
    parser.add_argument("--output", type=Path, default=ART, help="Carpeta padre de los artefactos del agente")
    parser.add_argument("--agent-config", default="dummy")
    parser.add_argument("--temperature", type=float, default=None)
    parser.add_argument("--install", action="store_true", help="Permite descargar dependencias Node")
    parser.add_argument("--allow-local-unsafe-execution", action="store_true", help="DANGER: ejecuta los tests generados en una copia desechable del repo")
    parser.add_argument("--dry-run", action="store_true", help="Muestra las rutas resueltas y el argv del CLI sin ejecutar el agente")
    args = parser.parse_args(argv)
    if not args.findings.is_file():
        parser.error(f"No existe el input del probe: {args.findings}")
    if not args.repo.is_dir():
        parser.error(f"No existe el repositorio: {args.repo}")
    if not args.architecture_context.is_file():
        parser.error(f"No existe el architecture context: {args.architecture_context}")
    args.output.mkdir(parents=True, exist_ok=True)

    cli_args = [
        "generate",
        "--findings", str(args.findings),
        "--repo", str(args.repo),
        "--architecture-context", str(args.architecture_context),
        "--output", str(args.output),
        "--agent-config", args.agent_config,
        "--json",
    ]
    if not args.install:
        cli_args.append("--no-install")
    if args.allow_local_unsafe_execution:
        cli_args.append("--allow-local-unsafe-execution")
    if args.temperature is not None:
        cli_args += ["--temperature", str(args.temperature)]
    if args.dry_run:
        print(json.dumps({
            "agent": AGENT,
            "findings": str(args.findings),
            "repo": str(args.repo),
            "architecture_context": str(args.architecture_context),
            "output": str(args.output),
            "ledger": str(LEDGER),
            "argv": ["testability-probe", *cli_args],
        }, indent=2, ensure_ascii=False))
        return 0

    from server.agents.testability_probe.cli import main as cli_main

    started = datetime.now(UTC)
    out_buffer, err_buffer = io.StringIO(), io.StringIO()
    old_argv = sys.argv[:]
    sys.argv = ["testability-probe", *cli_args]
    try:
        with redirect_stdout(out_buffer), redirect_stderr(err_buffer):
            code = cli_main()
    except Exception as error:  # noqa: BLE001 - el intento debe quedar registrado igualmente
        code = 1
        err_buffer.write(f"\n{type(error).__name__}: {error}")
    finally:
        sys.argv = old_argv
    output, stderr_text = out_buffer.getvalue(), err_buffer.getvalue()
    stamp = f"{started:%Y%m%dT%H%M%S}"
    result_path = ART / f"result-batch-{stamp}.json"
    result_path.write_text(output, encoding="utf-8")
    (ART / f"attempt-{stamp}.log").write_text(stderr_text, encoding="utf-8")
    try:
        result = json.loads(output)
    except json.JSONDecodeError:
        result = {}

    run_id = f"testability-probe-{run_slug(result)}"
    status = classify(result, code, stderr_text)
    RUNS.mkdir(parents=True, exist_ok=True)
    record_rel = f"langsmith-runs/{run_id}.json"
    record = {
        "run_id": run_id,
        "agent": AGENT,
        "status_class": status,
        "llm": "provider",
        "ok": result.get("ok"),
        "termination_reason": result.get("termination_reason"),
        "suite_id": result.get("suite_id"),
        "validation_status": result.get("validation_status"),
        "verifications": [
            {"verification_id": item.get("verification_id"), "outcome": item.get("outcome")}
            for item in (result.get("verifications") or [])
        ],
        "limitations": len(result.get("limitations") or []),
        "errors": result.get("errors") or [],
        "output_dir": result.get("output_dir"),
        "model": {"profile": args.agent_config, "provider": "google", "name": "gemini-3.1-flash-lite"},
        "exit_code": code,
        "result_file": str(result_path.relative_to(SUITE)).replace("\\", "/"),
        "at": datetime.now(UTC).isoformat(),
    }
    (SUITE / record_rel).write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8")
    with LEDGER.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps({
            "run_id": run_id, "agent": AGENT, "status_class": status, "llm": "provider",
            "ok": record["ok"], "termination_reason": record["termination_reason"],
            "suite_id": record["suite_id"], "validation_status": record["validation_status"],
            "verifications": len(record["verifications"]), "output_dir": record["output_dir"],
            "reason": (stderr_text.strip().splitlines() or [None])[-1][:300] if status != "ok" else None,
            "record": record_rel, "at": record["at"],
        }, ensure_ascii=False) + "\n")
    print(f"run_id={run_id} class={status} exit={code} verifications={len(record['verifications'])}")
    print(f"registro: {SUITE / record_rel}")
    return 0 if status == "ok" else 2


if __name__ == "__main__":
    raise SystemExit(main())
