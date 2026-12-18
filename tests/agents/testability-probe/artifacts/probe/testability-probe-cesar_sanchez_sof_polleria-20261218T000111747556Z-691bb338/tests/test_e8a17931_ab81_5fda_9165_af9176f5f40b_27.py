"""
probe-027: Verifies that InferenceEngine.load() does not perform direct
filesystem operations using pathlib.Path, which would preclude dependency
injection/substitution for testing. Compliant implementations should use
an injected filesystem abstraction or service.
"""

import ast
import os
from pathlib import Path

REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
ENGINE_PATH = REPO_ROOT / "src" / "ai_service" / "inference_server" / "engine.py"


def test_engine_avoids_direct_filesystem_access():
    """
    Parses the engine.py file to ensure no direct instantiation of pathlib.Path
    occurs inside the load() method, which is the primary indicator of 
    tight coupling to the local filesystem.
    """
    if not ENGINE_PATH.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: {ENGINE_PATH} not found.")

    with open(ENGINE_PATH, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_load_method = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "load":
            found_load_method = True
            # Inspect the body of load() for 'Path(' calls
            for child in ast.walk(node):
                if isinstance(child, ast.Call):
                    # Check if the function being called is 'Path'
                    if isinstance(child.func, ast.Name) and child.func.id == "Path":
                        raise AssertionError(
                            "Direct use of 'Path()' detected in load(). "
                            "This prevents filesystem abstraction and mock injection."
                        )
    
    if not found_load_method:
        raise RuntimeError("NOT_VERIFIABLE: load method not found in source.")

    # If no 'Path()' call was found inside load(), the invariant is satisfied.
    assert True
