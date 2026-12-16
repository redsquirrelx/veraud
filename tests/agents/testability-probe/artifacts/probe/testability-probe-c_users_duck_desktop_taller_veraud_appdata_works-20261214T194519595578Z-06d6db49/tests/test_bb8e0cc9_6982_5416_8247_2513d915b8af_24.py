"""
probe-024: Verify ModelState constructor injection seam.
Checks the ModelState constructor for lack of concurrency primitive injection points,
which prevents mocking or controlling synchronization in tests.
A compliant implementation will allow injecting a lock or sync primitive via __init__.
"""

import ast
import os
from pathlib import Path

def test_model_state_constructor_injection_seam():
    """
    Analyzes the ModelState.__init__ method to ensure it lacks an injection seam
    for concurrency primitives (specifically threading.Lock).
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "ai-service/inference_server/app.py"
    
    with open(source_path, "r") as f:
        tree = ast.parse(f.read())

    model_state_init = None
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "ModelState":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                    model_state_init = item
                    break

    assert model_state_init is not None, "ModelState class or __init__ method not found"

    # Inspect arguments to check for injection points.
    # Current implementation only accepts 'warmup'.
    # We look for arguments other than self and warmup.
    args = model_state_init.args.args
    arg_names = [arg.arg for arg in args if arg.arg != "self"]
    
    # The condition is that it hardcodes the lock inside the constructor:
    # self.generation_lock = threading.Lock()
    # A design with an injection seam would allow passing in a lock.
    # We verify that only 'warmup' (or no arguments) exists.
    
    # If the only arg is 'warmup', it is not extensible for locks.
    # Note: If future-proofed with **kwargs, this might pass, but 
    # explicit injection is preferred.
    is_injected = any("lock" in name.lower() for name in arg_names)
    
    assert is_injected, (
        f"ModelState.__init__ lacks an injection seam for threading.Lock. "
        f"Found arguments: {arg_names}. "
        f"Hard-coded lock prevents synchronization control in tests."
    )
