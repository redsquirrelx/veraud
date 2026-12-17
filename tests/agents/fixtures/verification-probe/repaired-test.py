"""Verification: mod.tag binds the wall clock at call time."""

import os
from pathlib import Path


def test_mod_clock_dependency():
    root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source = (root / "src/syntheticproj/mod.py").read_text(encoding="utf-8")
    assert "datetime.datetime.now()" in source, "expected the current call pattern to be present"
