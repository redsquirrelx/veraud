"""
probe-023: Verification of ModelState concurrency injection seam.

This test inspects the ModelState.__init__ method to ensure that it does not 
hard-code the creation of synchronization primitives (threading.Lock). 
A compliant implementation would allow injecting a lock or a factory as a 
parameter to the constructor, facilitating test-time controllability.
"""

import ast
import os
from pathlib import Path
from typing import cast

def test_model_state_concurrency_injection_seam():
    """
    Verifies that ModelState.__init__ accepts configuration for concurrency 
    primitives instead of hard-coding 'threading.Lock()'.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/inference_server/app.py"
    
    if not source_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {source_path}")

    with open(source_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    model_state_init = None
    for node in tree.body:
        if isinstance(node, ast.ClassDef) and node.name == "ModelState":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                    model_state_init = item
                    break
    
    if not model_state_init:
        raise RuntimeError("NOT_VERIFIABLE: ModelState.__init__ not found in source.")

    # Check for hardcoded threading.Lock() in the constructor body.
    # An injection-compliant class would likely use a parameter, 
    # not a direct call to threading.Lock().
    for node in ast.walk(model_state_init):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Attribute) and target.attr == "generation_lock":
                    # Check if the right-hand side is exactly threading.Lock()
                    if isinstance(node.value, ast.Call):
                        func = node.value.func
                        # Look for threading.Lock()
                        if (isinstance(func, ast.Attribute) and 
                            isinstance(func.value, ast.Name) and 
                            func.value.id == "threading" and 
                            func.attr == "Lock"):
                            raise AssertionError(
                                "Found hard-coded threading.Lock() in ModelState.__init__. "
                                "Constructor must allow injection of synchronization primitives."
                            )

    # If no hard-coding is found, the component satisfies the basic check.
    assert True
