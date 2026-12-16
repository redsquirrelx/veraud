import os
import pathlib
import sys
import threading
import importlib.util
from typing import Any

def test_hard_coded_threading_primitives_in_modelstate():
    """
    Verifies that ModelState does not hard-code threading primitives,
    allowing for injection as per the 'test-controllability' design principle.
    
    The implementation is compliant if ModelState accepts concurrency primitives
    (lock/thread factory) via its constructor, rather than instantiating them internally.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "inference_server" / "app.py"
    
    assert target_path.exists(), f"Target file {target_path} not found."
    
    # Load the module to inspect the class signature
    spec = importlib.util.spec_from_file_location("inference_server.app", target_path)
    module = importlib.util.module_from_spec(spec)
    sys.modules["inference_server.app"] = module
    spec.loader.exec_module(module)
    
    ModelState = module.ModelState
    
    # Analyze the constructor signature.
    # Current violating implementation: __init__(self, *, warmup: bool = False)
    # The requirement is that it accepts an optional lock and thread factory.
    
    import inspect
    sig = inspect.signature(ModelState.__init__)
    params = sig.parameters
    
    # Violation: The component constructs its own primitives inside __init__ and 
    # the lifespan manager, making them not configurable.
    # If the class is compliant, it should have arguments for these dependencies.
    
    compliant = (
        'lock' in params or 
        'thread_factory' in params or 
        'executor' in params
    )
    
    assert compliant, (
        "ModelState is non-compliant: It fails to provide injection points for "
        "concurrency primitives (lock/thread_factory) in its constructor. "
        f"Found parameters: {list(params.keys())}"
    )
