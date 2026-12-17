"""Demuestra el determinismo: N ejecuciones independientes => hashes idénticos.

Uso (desde la raíz del repositorio):

    uv run --project agent-server python scripts/functional_adequacy/verify_determinism.py --case flask-3.1.0

Cada ejecución es un proceso nuevo con un PYTHONHASHSEED distinto, de modo que
cualquier dependencia del orden de sets o dicts aparecería como diferencia.
Las salidas van a .cache/functional_adequacy/determinism/<caso>/run_<i>/ y el
informe a logs/verify_determinism_<caso>.log. Código de salida 0 solo si todos
los hashes coinciden (y, con --against-expected, también con expected/).
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

from fa_common import (
    DEFAULT_CACHE_DIR,
    EXPECTED_DIR,
    ROOT,
    load_case,
    result_paths,
    sha256_file,
)

RUNNER = Path(__file__).with_name("run_functional_adequacy.py")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--case", required=True)
    parser.add_argument("--runs", type=int, default=3)
    parser.add_argument("--against-expected", action="store_true",
                        help="Además, comparar los hashes con expected/<caso>.json y expected/<caso>_metrics.json.")
    args = parser.parse_args(argv)
    if args.runs < 2:
        parser.error("--runs debe ser al menos 2")
    load_case(args.case)

    report_path = ROOT / "logs" / f"verify_determinism_{args.case}.log"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    lines: list[str] = []

    def emit(message: str) -> None:
        print(message, flush=True)
        lines.append(message)

    emit(f"Verificación de determinismo: caso {args.case}, {args.runs} ejecuciones independientes")
    hashes: list[dict[str, str]] = []
    for index in range(1, args.runs + 1):
        output_dir = DEFAULT_CACHE_DIR / "determinism" / args.case / f"run_{index}"
        env = {**os.environ, "PYTHONHASHSEED": str(index)}
        emit(f"[{index}/{args.runs}] PYTHONHASHSEED={index} -> {output_dir.relative_to(ROOT)}")
        completed = subprocess.run(
            [sys.executable, str(RUNNER), "--case", args.case, "--output-dir", str(output_dir)],
            env=env, capture_output=True, text=True, check=False,
        )
        if completed.returncode != 0:
            emit(f"La ejecución {index} falló (código {completed.returncode}):")
            emit(completed.stdout[-4000:] + completed.stderr[-4000:])
            report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
            return 2
        paths = result_paths(output_dir, args.case)
        hashes.append({"result": sha256_file(paths["result"]), "metrics": sha256_file(paths["metrics"])})
        emit(f"    result  sha256={hashes[-1]['result']}")
        emit(f"    metrics sha256={hashes[-1]['metrics']}")

    identical = all(item == hashes[0] for item in hashes)
    emit(f"Ejecuciones idénticas entre sí: {'SÍ' if identical else 'NO'}")

    matches_expected = True
    if args.against_expected:
        expected = {
            "result": EXPECTED_DIR / f"{args.case}.json",
            "metrics": EXPECTED_DIR / f"{args.case}_metrics.json",
        }
        for key, path in expected.items():
            if not path.is_file():
                emit(f"Falta {path.relative_to(ROOT)}")
                matches_expected = False
                continue
            digest = sha256_file(path)
            same = digest == hashes[0][key]
            matches_expected &= same
            emit(f"expected/{path.name} sha256={digest} -> {'coincide' if same else 'NO coincide'}")

    ok = identical and matches_expected
    emit(f"RESULTADO: {'DETERMINISTA' if ok else 'FALLO'}")
    report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Informe: {report_path.relative_to(ROOT)}")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
