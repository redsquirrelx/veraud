"""Ejecución aislada de las pruebas generadas.

Copia solo los archivos bajo prueba a un directorio temporal, escribe las pruebas y
las ejecuta con pytest en un subproceso con tiempo límite, entorno mínimo (sin
credenciales del servidor) y HOME temporal. No es un contenedor: el código del
repositorio auditado se ejecuta, por lo que el aislamiento es de proceso y archivos.
"""

import importlib.util
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import xml.etree.ElementTree as ET
from pathlib import Path

from ..secret_scanner.agent import SECRET_PATTERNS

PASSED, FAILED, SKIPPED, ERROR = "passed", "failed", "skipped", "error"
MAX_OUTPUT = 1500


def pytest_available() -> bool:
    return importlib.util.find_spec("pytest") is not None


def _redact(text: str) -> str:
    for pattern in SECRET_PATTERNS:
        text = re.sub(pattern["regex"], "[CREDENCIAL REDACTADA]", text)
    return text


def run_tests(tests: dict[str, tuple[Path, str, str]], timeout_seconds: float = 60) -> dict[str, dict]:
    """Ejecuta pruebas en un sandbox.

    ``tests`` = {nombre: (archivo_origen, ruta_relativa_destino, código_pytest)}.
    Devuelve {nombre: {"outcome", "message", "seconds", "command"}}.
    """
    if not tests:
        return {}
    with tempfile.TemporaryDirectory(prefix="veraud-verifier-sandbox-") as sandbox:
        root = Path(sandbox)
        (root / "tests").mkdir()
        for name, (source, target, code) in tests.items():
            destination = root / "target" / target
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, destination)
            (root / "tests" / f"{name}.py").write_text(code, encoding="utf-8")
        report = root / "report.xml"
        command = [sys.executable, "-m", "pytest", "tests", "-q", "-p", "no:cacheprovider", "--tb=short",
                   f"--junitxml={report.name}", "-o", "junit_family=xunit2", "--rootdir", "."]
        # Entorno mínimo: sin credenciales del servidor y sin plugins de pytest del entorno.
        environment = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "HOME": sandbox, "PYTHONHASHSEED": "0",
                       "PYTHONDONTWRITEBYTECODE": "1", "TMPDIR": sandbox, "LANG": "C.UTF-8",
                       "PYTEST_DISABLE_PLUGIN_AUTOLOAD": "1"}
        started = time.perf_counter()
        try:
            # check=False: un código de salida distinto de 0 es el resultado esperado cuando una prueba falla.
            completed = subprocess.run(command, cwd=root, env=environment, capture_output=True, text=True,
                                       timeout=timeout_seconds, check=False)
            console = completed.stdout + completed.stderr
        except subprocess.TimeoutExpired:
            return {name: {"outcome": ERROR, "message": f"Tiempo límite de {timeout_seconds:.0f} s agotado.",
                           "seconds": timeout_seconds, "command": "pytest " + f"tests/{name}.py"} for name in tests}
        elapsed = time.perf_counter() - started
        results = _parse_report(report, tests) if report.exists() else {}
        for name in tests:
            entry = results.get(name) or {"outcome": ERROR, "message": _redact(console[-MAX_OUTPUT:])}
            entry.update(seconds=round(elapsed / len(tests), 3), command=f"pytest tests/{name}.py -q")
            results[name] = entry
        return results


def _parse_report(report: Path, tests) -> dict[str, dict]:
    results = {}
    for case in ET.parse(report).getroot().iter("testcase"):
        label = f"{case.get('classname', '')} {case.get('name', '')} {case.get('file', '')}"
        name = next((n for n in tests if re.search(rf"\b{re.escape(n)}\b", label)), None)
        if name is None:
            continue
        outcome, message = PASSED, "La prueba pasó: el defecto no se reproduce."
        for tag, kind in (("failure", FAILED), ("error", ERROR), ("skipped", SKIPPED)):
            node = case.find(tag)
            if node is not None:
                outcome = kind
                message = (node.get("message") or "") + "\n" + (node.text or "")
                break
        results[name] = {"outcome": outcome, "message": _redact(message.strip())[-MAX_OUTPUT:]}
    return results
