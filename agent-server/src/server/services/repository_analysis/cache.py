"""Bounded in-memory and on-disk cache for repository analysis snapshots.

The key is derived from the retained file contents, the selected commit and the
checkout path, so an uncommitted edit invalidates the entry even when HEAD has
not moved. Cache failures are soft: an unreadable or corrupt entry is simply a
miss and the analysis runs normally.
"""

from __future__ import annotations

import hashlib
import json
import os
import tempfile
from collections import OrderedDict
from pathlib import Path
from threading import Lock

from pydantic import ValidationError

from ...config.settings import resolve_workspace_root
from .schemas import RepositorySnapshot

MEMORY_LIMIT = 3
DISK_LIMIT = 6
_LOCK = Lock()
_MEMORY: OrderedDict[str, RepositorySnapshot] = OrderedDict()


def enabled() -> bool:
    """Allow tests and operators to turn the cache off without changing callers."""
    return os.environ.get("VERAUD_SNAPSHOT_CACHE_ENABLED", "1") != "0"


def directory() -> Path:
    configured = os.environ.get("VERAUD_SNAPSHOT_CACHE_DIR")
    return Path(configured) if configured else resolve_workspace_root() / "cache" / "repository-snapshots"


def key(root: Path, commit: str | None, snapshot_hash: str) -> str:
    payload = json.dumps(
        {"root": str(root), "commit": commit, "snapshot": snapshot_hash},
        sort_keys=True,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _trim_memory() -> None:
    while len(_MEMORY) > MEMORY_LIMIT:
        _MEMORY.popitem(last=False)


def get(cache_key: str) -> tuple[RepositorySnapshot | None, str | None]:
    """Return (snapshot, source) where source is ``memory`` or ``disk``."""
    with _LOCK:
        snapshot = _MEMORY.get(cache_key)
        if snapshot is not None:
            _MEMORY.move_to_end(cache_key)
            return snapshot, "memory"

    target = directory() / f"{cache_key}.json"
    try:
        payload = target.read_bytes()
        snapshot = RepositorySnapshot.model_validate_json(payload)
    except (OSError, ValidationError, ValueError, TypeError):
        return None, None
    with _LOCK:
        _MEMORY[cache_key] = snapshot
        _MEMORY.move_to_end(cache_key)
        _trim_memory()
    try:
        os.utime(target, None)
    except OSError:
        pass
    return snapshot, "disk"


def _trim_disk(target_dir: Path) -> None:
    try:
        entries = sorted(
            (entry for entry in target_dir.glob("*.json") if entry.is_file()),
            key=lambda entry: entry.stat().st_mtime,
        )
    except OSError:
        return
    for entry in entries[:-DISK_LIMIT]:
        try:
            entry.unlink()
        except OSError:
            pass


def put(cache_key: str, snapshot: RepositorySnapshot) -> None:
    with _LOCK:
        _MEMORY[cache_key] = snapshot
        _MEMORY.move_to_end(cache_key)
        _trim_memory()

    target_dir = directory()
    try:
        target_dir.mkdir(parents=True, exist_ok=True)
        target = target_dir / f"{cache_key}.json"
        descriptor, temporary = tempfile.mkstemp(
            prefix=f".{cache_key}-", suffix=".tmp", dir=target_dir
        )
        try:
            with os.fdopen(descriptor, "wb") as stream:
                stream.write(snapshot.model_dump_json().encode("utf-8"))
            os.replace(temporary, target)
        finally:
            if os.path.exists(temporary):
                os.unlink(temporary)
        _trim_disk(target_dir)
    except (OSError, ValueError, TypeError):
        return  # Telemetry-like: a failed cache write must never fail an audit.


def clear(*, memory_only: bool = False) -> None:
    """Test/ops helper: drop in-memory entries and, optionally, disk entries."""
    with _LOCK:
        _MEMORY.clear()
    if memory_only:
        return
    try:
        for entry in directory().glob("*.json"):
            try:
                entry.unlink()
            except OSError:
                pass
    except OSError:
        pass
