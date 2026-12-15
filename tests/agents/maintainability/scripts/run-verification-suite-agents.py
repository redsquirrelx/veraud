#!/usr/bin/env python3
"""Una corrida de finding_test_generation o testability_probe, acumulada.

Todo el arnés de estas pruebas vive bajo tests/agents/: este script importa los
agentes de producción de agent-server, ejecuta su CLI en el mismo proceso,
guarda la salida en artifacts/polleria-best-audit/ y la acumula en
verification-suite-runs.jsonl (sin sobrescribir intentos anteriores).

Uso (desde agent-server):
    uv run python ../tests/agents/maintainability/scripts/run-verification-suite-agents.py --agent finding_test_generation
    uv run python ../tests/agents/maintainability/scripts/run-verification-suite-agents.py --agent testability_probe
"""

import argparse
import io
import subprocess
import sys
from contextlib import redirect_stdout
from datetime import UTC, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
SUITE = HERE.parent
REPO_ROOT = SUITE.parents[2]
ART = SUITE / "artifacts" / "polleria-best-audit"
DEFAULT_REPO = REPO_ROOT / "appdata" / "workspace" / "1373928788-Cesar-Sanchez-sof-Polleria"
DEFAULT_FINDINGS = {
    "finding_test_generation": ART / "audit-export.json",
    "testability_probe": ART / "probe-input.json",
}

sys.path[:0] = [str(REPO_ROOT / "agent-server" / "src")]


def run_finding_test_generation(args):
    from server.agents.finding_test_generation.cli import main as cli_main

    argv = [
        "generate",
        "--findings", str(args.findings),
        "--repo", str(args.repo),
        "--output", str(ART / "ftg"),
        "--llm", args.llm,
        "--agent-config", args.agent_config,
        "--json",
    ]
    if args.allow_local_unsafe_execution:
        argv.append("--allow-local-unsafe-execution")
    if args.temperature is not None:
        argv += ["--temperature", str(args.temperature)]
    buffer = io.StringIO()
    with redirect_stdout(buffer):
        code = cli_main(argv)
    return code, buffer.getvalue()


def run_testability_probe(args):
    from server.agents.testability_probe.cli import main as cli_main

    argv = [
        "generate",
        "--findings", str(args.findings),
        "--repo", str(args.repo),
        "--architecture-context", str(args.architecture_context),
        "--output", str(ART / "probe"),
        "--agent-config", args.agent_config,
        "--no-install",
        "--json",
    ]
    if args.allow_local_unsafe_execution:
        argv.append("--allow-local-unsafe-execution")
    if args.temperature is not None:
        argv += ["--temperature", str(args.temperature)]
    buffer = io.StringIO()
    old_argv = sys.argv[:]
    sys.argv = ["testability-probe", *argv]
    try:
        with redirect_stdout(buffer):
            code = cli_main()
    finally:
        sys.argv = old_argv
    return code, buffer.getvalue()


RUNNERS = {
    "finding_test_generation": run_finding_test_generation,
    "testability_probe": run_testability_probe,
}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--agent", required=True, choices=sorted(RUNNERS))
    parser.add_argument("--findings", type=Path, default=None, help="Audit export (FTG) o input del probe; por defecto el del artefacto guardado")
    parser.add_argument("--repo", type=Path, default=DEFAULT_REPO)
    parser.add_argument("--architecture-context", type=Path, default=ART / "architecture-context.json")
    parser.add_argument("--llm", choices=("none", "provider"), default="provider", help="FTG: usa el LLM del proveedor para seleccionar reglas")
    parser.add_argument("--agent-config", default="dummy")
    parser.add_argument("--temperature", type=float, default=None)
    parser.add_argument("--allow-local-unsafe-execution", action="store_true", help="DANGER: ejecuta la suite generada en una copia desechable del repo")
    args = parser.parse_args(argv)
    if args.findings is None:
        args.findings = DEFAULT_FINDINGS[args.agent]
    if not args.findings.is_file():
        parser.error(f"No existe el findings de entrada: {args.findings}")
    if not args.repo.is_dir():
        parser.error(f"No existe el repositorio: {args.repo}")

    started = datetime.now(UTC)
    code, output = RUNNERS[args.agent](args)
    stamp = f"{started:%Y%m%dT%H%M%S}"
    result_path = ART / ("ftg" if args.agent == "finding_test_generation" else "probe") / f"result-batch-{stamp}.json"
    result_path.write_text(output, encoding="utf-8")

    collected = subprocess.run(
        [sys.executable, str(HERE / "collect-verification-suite-runs.py"), "--no-traces"],
        check=False,
    )
    print(f"agent={args.agent} exit={code} resultado={result_path}")
    return 0 if code == 0 and collected.returncode == 0 else 2


if __name__ == "__main__":
    raise SystemExit(main())
