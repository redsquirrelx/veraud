"""Papel de cada evidencia según la ruta del archivo citado.

- ``implementation``: código del producto; es la única evidencia que demuestra implementación.
- ``test``: pruebas; muestran el comportamiento esperado, pero no cuentan como implementación.
- ``documentation``: ejemplos y documentación (``docs/``, ``docs_src/``, ``examples/``, ``.md``,
  ``.rst``); ilustran el uso, pero no son el código del producto.

La regla es solo sobre la ruta, así que es determinista y no altera la clasificación.
"""

import re
from typing import Literal

EvidenceRole = Literal["implementation", "test", "documentation"]

TEST_PATH_MARKERS = (
    "/tests/",
    "/test/",
    "tests/",
    "test_",
    "_test.",
    ".spec.",
    ".test.",
)
DOCUMENTATION_DIRECTORIES = frozenset({"doc", "docs", "docs_src", "documentation", "example", "examples"})
DOCUMENTATION_SUFFIXES = (".md", ".rst")
_LINE_SUFFIX = re.compile(r":\d+(?:-\d+)?$")


def is_test_path(path: str) -> bool:
    normalized = f"/{path.strip('/')}/"
    return any(marker in normalized for marker in TEST_PATH_MARKERS)


def evidence_role(file_path: str) -> EvidenceRole:
    """Clasifica una ruta (admite el sufijo ``:inicio-fin`` de los fragmentos)."""
    path = _LINE_SUFFIX.sub("", file_path).replace("\\", "/")
    if is_test_path(path):
        return "test"
    directories = path.lower().strip("/").split("/")[:-1]
    if DOCUMENTATION_DIRECTORIES.intersection(directories) or path.lower().endswith(DOCUMENTATION_SUFFIXES):
        return "documentation"
    return "implementation"
