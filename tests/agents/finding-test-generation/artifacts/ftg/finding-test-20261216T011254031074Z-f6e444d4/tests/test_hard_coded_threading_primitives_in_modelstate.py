import os
import pathlib
import sys
import importlib.util
import threading
import pytest

def test_hard_coded_threading_primitives_in_modelstate():
    """
    Verifies that ModelState does not hard-code its threading primitives,
    allowing for dependency injection as per the controllability requirement.
    
    The test inspects the ModelState constructor to ensure it does not instantiate
    'threading.Lock' or 'threading.Thread' directly, which is indicated by the
    absence of these hard-coded instantiations in the class definition.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "inference_server" / "app.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    spec = importlib.util.spec_from_file_location("app_module", target_path)
    module = importlib.util.module_from_spec(spec)
    sys.modules["app_module"] = module
    spec.loader.exec_module(module)
    
    ModelState = getattr(module, "ModelState")
    
    # Check if the class relies on hard-coded primitives by instantiating it
    # and verifying that the internal state objects are not the default standard library ones,
    # OR if the design forces the usage of standard library ones via instantiation inside __init__.
    # To detect the hard-coding, we can check the attributes after initialization.
    
    instance = ModelState()
    
    # If the finding is present, self.generation_lock is a hard-coded threading.Lock
    # We assert that it should be possible to override/inject these.
    # The requirement is that they should NOT be private and non-configurable.
    # A compliant implementation should allow them to be passed in the constructor.
    
    has_lock_injection = "__init__" in ModelState.__dict__ and "lock" in ModelState.__init__.__code__.co_varnames
    
    assert has_lock_injection, (
        "ModelState fails the controllability check: "
        "The constructor does not accept a 'lock' argument for dependency injection. "
        "Current implementation hard-codes threading.Lock internally."
    )
