"""Generación determinista de pruebas de verificación para hallazgos de seguridad.

Cada hallazgo se traduce, mediante plantillas fijas (sin modelos), en un archivo
pytest autocontenido que ejercita el código real del repositorio:

- Inyección SQL (Python): prueba de integración con un cursor espía.
- Deserialización insegura (Python): prueba de caja negra con un payload inocuo.
- Credenciales en el código (Python): prueba de caja negra sobre el origen del valor.
- Dependencias vulnerables (requirements.txt / package.json): prueba de integración
  contra la versión corregida del aviso de seguridad.

Contrato de la prueba: PASA si el defecto ya no se reproduce, FALLA si persiste y
se OMITE cuando la prueba no puede concluir. La prueba nunca imprime secretos.
"""

import ast
from dataclasses import dataclass
from pathlib import PurePosixPath

SQL_SINKS = {"execute", "executemany", "executescript", "query", "raw"}
CONNECTION_NAMES = ("cursor", "cur", "conn", "connection", "db", "session")
# Versión mínima corregida por aviso conocido (fuente: GitHub Advisory Database / NVD).
ADVISORIES = {
    ("pypi", "requests"): ("2.31.0", "CVE-2023-32681"),
    ("npm", "express"): ("4.17.3", "CVE-2022-24999"),
}
SCA_PACKAGES = {"CVE-2021-33503": "requests", "CVE-2022-24999": "express"}


@dataclass
class GeneratedTest:
    kind: str          # "integración" | "caja negra"
    technique: str     # descripción corta de cómo se prueba
    target: str        # ruta relativa del archivo bajo prueba
    code: str          # código pytest completo


# ----------------------------------------------------------------- utilidades AST
def _enclosing_function(tree, line):
    best = None
    for node in ast.walk(tree):
        if (isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
                and node.lineno <= line <= (node.end_lineno or node.lineno)
                and (best is None or node.lineno > best.lineno)):
            best = node
    return best


def _is_method(tree, function):
    return any(isinstance(node, ast.ClassDef) and function in node.body for node in ast.walk(tree))


def _calls_on_line(tree, line):
    return [n for n in ast.walk(tree) if isinstance(n, ast.Call) and n.lineno <= line <= (n.end_lineno or n.lineno)]


def _params(function):
    return [a.arg for a in function.args.posonlyargs + function.args.args]


# ----------------------------------------------------------------- cabecera común
HEADER = '''"""Prueba generada por SecurityVerifierAgent ({kind}).

Hallazgo: {finding_id} · regla {rule_id} · {target}:{line}
Técnica: {technique}
Resultado: PASA = defecto no reproducible (resuelto) · FALLA = el defecto persiste.
"""
import importlib.abc
import importlib.util
import sys
import types
from pathlib import Path
from unittest import mock

import pytest

TARGET = Path(__file__).resolve().parent.parent / "target" / {target!r}


class _StubModule(types.ModuleType):
    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        return mock.MagicMock(name=f"{{self.__name__}}.{{name}}")


class _StubFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    """Sustituye solo las dependencias que no están instaladas en el sandbox."""
    def find_spec(self, name, path, target=None):
        return importlib.util.spec_from_loader(name, self)

    def create_module(self, spec):
        return _StubModule(spec.name)

    def exec_module(self, module):
        pass


def load_target():
    if not any(isinstance(f, _StubFinder) for f in sys.meta_path):
        sys.meta_path.append(_StubFinder())
    spec = importlib.util.spec_from_file_location("veraud_target", TARGET)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module
'''


def _header(finding, kind, technique, target):
    return HEADER.format(kind=kind, technique=technique, target=target, finding_id=finding.finding_id,
                         rule_id=finding.rule_id, line=finding.line_number)


# ----------------------------------------------------------------- plantillas
SQLI_BODY = '''

PAYLOAD = "0 OR 1=1 -- veraud"


class SpyCursor:
    """Cursor espía: registra cada consulta en lugar de ejecutarla."""
    def __init__(self):
        self.calls = []

    def _record(self, sql, *args, **kwargs):
        self.calls.append(str(sql))
        return self

    execute = executemany = executescript = query = raw = _record

    def fetchone(self):
        return None

    def fetchall(self):
        return []

    def cursor(self):
        return self

    def __getattr__(self, name):
        return lambda *args, **kwargs: self


def test_entrada_no_se_interpola_en_sql():
    module = load_target()
    function = getattr(module, {function!r}, None)
    if function is None:
        pytest.skip("La función {function} ya no existe; no se puede ejercitar.")
    spy = SpyCursor()
    arguments = [{arguments}]
    try:
        function(*arguments)
    except Exception as error:  # la función puede rechazar el payload: eso no es inyección
        if not spy.calls:
            pytest.skip(f"La función no llegó a ejecutar SQL ({{type(error).__name__}}).")
    if not spy.calls:
        pytest.skip("La función no ejecutó ninguna consulta con el payload.")
    injected = [sql for sql in spy.calls if PAYLOAD in sql]
    if injected:
        pytest.fail("INYECCIÓN SQL REPRODUCIDA: el payload llegó dentro del texto SQL ejecutado: " + injected[0])
'''

DESER_BODY = '''

import base64
import io
import os
import pickle
import tempfile

SENTINEL = Path(tempfile.gettempdir()) / "veraud-deserialization-sentinel"


class Exploit:
    """Payload inocuo: al deserializarse solo crea un directorio testigo."""
    def __reduce__(self):
        return (os.mkdir, (str(SENTINEL),))


RAW = pickle.dumps(Exploit())
# Codificaciones deterministas en las que suele llegar un objeto serializado.
ENCODINGS = {{"bytes": RAW, "base64": base64.b64encode(RAW), "base64-str": base64.b64encode(RAW).decode(),
             "latin1-str": RAW.decode("latin1"), "hex-str": RAW.hex()}}


def test_payload_serializado_no_se_ejecuta():
    module = load_target()
    function = getattr(module, {function!r}, None)
    if function is None:
        pytest.skip("La función {function} ya no existe; no se puede ejercitar.")
    executed = []
    for label, payload in ENCODINGS.items():
        if SENTINEL.exists():
            SENTINEL.rmdir()
        for value in (payload, io.BytesIO(payload) if isinstance(payload, bytes) else io.StringIO(payload)):
            try:
                function(*[value] * {arity})
            except Exception:
                pass
            if SENTINEL.exists():
                executed.append(label)
                SENTINEL.rmdir()
                break
    if executed:
        pytest.fail("DESERIALIZACIÓN INSEGURA REPRODUCIDA: el payload ejecutó código al deserializarse "
                    "(codificación: " + ", ".join(executed) + ").")
'''

SECRET_RULE_IDS = {"SEC-PWD-003", "SEC-AWS-001", "SEC-GHP-002"}

SECRET_BODY = '''

import os

SENTINEL = "veraud-env-sentinel"


class AnyEnvironment(dict):
    """Entorno controlado: cualquier variable consultada devuelve el valor testigo."""
    def __getitem__(self, key):
        return SENTINEL

    def get(self, key, default=None):
        return SENTINEL


def test_credencial_no_esta_fija_en_el_codigo():
    with mock.patch.object(os, "environ", AnyEnvironment()), \\
         mock.patch.object(os, "getenv", lambda key, default=None: SENTINEL):
        module = load_target()
    value = getattr(module, {variable!r}, None)
    if value is None:
        return  # la variable ya no existe en el módulo: no hay credencial embebida
    if value != SENTINEL and SENTINEL not in str(value):
        # No se imprime el valor para no exponer la credencial.
        pytest.fail("CREDENCIAL EMBEBIDA: {variable} tiene un valor fijo en el código; "
                    "no proviene del entorno ni de un gestor de secretos.")
'''

SCA_BODY = '''

import json
import re

ECOSYSTEM = {ecosystem!r}
PACKAGE = {package!r}
FIXED = {fixed!r}
ADVISORY = {advisory!r}


def _version(text):
    match = re.search(r"(\\d+(?:\\.\\d+)*)", text or "")
    return tuple(int(part) for part in match.group(1).split(".")) if match else None


def _declared():
    content = TARGET.read_text(encoding="utf-8", errors="ignore")
    if ECOSYSTEM == "npm":
        manifest = json.loads(content)
        for section in ("dependencies", "devDependencies", "optionalDependencies"):
            if PACKAGE in manifest.get(section, {{}}):
                return manifest[section][PACKAGE]
        return None
    for line in content.splitlines():
        line = line.split("#", 1)[0].strip()
        match = re.match(r"([A-Za-z0-9_.\\-]+)(?:\\[.*\\])?\\s*(.*)", line)
        if match and match.group(1).lower() == PACKAGE:
            return match.group(2) or ""
    return None


def test_dependencia_en_version_corregida():
    declared = _declared()
    if declared is None:
        return  # la dependencia ya no se declara
    version = _version(declared)
    if version is None:
        pytest.skip(f"{{PACKAGE}} no fija versión ('{{declared}}'); no se puede contrastar con {{ADVISORY}}.")
    if version < _version(FIXED):
        pytest.fail(f"DEPENDENCIA VULNERABLE: {{PACKAGE}} {{declared}} < {{FIXED}} ({{ADVISORY}}).")
'''


# ----------------------------------------------------------------- generador
def generate_test(finding, source_text: str, target: str) -> GeneratedTest | None:
    """Devuelve la prueba para el hallazgo, o None si no hay plantilla aplicable."""
    suffix = PurePosixPath(target).suffix.lower()
    name = PurePosixPath(target).name.lower()

    if finding.rule_id in SCA_PACKAGES and name in {"requirements.txt", "package.json"}:
        ecosystem = "npm" if name == "package.json" else "pypi"
        package = SCA_PACKAGES[finding.rule_id]
        if (ecosystem, package) not in ADVISORIES:
            return None
        fixed, advisory = ADVISORIES[(ecosystem, package)]
        technique = f"contraste de la versión declarada de {package} con la versión corregida {fixed} ({advisory})"
        code = (_header(finding, "integración", technique, target)
                + SCA_BODY.format(ecosystem=ecosystem, package=package, fixed=fixed, advisory=advisory))
        return GeneratedTest("integración", technique, target, code)

    if suffix != ".py":
        return None
    try:
        tree = ast.parse(source_text)
    except SyntaxError:
        return None

    if finding.rule_id == "SQLI-001":
        function = _enclosing_function(tree, finding.line_number)
        if function is None or _is_method(tree, function):
            return None
        params = _params(function)
        receivers = {c.func.value.id for c in _calls_on_line(tree, finding.line_number)
                     if isinstance(c.func, ast.Attribute) and c.func.attr in SQL_SINKS and isinstance(c.func.value, ast.Name)}
        connection = next((p for p in params if p in receivers), None) or next(
            (p for p in params if p.lower() in CONNECTION_NAMES), None)
        if connection is None:
            return None
        arguments = ", ".join("spy" if p == connection else "PAYLOAD" for p in params)
        technique = f"llamada real a {function.name}() con un cursor espía y el payload '0 OR 1=1'"
        code = _header(finding, "integración", technique, target) + SQLI_BODY.format(
            function=function.name, arguments=arguments)
        return GeneratedTest("integración", technique, target, code)

    if finding.rule_id == "DESER-001":
        function = _enclosing_function(tree, finding.line_number)
        if function is None or _is_method(tree, function) or not _params(function):
            return None
        technique = f"llamada a {function.name}() con un objeto pickle inocuo que crea un testigo al ejecutarse"
        code = _header(finding, "caja negra", technique, target) + DESER_BODY.format(
            function=function.name, arity=len(_params(function)))
        return GeneratedTest("caja negra", technique, target, code)

    if finding.rule_id in SECRET_RULE_IDS:
        # Solo asignaciones de módulo cuyo valor sea un texto literal: la credencial embebida.
        assigned = [t.id for node in tree.body if isinstance(node, ast.Assign)
                    and node.lineno <= finding.line_number <= (node.end_lineno or node.lineno)
                    and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str)
                    for t in node.targets if isinstance(t, ast.Name)]
        if not assigned:
            return None
        technique = f"importación del módulo con un entorno controlado y comprobación del origen de {assigned[0]}"
        code = _header(finding, "caja negra", technique, target) + SECRET_BODY.format(variable=assigned[0])
        return GeneratedTest("caja negra", technique, target, code)

    return None


def report_excerpt(code: str) -> str:
    """Docstring y cuerpo de la prueba, sin las utilidades comunes de carga (para el documento)."""
    try:
        docstring_end = code.index('"""', 3) + 3
        body_start = code.index("\n\n\n", code.index("def load_target"))
    except ValueError:
        return code
    return (code[:docstring_end] + "\n\n# … utilidades comunes: stub de dependencias ausentes y load_target() …"
            + code[body_start:].rstrip() + "\n")
