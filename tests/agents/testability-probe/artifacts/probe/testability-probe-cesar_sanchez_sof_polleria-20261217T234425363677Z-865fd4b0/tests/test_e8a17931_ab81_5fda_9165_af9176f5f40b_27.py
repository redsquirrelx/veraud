"""
probe-027: Enforce filesystem abstraction.
Verifies that the TransformersEngine.load() method does not directly depend on hard-coded 
pathlib operations by checking the source AST for lack of abstraction seams. 
A compliant implementation would inject a filesystem provider or use an interface 
to access files, whereas the current implementation performs direct Path instantiation 
and reads within the business logic method.
"""

import ast
import os
from pathlib import Path

def test_engine_filesystem_coupling():
    """
    Verifies that the load() method of TransformersEngine relies on direct 
    pathlib construction rather than an abstraction.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_file = repo_root / "src" / "ai-service" / "inference_server" / "engine.py"

    with open(engine_file, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    load_method = None
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "load":
            # Ensure it is inside the TransformersEngine class
            load_method = node
            break

    if not load_method:
        raise RuntimeError("NOT_VERIFIABLE: Could not locate load() method in engine.py")

    # The unwanted condition: presence of direct 'Path' constructor calls or 
    # attribute access to 'Path' within the 'load' method body.
    # Compliant code would use an injected provider.
    found_path_usage = False
    for node in ast.walk(load_method):
        # Look for "Path(" instantiation
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id == "Path":
                found_path_usage = True
        # Look for explicit read_text calls
        if isinstance(node, ast.Attribute) and node.attr == "read_text":
            found_path_usage = True

    # The oracle: If the condition (hard-coded Path) exists, this assertion triggers 
    # an AssertionError, marking the test as FAILED (as requested).
    # A compliant fix would remove direct 'Path' calls from the load() method.
    assert not found_path_usage, (
        "load() method contains hard-coded Path/filesystem access, "
        "preventing injection/substitution."
    )
