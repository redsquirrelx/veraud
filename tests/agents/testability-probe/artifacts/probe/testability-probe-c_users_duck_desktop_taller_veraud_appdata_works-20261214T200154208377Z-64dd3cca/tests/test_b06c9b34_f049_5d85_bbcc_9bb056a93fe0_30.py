"""
probe-030: Verifies that TransformersEngine.load does not directly mutate os.environ.

The current implementation violates isolation by hard-coding assignments to
'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' within the load() method. This test
uses AST analysis to detect these assignments. A compliant implementation
should delegate configuration to a provider or settings object.
"""

import ast
import os
from pathlib import Path

def test_transformers_engine_no_env_mutation():
    """
    Asserts that the load() method in TransformersEngine does not contain
    hard-coded assignments to os.environ.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"
    
    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_load_method = False
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    found_load_method = True
                    # Check body for assignments to os.environ
                    for stmt in ast.walk(item):
                        if isinstance(stmt, ast.Assign):
                            for target in stmt.targets:
                                if isinstance(target, ast.Subscript):
                                    # Check for os.environ[...] = ...
                                    if isinstance(target.value, ast.Attribute):
                                        attr = target.value
                                        if (getattr(attr.value, 'id', None) == 'os' and 
                                            attr.attr == 'environ'):
                                            raise AssertionError(
                                                f"Violation: Detected hardcoded os.environ mutation "
                                                f"in {engine_path.name} at line {stmt.lineno}"
                                            )
    
    if not found_load_method:
        raise RuntimeError("NOT_VERIFIABLE: TransformersEngine.load method not found")

    # If the code reaches here, no violations were found.
    assert True
