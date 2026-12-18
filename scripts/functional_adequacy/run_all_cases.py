"""Ejecuta todos los casos, los compara con expected/ y genera el resumen.

Uso (desde la raíz del repositorio):

    uv run --project agent-server python scripts/functional_adequacy/run_all_cases.py

Para cada caso de datasets/functional_adequacy/ ejecuta
run_functional_adequacy.py y compare_expected.py; después genera
results/summary_metrics.json y lo compara con expected/summary_metrics.json.
Código de salida 0 solo si todo coincide con expected/.
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

from fa_common import EXPECTED_DIR, ROOT, available_cases, result_paths, sha256_file

HERE = Path(__file__).parent


def _run(script: str, *args: str) -> int:
    return subprocess.run([sys.executable, str(HERE / script), *args], check=False).returncode


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--cases", nargs="*", help="Casos a ejecutar (por defecto, todos).")
    args = parser.parse_args(argv)
    cases = sorted(args.cases or available_cases())

    status: dict[str, str] = {}
    for case_id in cases:
        print(f"\n===== {case_id} =====", flush=True)
        if _run("run_functional_adequacy.py", "--case", case_id) != 0:
            status[case_id] = "FALLÓ LA EJECUCIÓN"
            continue
        compared = _run("compare_expected.py", "--case", case_id)
        status[case_id] = "coincide" if compared == 0 else "NO coincide"

    print("\n===== Resumen =====", flush=True)
    summary_status = "no generado"
    if all(value != "FALLÓ LA EJECUCIÓN" for value in status.values()) and _run("summarize_cases.py", "--cases", *cases) == 0:
        actual = result_paths(ROOT, cases[0])["result"].parent / "summary_metrics.json"
        expected = EXPECTED_DIR / "summary_metrics.json"
        if not expected.is_file():
            summary_status = "falta expected/summary_metrics.json"
        else:
            same = sha256_file(actual) == sha256_file(expected)
            summary_status = "coincide" if same else "NO coincide"

    for case_id in cases:
        print(f"{case_id:<24} {status[case_id]}")
    print(f"{'summary_metrics.json':<24} {summary_status}")
    ok = all(value == "coincide" for value in status.values()) and summary_status == "coincide"
    print("RESULTADO:", "TODOS LOS CASOS COINCIDEN con expected/" if ok else "HAY DIFERENCIAS con expected/")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
