"""
probe-032: Verifies that TransformersEngine.load does not directly mutate os.environ.

The check inspects the AST of the load method in the engine source code.
Direct assignments to os.environ are prohibited as they cause global side effects
and prevent proper test isolation. A compliant implementation would use a 
configuration provider or pass environment settings as arguments, avoiding
global state modification.
"""

import ast
import os
from pathlib import Path

def test_transformers_engine_no_global_env_mutation():
    """
    Parses the engine.py file and identifies if os.environ is mutated 
    within the TransformersEngine.load() method.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src/ai_service/inference_server/engine.py"
    
    if not engine_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {engine_path}")

    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_load_method = False
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    found_load_method = True
                    # Check for direct os.environ assignments (e.g., os.environ[...] = ...)
                    for sub_node in ast.walk(item):
                        if isinstance(sub_node, ast.Assign):
                            for target in sub_node.targets:
                                if isinstance(target, ast.Subscript):
                                    value = target.value
                                    # Detect os.environ['KEY'] = ...
                                    if (isinstance(value, ast.Attribute) and 
                                        value.attr == 'environ'):
                                        raise AssertionError(
                                            f"Forbidden global mutation detected at line {sub_node.lineno}: "
                                            "os.environ is being assigned to directly."
                                        )

    if not found_load_method:
        raise RuntimeError("NOT_VERIFIABLE: TransformersEngine.load method not found.")
