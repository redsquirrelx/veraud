"""Semilla de verificación: contexto persistido de una auditoría de seguridad.

La semilla guarda, por hallazgo, la prueba generada, su último resultado y la huella
SHA-256 del archivo afectado. Una reverificación parte de ella: no vuelve a escanear
el repositorio, reutiliza el resultado de los archivos sin cambios y solo vuelve a
ejecutar las pruebas de los archivos modificados.
"""

import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path

SEED_VERSION = 1


def file_digest(path: Path) -> str | None:
    try:
        return hashlib.sha256(path.read_bytes()).hexdigest()
    except OSError:
        return None


def now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def finding_snapshot(finding) -> dict:
    return {key: getattr(finding, key) for key in
            ("finding_id", "rule_id", "rule_name", "severity", "category", "owasp_category", "file_path",
             "line_number", "snippet")}


def write_seed(path: Path, entries: list[dict], created_at: str | None = None) -> dict:
    seed = {"version": SEED_VERSION, "tool": "SecurityVerifierAgent", "created_at": created_at or now(),
            "updated_at": now(), "entries": entries}
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(seed, indent=2, ensure_ascii=False), encoding="utf-8")
    return seed


def read_seed(path: Path) -> dict:
    seed = json.loads(path.read_text(encoding="utf-8"))
    if seed.get("version") != SEED_VERSION:
        raise ValueError(f"Versión de semilla no soportada: {seed.get('version')}")
    return seed
