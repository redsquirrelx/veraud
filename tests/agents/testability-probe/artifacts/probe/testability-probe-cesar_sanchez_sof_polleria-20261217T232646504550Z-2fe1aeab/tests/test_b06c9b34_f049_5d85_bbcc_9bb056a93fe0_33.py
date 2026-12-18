"""
probe-033: Verifies filesystem dependency decoupling in TransformersEngine.

The load() method currently hard-codes Path instantiation and direct disk access
(via .read_text()), violating test isolation. This test uses AST inspection to
ensure the hard-coded Path dependency is either removed or refactored.
"""

import ast
import os
from pathlib import Path

def test_transformers_engine_decoupled_filesystem_access():
    """
    Verifies that the TransformersEngine.load method does not rely on hard-coded
    Path objects or direct filesystem access, preventing effective unit testing.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"
    
    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Find the TransformersEngine class and its load method
    engine_class = next(
        node for node in ast.walk(tree) 
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine"
    )
    load_method = next(
        node for node in engine_class.body 
        if isinstance(node, ast.FunctionDef) and node.name == "load"
    )

    # We check for presence of Path(...) instantiation within the load method.
    # A compliant implementation should inject an interface or provider rather than
    # hard-coding the physical filesystem via Path.
    path_usages = [
        node for node in ast.walk(load_method)
        if isinstance(node, ast.Call) and (
            (isinstance(node.func, ast.Name) and node.func.id == "Path") or
            (isinstance(node.func, ast.Attribute) and node.func.attr == "Path")
        )
    ]

    # Assert that no direct Path instantiation is occurring within load()
    # If the logic is properly abstracted, it will use a provider/gateway, not Path.
    assert not path_usages, (
        f"Found hard-coded Path usage in TransformersEngine.load(): {path_usages}. "
        "Refactor to use a filesystem-gateway interface for testability."
    )
