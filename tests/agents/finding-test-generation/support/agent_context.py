"""Checkout determinista del fixture empaquetado de Polleria.

La prueba descomprime ``tests/agents/fixtures/polleria/polleria-b516646.zip``
en un directorio temporal fijo y lo inicializa como repositorio git con
identidad y fechas fijas, LF y ``core.autocrlf=false``. Así el commit, el
snapshot y las rutas son iguales entre máquinas y entre corridas.
"""

import os
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

AGENTS_ROOT = Path(__file__).resolve().parents[2]
REPO_ROOT = AGENTS_ROOT.parents[1]
FIXTURE_ZIP = AGENTS_ROOT / "fixtures" / "polleria" / "polleria-b516646.zip"
WORK_DIR = Path(tempfile.gettempdir()) / "veraud-finding-test-generation"

GIT_ENV = {
    "GIT_AUTHOR_NAME": "Tests",
    "GIT_AUTHOR_EMAIL": "tests@example.invalid",
    "GIT_COMMITTER_NAME": "Tests",
    "GIT_COMMITTER_EMAIL": "tests@example.invalid",
    "GIT_AUTHOR_DATE": "2000-01-01T00:00:00 +0000",
    "GIT_COMMITTER_DATE": "2000-01-01T00:00:00 +0000",
}


def _force_remove(path):
    def onexc(func, target, _error):
        try:
            os.chmod(target, 0o777)
            func(target)
        except OSError:
            pass

    shutil.rmtree(path, onexc=onexc)


def unpack_fixture(destination: Path) -> Path:
    if destination.exists():
        _force_remove(destination)
    destination.mkdir(parents=True)
    with zipfile.ZipFile(FIXTURE_ZIP) as archive:
        archive.extractall(destination)
    return destination


def deterministic_checkout(root: Path) -> Path:
    """Inicializa el checkout con un commit reproducible entre máquinas."""
    env = {**os.environ, **GIT_ENV}
    for args in (
        ["init", "-q"],
        ["config", "core.autocrlf", "false"],
        ["config", "core.fileMode", "false"],
        ["add", "-A"],
        ["commit", "-qm", "fixture"],
    ):
        subprocess.run(
            ["git", "-C", str(root), *args],
            check=True,
            capture_output=True,
            env=env,
        )
    return root


def prepare_checkout() -> Path:
    root = unpack_fixture(WORK_DIR / "repo")
    return deterministic_checkout(root)


def cleanup_checkout() -> None:
    if WORK_DIR.exists():
        _force_remove(WORK_DIR)
