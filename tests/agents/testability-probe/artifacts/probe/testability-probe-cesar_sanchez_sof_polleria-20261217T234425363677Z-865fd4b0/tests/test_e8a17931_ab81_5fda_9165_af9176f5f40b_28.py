"""
probe-028: Verifies that the engine does not mutate global os.environ in load().
This test uses ast to inspect the source code of TransformersEngine.load for
direct assignments to os.environ, which causes test instability and violates
test-time controllability.
"""

import ast
import os
from pathlib import Path
from ai_service.inference_server.engine import TransformersEngine

def test_no_global_env_mutation():
    """
    Asserts that the load method of TransformersEngine does not perform
    assignments to os.environ.
    """
    source_path = Path(__file__).resolve().parents[1] / "ai-service" / "inference_server" / "engine.py"
    with open(source_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_mutation = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "load":
            for child in ast.walk(node):
                # Look for assignment to os.environ (Subscript)
                # Matches: os.environ[...] = ...
                if isinstance(child, ast.Assign):
                    for target in child.targets:
                        if isinstance(target, ast.Subscript):
                            value = target.value
                            if isinstance(value, ast.Attribute):
                                if (getattr(value.value, "id", None) == "os" and
                                    getattr(value, "attr", None) == "environ"):
                                    found_mutation = True

    # The oracle: failure if mutation is detected (as it prevents isolation).
    # A compliant implementation would use configuration or constructor-injected
    # defaults instead of mutating global state.
    assert not found_mutation, (
        "Detected mutation of os.environ in TransformersEngine.load(). "
        "Global environment modification prevents test isolation and "
        "violates test controllability requirements."
    )
