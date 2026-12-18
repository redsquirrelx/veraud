"""
probe-032: Verifies that the TransformersEngine.load() method does not directly
mutate the global process environment (os.environ).

A compliant implementation should accept configuration (like offline mode settings)
via dependency injection rather than forcing global state changes.
"""

import ast
import os
from pathlib import Path

def test_transformers_engine_no_global_env_mutation():
    """
    Parses engine.py to ensure that the load() method does not contain
    assignments to os.environ, which would indicate global state mutation.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src/ai-service/inference_server/engine.py"
    
    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    def find_load_method(tree):
        for node in ast.walk(tree):
            if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
                for item in node.body:
                    if isinstance(item, ast.FunctionDef) and item.name == "load":
                        return item
        return None

    load_method = find_load_method(tree)
    if not load_method:
        raise RuntimeError("NOT_VERIFIABLE: TransformersEngine.load method not found")

    # Check for direct os.environ assignments within the load method
    for node in ast.walk(load_method):
        if isinstance(node, ast.Subscript):
            if isinstance(node.value, ast.Attribute):
                if (getattr(node.value.value, "id", None) == "os" and 
                    node.value.attr == "environ"):
                    if isinstance(node.ctx, ast.Store):
                        raise AssertionError(
                            "Violation: TransformersEngine.load() modifies os.environ directly, "
                            "preventing test isolation."
                        )

    # If no assignments found, the test passes.
