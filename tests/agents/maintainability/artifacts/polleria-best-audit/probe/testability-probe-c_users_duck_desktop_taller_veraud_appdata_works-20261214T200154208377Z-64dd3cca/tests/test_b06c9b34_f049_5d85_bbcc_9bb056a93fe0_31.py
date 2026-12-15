"""
probe-031: Verify dependency injection of filesystem access in TransformersEngine.

This test checks for hard-coded Path object usage within the TransformersEngine.load()
method, which indicates a lack of a filesystem abstraction/gateway. A compliant 
implementation would abstract path-based operations, allowing for mock filesystems.
"""

import ast
import os
from pathlib import Path
from ai_service.inference_server.engine import TransformersEngine

def test_the_transformersengine_interacts_with_path_objec_31():
    """
    Analyzes the source code of TransformersEngine.load to ensure it does not 
    directly instantiate 'Path' for I/O operations, which would indicate 
    hard-coded filesystem dependencies.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_file = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"
    
    with open(engine_file, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Find the TransformersEngine class
    engine_class = next(node for node in tree.body if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine")
    # Find the load method
    load_method = next(node for node in engine_class.body if isinstance(node, ast.FunctionDef) and node.name == "load")

    # The violation is characterized by direct usage of Path(...)
    # and subsequent member access like .read_text() within the load logic.
    has_direct_path_instantiation = False
    for node in ast.walk(load_method):
        # Detect 'Path(...)' calls
        if isinstance(node, ast.Call) and getattr(node.func, "id", None) == "Path":
            has_direct_path_instantiation = True
        
        # Detect direct 'read_text' access on potential Path objects
        if isinstance(node, ast.Attribute) and node.attr == "read_text":
            has_direct_path_instantiation = True

    # If the condition persists (direct Path usage), the test must fail.
    # A compliant implementation would use a gateway object injected in __init__.
    assert not has_direct_path_instantiation, (
        "TransformersEngine.load() performs direct filesystem access via Path objects, "
        "violating the requirement for a filesystem gateway abstraction."
    )
