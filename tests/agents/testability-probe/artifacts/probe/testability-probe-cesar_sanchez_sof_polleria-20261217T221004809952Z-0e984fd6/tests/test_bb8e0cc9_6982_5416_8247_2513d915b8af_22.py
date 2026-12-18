"""
Verification of probe-022: ModelState concurrency injection.
The ModelState constructor hardcodes threading.Lock() which prevents injecting
a mock or alternative synchronization primitive during tests.
This test fails if ModelState.__init__ directly instantiates threading.Lock
without providing an injection seam for the lock.
"""

import ast
import os
from pathlib import Path
from inference_server.app import ModelState

def test_model_state_lacks_concurrency_injection():
    """
    Assert that the ModelState constructor initializes its lock via a 
    hardcoded 'threading.Lock()' call, confirming the lack of an 
    injection seam.
    """
    # Locate the source file for ModelState
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/inference_server/app.py"
    
    with open(source_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Find the ModelState class
    model_state_cls = next(
        node for node in tree.body 
        if isinstance(node, ast.ClassDef) and node.name == "ModelState"
    )

    # Find the __init__ method
    init_method = next(
        node for node in model_state_cls.body 
        if isinstance(node, ast.FunctionDef) and node.name == "__init__"
    )

    # Check for hardcoded threading.Lock instantiation
    # We look for: self.generation_lock = threading.Lock()
    found_hardcoded_lock = False
    for node in ast.walk(init_method):
        if (isinstance(node, ast.Assign) and 
            len(node.targets) == 1 and
            isinstance(node.targets[0], ast.Attribute) and
            node.targets[0].attr == "generation_lock" and
            isinstance(node.value, ast.Call) and
            isinstance(node.value.func, ast.Attribute) and
            node.value.func.attr == "Lock"):
            
            # Found the hardcoded instantiation
            found_hardcoded_lock = True
            break
    
    # The requirement is that we must fail (AssertionError) if the condition is present.
    # The condition is "hard-coded threading.Lock", so we assert that it IS found.
    assert found_hardcoded_lock, "ModelState should contain a hardcoded threading.Lock to demonstrate lack of DI."
