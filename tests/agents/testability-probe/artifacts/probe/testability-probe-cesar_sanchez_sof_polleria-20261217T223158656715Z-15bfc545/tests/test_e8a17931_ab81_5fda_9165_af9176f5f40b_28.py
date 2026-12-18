"""
probe-028: Ensures filesystem access is abstracted from path literals.
This test verifies that TransformersEngine.load uses a direct hardcoded Path
instantiation from settings, which prevents injecting a virtual filesystem.
Passing implementation would use an injected filesystem provider or abstraction.
"""

import ast
import os
from pathlib import Path
from typing import List

def test_engine_no_direct_filesystem_pathing():
    """
    Analyzes the source code of TransformersEngine to ensure it does not
    contain direct Path(...) instantiation and read_text() calls which
    bind the engine to the concrete filesystem.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"

    if not engine_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {engine_path}")

    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    violations: List[str] = []

    for node in ast.walk(tree):
        # Detect: adapter_dir = Path(self._settings.adapter_dir)
        if isinstance(node, ast.Assign):
            if isinstance(node.value, ast.Call):
                if isinstance(node.value.func, ast.Name) and node.value.func.id == "Path":
                    violations.append(f"Hardcoded Path() at line {node.lineno}")

        # Detect: (adapter_dir / "adapter_config.json").read_text(...)
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute) and node.func.attr == "read_text":
                violations.append(f"Direct read_text() call at line {node.lineno}")

    # The condition is present (violations > 0) if hardcoded paths are used.
    # The oracle must FAIL (assert) when the unwanted condition exists.
    assert not violations, f"Detected hardcoded filesystem usage: {', '.join(violations)}"
