"""
probe-021: Verifies that ModelState lacks injection points for concurrency primitives.

The ModelState class initializes `threading.Lock` and manages `threading.Thread`
directly within its constructor and lifespan manager, lacking parameters to
inject custom synchronization or threading behavior. This test asserts that
the constructor signature and body do not provide the necessary seam for 
injectability, thus failing (raising AssertionError) because the dependency
is hard-coded.
"""

import ast
import os
from pathlib import Path
from typing import List

def test_model_state_thread_primitives_are_injectable():
    """
    Checks if ModelState constructor allows injection of threading primitives.
    Passes if the constructor signature allows injecting locks or thread 
    factories, fails if they are hard-coded.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    app_file = repo_root / "ai-service" / "inference_server" / "app.py"
    
    with open(app_file, "r") as f:
        tree = ast.parse(f.read())

    model_state_init = None
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "ModelState":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                    model_state_init = item
                    break
    
    if not model_state_init:
        raise RuntimeError("NOT_VERIFIABLE: ModelState.__init__ not found")

    # Inspect arguments for injection hooks (beyond just warmup)
    arg_names = [arg.arg for arg in model_state_init.args.kwonlyargs]
    
    # Check for presence of injection primitives in the body
    is_hardcoded = False
    for node in ast.walk(model_state_init):
        if isinstance(node, ast.Attribute) and node.attr == "generation_lock":
            # If set via direct call (e.g., threading.Lock()), it's hard-coded
            if isinstance(node.ctx, ast.Store):
                is_hardcoded = True
    
    # If the class lacks parameters for overriding behavior, it is not injectable.
    # We define "injectable" as having at least one parameter for the lock or factory.
    injectable_params = {"lock", "thread_factory", "executor"}
    has_seam = any(param in arg_names for param in injectable_params)
    
    # Assertion: If no seam exists, raise AssertionError to signal the violation
    assert has_seam, (
        f"ModelState lacks injection points for threading primitives. "
        f"Current kwargs: {arg_names}. Found hard-coded lock: {is_hardcoded}"
    )
