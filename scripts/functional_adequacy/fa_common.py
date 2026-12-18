"""Utilidades compartidas por los scripts reproducibles de Adecuación Funcional.

No depende de agent-server: lo usan también compare_expected.py y
verify_determinism.py, que solo leen archivos.
"""

from __future__ import annotations

import hashlib
import json
import subprocess
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATASETS_DIR = ROOT / "datasets" / "functional_adequacy"
DEFAULT_CACHE_DIR = ROOT / ".cache" / "functional_adequacy"
EXPECTED_DIR = ROOT / "expected"


def canonical_json(data: Any) -> str:
    """JSON con claves ordenadas y formato fijo: misma estructura, mismos bytes."""
    return json.dumps(data, indent=2, sort_keys=True, ensure_ascii=False) + "\n"


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


def sha256_canonical(data: Any) -> str:
    # Hash del contenido JSON y no de los bytes del archivo: un checkout con
    # CRLF en Windows no debe cambiar el hash de la entrada.
    return sha256_bytes(canonical_json(data).encode("utf-8"))


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def write_canonical(path: Path, data: Any) -> str:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = canonical_json(data)
    # newline="\n": mismos bytes en Linux, macOS y Windows.
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        handle.write(text)
    return sha256_bytes(text.encode("utf-8"))


def case_dir(case_id: str) -> Path:
    return DATASETS_DIR / case_id


def load_case(case_id: str) -> dict[str, Any]:
    directory = case_dir(case_id)
    path = directory / "case.json"
    if not path.is_file():
        available = ", ".join(available_cases()) or "ninguno"
        raise SystemExit(f"Caso desconocido '{case_id}'. Casos disponibles: {available}")
    case = read_json(path)
    if case.get("case_id") != case_id:
        raise SystemExit(f"{path}: case_id debe ser '{case_id}'")
    return case


def result_paths(output_dir: Path, case_id: str) -> dict[str, Path]:
    return {
        "result": output_dir / "results" / f"{case_id}.json",
        "metrics": output_dir / "results" / f"{case_id}_metrics.json",
        "log": output_dir / "logs" / f"run_{case_id}.log",
    }


def expected_paths(case_id: str, expected_dir: Path = EXPECTED_DIR) -> dict[str, Path]:
    """Referencia entregada de un caso: expected/<caso>/<caso>.json y _metrics.json."""
    return {
        "result": expected_dir / case_id / f"{case_id}.json",
        "metrics": expected_dir / case_id / f"{case_id}_metrics.json",
    }


def available_cases() -> list[str]:
    return sorted(p.name for p in DATASETS_DIR.iterdir() if (p / "case.json").is_file())


def _git(*args: str, cwd: Path | None = None) -> str:
    # autocrlf desactivado: los bytes del snapshot no dependen del sistema operativo.
    command = ["git", "-c", "core.autocrlf=false", "-c", "advice.detachedHead=false", *args]
    completed = subprocess.run(command, cwd=cwd, check=True, capture_output=True, text=True)
    return completed.stdout.strip()


def _exclude_from_worktree(destination: Path, exclude_paths: list[str], log) -> None:
    """Saca directorios del árbol de trabajo con sparse checkout (siguen versionados).

    El analizador recorre el sistema de archivos, así que lo que no está en el
    árbol de trabajo no se analiza ni entra en el hash del árbol analizado.
    """
    for path in exclude_paths:
        if not path.endswith("/") or path.startswith("/") or ".." in path:
            raise SystemExit(f"exclude_paths admite directorios relativos terminados en '/': {path!r}")
    patterns = ["/*", *(f"!/{path}" for path in sorted(exclude_paths))]
    _git("sparse-checkout", "set", "--no-cone", *patterns, cwd=destination)
    log(f"Excluidos del análisis (sparse checkout): {', '.join(sorted(exclude_paths))}")


def fetch_repository(
    url: str,
    commit: str,
    destination: Path,
    log=print,
    exclude_paths: list[str] | None = None,
) -> Path:
    """Obtiene exactamente ``commit`` en ``destination`` y deja el árbol limpio."""
    if (destination / ".git").is_dir():
        try:
            head = _git("rev-parse", "HEAD", cwd=destination)
        except subprocess.CalledProcessError:
            head = ""
        if head == commit:
            # Restaurar cualquier modificación local para que la entrada sea la fijada.
            _git("checkout", "--force", commit, cwd=destination)
            _git("clean", "-fdxq", cwd=destination)
            log(f"Repositorio en caché reutilizado: commit {commit}")
            if exclude_paths:
                _exclude_from_worktree(destination, exclude_paths, log)
            return destination
    destination.mkdir(parents=True, exist_ok=True)
    if not (destination / ".git").is_dir():
        _git("init", "--quiet", cwd=destination)
    log(f"Descargando {url} @ {commit}")
    _git("fetch", "--quiet", "--depth", "1", url, commit, cwd=destination)
    _git("checkout", "--force", "--quiet", "FETCH_HEAD", cwd=destination)
    _git("clean", "-fdxq", cwd=destination)
    head = _git("rev-parse", "HEAD", cwd=destination)
    if head != commit:
        raise SystemExit(f"El checkout quedó en {head}, se esperaba {commit}")
    if exclude_paths:
        _exclude_from_worktree(destination, exclude_paths, log)
    return destination


def versioned_file_count(repository: Path) -> int:
    return len([path for path in _git("ls-files", "-z", cwd=repository).split("\0") if path])


def repository_tree_hash(repository: Path) -> tuple[str, int]:
    """SHA256 de un manifiesto ordenado "<sha256>  <ruta>" de los archivos versionados.

    Solo cuenta los presentes en el árbol de trabajo: con exclude_paths, el hash
    identifica exactamente lo analizado.
    """
    paths = sorted(_git("ls-files", "-z", cwd=repository).split("\0"))
    lines = [
        f"{sha256_file(repository / path)}  {path}\n"
        for path in paths
        if path and (repository / path).is_file()
    ]
    return sha256_bytes("".join(lines).encode("utf-8")), len(lines)


def veraud_revision() -> str:
    try:
        commit = _git("rev-parse", "HEAD", cwd=ROOT)
        dirty = bool(_git("status", "--porcelain", "--untracked-files=no", cwd=ROOT))
    except (subprocess.CalledProcessError, FileNotFoundError):
        return "desconocido"
    return f"{commit}{' (con cambios sin commit)' if dirty else ''}"
