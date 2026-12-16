import os
import pathlib
import sys
import importlib.util
import threading
import pytest

def test_hard_coded_threading_primitives_in_modelstate():
    """
    Verifies that ModelState allows injection of threading primitives.
    
    The current implementation hard-codes `threading.Lock()` in __init__ and 
    creates `threading.Thread` internally in the lifespan manager. 
    A compliant implementation should accept these as optional constructor arguments 
    (Dependency Injection), allowing tests to pass in mock objects or synchronous wrappers.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "inference_server" / "app.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    # Dynamically load the module
    spec = importlib.util.spec_from_file_location("inference_server.app", target_path)
    app_module = importlib.util.module_from_spec(spec)
    sys.modules["inference_server.app"] = app_module
    spec.loader.exec_module(app_module)
    
    ModelState = app_module.ModelState
    
    # Verify signature: The constructor should accept optional injection parameters
    # like `lock` or `thread_factory` instead of strictly having only `warmup`.
    import inspect
    sig = inspect.signature(ModelState.__init__)
    params = sig.parameters
    
    # Check if we have injection points for concurrency
    # A compliant version should expose at least a lock and potentially a factory
    has_lock_injection = "lock" in params
    has_thread_factory_injection = "thread_factory" in params or "executor" in params
    
    # The requirement is that the component SHOULD allow these to be varied.
    # Current implementation only has 'self' and 'warmup'.
    assert has_lock_injection or has_thread_factory_injection, (
        f"ModelState lacks injection points for threading primitives. "
        f"Constructor arguments found: {list(params.keys())}. "
        "Expected at least 'lock' or 'thread_factory' to be injectable."
    )
