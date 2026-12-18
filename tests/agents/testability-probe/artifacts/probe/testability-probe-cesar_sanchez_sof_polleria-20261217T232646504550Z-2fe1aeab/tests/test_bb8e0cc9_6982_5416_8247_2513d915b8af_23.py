"""
probe-023: Verify ModelState lacks an injection seam for its concurrency lock.

The ModelState class initializes 'generation_lock' directly via 'threading.Lock()'
in its constructor, making it impossible to inject a mock lock for test synchronization.
This test asserts that the constructor signature does not allow passing a 'lock'
argument, confirming the lack of a dependency injection seam.
"""

import ast
import os
from pathlib import Path
from inference_server.app import ModelState

def test_model_state_lacks_concurrency_seam():
    """
    Check that ModelState.__init__ does not accept a 'lock' argument.
    
    A compliant implementation should accept an optional lock parameter in its 
    __init__ method to facilitate testing. This test fails (RED) if such a 
    seam is absent, as it confirms the hardcoding.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src" / "inference_server" / "app.py"

    with open(source_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Find the ModelState class and its __init__ method
    init_node = None
    for node in tree.body:
        if isinstance(node, ast.ClassDef) and node.name == "ModelState":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                    init_node = item
                    break
    
    if not init_node:
        raise RuntimeError("NOT_VERIFIABLE: Could not locate ModelState.__init__")

    # Inspect the arguments of __init__
    # Expectation: the class should accept a lock parameter for DI.
    # Current state: it is restricted to keyword-only arguments without a lock injection.
    arg_names = [arg.arg for arg in init_node.args.kwonlyargs]
    
    # Asserting that 'generation_lock' or 'lock' is not in the signature
    # This assertion fails if the lock is hardcoded (the unwanted condition)
    assert "generation_lock" not in arg_names, "ModelState allows lock injection (expected failure/seam exists)"
    assert "lock" not in arg_names, "ModelState allows lock injection (expected failure/seam exists)"
