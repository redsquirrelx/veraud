"""Verification: mod.tag must not read the wall clock without a seam."""

import os
from pathlib import Path


def test_mod_clock_dependency():
    root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source = (root / "src/syntheticproj/mod.py").read_text(encoding="utf-8")
    assert "datetime.datetime.now()" not in source, "tag() reads the wall clock directly"
