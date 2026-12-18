"""Compara una ejecución nueva contra los resultados entregados en expected/.

Uso (desde la raíz del repositorio, después de run_functional_adequacy.py):

    uv run --project agent-server python scripts/functional_adequacy/compare_expected.py --case flask-3.1.0

Compara results/<caso>.json y results/<caso>_metrics.json con
expected/<caso>/<caso>.json y expected/<caso>/<caso>_metrics.json: primero por SHA256 y, si
difieren, lista las rutas JSON con diferencias. No depende de tests/ ni de
agent-server (solo biblioteca estándar). Código de salida 0 si todo coincide.

--update copia los resultados actuales a expected/ (solo para regenerar la
referencia de forma deliberada).
"""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path
from typing import Any

from fa_common import (
    EXPECTED_DIR,
    ROOT,
    expected_paths,
    read_json,
    result_paths,
    sha256_file,
)

MAX_DIFFERENCES = 40


def _differences(expected: Any, actual: Any, path: str = "$") -> list[str]:
    if type(expected) is not type(actual):
        return [f"{path}: tipo {type(expected).__name__} != {type(actual).__name__}"]
    if isinstance(expected, dict):
        found = []
        for key in sorted(set(expected) | set(actual)):
            child = f"{path}.{key}"
            if key not in actual:
                found.append(f"{child}: falta en la ejecución nueva")
            elif key not in expected:
                found.append(f"{child}: no existe en expected")
            else:
                found.extend(_differences(expected[key], actual[key], child))
        return found
    if isinstance(expected, list):
        found = []
        if len(expected) != len(actual):
            found.append(f"{path}: longitud {len(expected)} != {len(actual)}")
        for index, (left, right) in enumerate(zip(expected, actual, strict=False)):
            found.extend(_differences(left, right, f"{path}[{index}]"))
        return found
    if expected != actual:
        return [f"{path}: {str(expected)[:120]!r} != {str(actual)[:120]!r}"]
    return []


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--case", required=True)
    parser.add_argument("--results-dir", type=Path, default=ROOT,
                        help="Directorio que contiene results/ (por defecto, la raíz del repositorio).")
    parser.add_argument("--expected-dir", type=Path, default=EXPECTED_DIR)
    parser.add_argument("--update", action="store_true", help="Copiar los resultados actuales a expected/.")
    args = parser.parse_args(argv)

    paths = result_paths(args.results_dir.resolve(), args.case)
    expected_files = expected_paths(args.case, args.expected_dir)
    pairs = {name: (expected_files[name], paths[name]) for name in ("result", "metrics")}
    for _, actual in pairs.values():
        if not actual.is_file():
            print(f"No existe {actual}. Ejecute antes run_functional_adequacy.py --case {args.case}.")
            return 2

    if args.update:
        for expected, actual in pairs.values():
            expected.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(actual, expected)
            print(f"Actualizado {expected}")
        return 0

    all_equal = True
    for name, (expected, actual) in pairs.items():
        if not expected.is_file():
            print(f"[{name}] falta la referencia {expected}")
            all_equal = False
            continue
        expected_hash, actual_hash = sha256_file(expected), sha256_file(actual)
        equal = expected_hash == actual_hash
        print(f"[{name}] expected sha256={expected_hash}")
        print(f"[{name}] actual   sha256={actual_hash}")
        if equal:
            print(f"[{name}] IDÉNTICO")
            continue
        all_equal = False
        differences = _differences(read_json(expected), read_json(actual))
        if not differences:
            print(f"[{name}] mismo contenido JSON con distinto formato de bytes")
            continue
        print(f"[{name}] DIFERENTE: {len(differences)} diferencias")
        for line in differences[:MAX_DIFFERENCES]:
            print(f"    {line}")
        if len(differences) > MAX_DIFFERENCES:
            print(f"    ... y {len(differences) - MAX_DIFFERENCES} más")

    print("RESULTADO:", "COINCIDE con expected/" if all_equal else "NO coincide con expected/")
    return 0 if all_equal else 1


if __name__ == "__main__":
    raise SystemExit(main())
