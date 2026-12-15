"""
probe-029: Verify that TransformersEngine avoids hardcoded global environment mutation.

This test uses the AST to inspect the 'load' method of 'TransformersEngine'.
The presence of 'os.environ' assignments for 'HF_HUB_OFFLINE' or 'TRANSFORMERS_OFFLINE'
inside the 'load' method indicates a design flaw where the component forces
global process state, violating the requirement for configurable dependency injection.
"""

import ast
import os
from pathlib import Path

def test_engine_avoids_global_environment_mutation():
    """
    Asserts that the load method does not contain direct assignments to os.environ.
    A compliant implementation should accept these settings via the constructor
    or a configuration object, rather than forcing them on the process environment.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"
    
    if not engine_path.exists():
        # Fallback for different project structures or non-standard paths
        engine_path = repo_root / "src" / "inference_server" / "engine.py"

    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_violation = False
    
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    for subnode in ast.walk(item):
                        # Detect: os.environ[...] = ...
                        if isinstance(subnode, ast.Assign):
                            for target in subnode.targets:
                                if isinstance(target, ast.Subscript):
                                    if isinstance(target.value, ast.Attribute):
                                        if target.value.attr == "environ":
                                            found_violation = True

    assert not found_violation, (
        "TransformersEngine.load() contains hardcoded global os.environ assignments. "
        "Environment settings must be configurable via the constructor or injected settings."
    )
