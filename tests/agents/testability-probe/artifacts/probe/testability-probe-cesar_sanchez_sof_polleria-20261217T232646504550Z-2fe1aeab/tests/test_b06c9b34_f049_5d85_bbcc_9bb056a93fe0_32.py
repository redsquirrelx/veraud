"""
probe-032: Verify environment isolation in TransformersEngine.

This test uses the abstract syntax tree (AST) to detect direct mutations of
os.environ within the TransformersEngine.load method. Compliant implementations
should inject configuration or use local settings instead of modifying the
global environment state.
"""

import ast
import os
from pathlib import Path

REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
ENGINE_PATH = REPO_ROOT / "src" / "inference_server" / "engine.py"

def test_transformers_engine_no_global_env_mutation():
    """
    Assert that the load() method of TransformersEngine does not contain 
    direct assignments to os.environ, which causes non-deterministic global side effects.
    """
    if not ENGINE_PATH.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File {ENGINE_PATH} not found")

    with open(ENGINE_PATH, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_load_method = False
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    found_load_method = True
                    # Check for assignments to os.environ keys
                    for sub_node in ast.walk(item):
                        if isinstance(sub_node, ast.Assign):
                            for target in sub_node.targets:
                                if isinstance(target, ast.Subscript):
                                    if isinstance(target.value, ast.Attribute):
                                        attr = target.value
                                        if (isinstance(attr.value, ast.Name) and attr.value.id == "os" 
                                            and attr.attr == "environ"):
                                            # Found direct mutation of os.environ
                                            raise AssertionError(
                                                "TransformersEngine.load() mutates global os.environ, "
                                                "which violates test isolation requirements."
                                            )
    
    if not found_load_method:
        raise RuntimeError("NOT_VERIFIABLE: Could not locate TransformersEngine.load method in source.")
