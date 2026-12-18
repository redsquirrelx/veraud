"""
probe-023: Verify injection seam for ModelState concurrency.
The ModelState component currently hard-codes threading.Lock in its constructor, 
preventing dependency injection of synchronization primitives. 
This test fails if the constructor does not provide an override mechanism 
for the generation_lock.
"""

import ast
import os
from pathlib import Path
from inference_server.app import ModelState

def test_model_state_has_injection_seams():
    """
    Assert that ModelState.__init__ accepts an optional 'lock' parameter 
    to allow injection of concurrency primitives during testing.
    """
    # 1. Dynamic inspection of the current class
    import inspect
    sig = inspect.signature(ModelState.__init__)
    
    # Check if a custom parameter exists to allow injection
    # We look for something that isn't just 'self' and 'warmup'
    has_injection_param = any(
        name not in ("self", "warmup") and name != "args" and name != "kwargs"
        for name in sig.parameters
    )

    if not has_injection_param:
        # Fallback to AST verification to be sure about hard-coded instantiation
        repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
        app_path = repo_root / "src/inference_server/app.py"
        
        with open(app_path, "r") as f:
            tree = ast.parse(f.read())
            
        found_hardcoded_lock = False
        for node in ast.walk(tree):
            if isinstance(node, ast.ClassDef) and node.name == "ModelState":
                for item in node.body:
                    if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                        for stmt in item.body:
                            if isinstance(stmt, ast.Assign):
                                for target in stmt.targets:
                                    if (isinstance(target, ast.Attribute) and 
                                        target.attr == "generation_lock" and
                                        isinstance(stmt.value, ast.Call) and
                                        getattr(stmt.value.func, "attr", None) == "Lock"):
                                        found_hardcoded_lock = True
        
        if found_hardcoded_lock:
            raise AssertionError(
                "ModelState.__init__ hard-codes threading.Lock() and does not "
                "expose an injection seam for the generation_lock."
            )

    assert has_injection_param, "ModelState must accept injection parameters for concurrency control."
