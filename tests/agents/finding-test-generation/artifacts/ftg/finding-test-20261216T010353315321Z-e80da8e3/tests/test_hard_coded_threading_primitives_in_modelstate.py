import os
import pathlib
import sys
import importlib.util
import threading
import pytest
from typing import Any

def test_hard_coded_threading_primitives_in_modelstate():
    """
    Verifies that the ModelState component allows injection of concurrency primitives.
    
    The documented constraint requires that ModelState no longer hard-codes 
    threading.Lock and threading.Thread, but instead accepts them as configuration 
    (e.g., via constructor arguments) to allow test-time controllability.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "inference_server" / "app.py"
    
    assert target_path.exists(), f"Target file {target_path} not found"
    
    spec = importlib.util.spec_from_file_location("inference_server.app", target_path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    
    ModelState = getattr(module, "ModelState")
    
    # Analyze the __init__ signature
    import inspect
    sig = inspect.signature(ModelState.__init__)
    
    # The requirement is to allow injection of a lock and a thread factory/executor.
    # We check if parameters exist that allow overriding the hard-coded primitives.
    params = sig.parameters
    
    # A compliant implementation should have at least parameters for lock injection 
    # (e.g., 'lock') and thread management (e.g., 'thread_factory' or 'executor').
    # We define compliance as having explicitly injectable configuration parameters 
    # beyond the legacy 'warmup' flag.
    injectable_params = [
        p for p in params 
        if p not in ("self", "warmup", "args", "kwargs")
    ]
    
    # We assert that the constructor signature provides an interface for external 
    # configuration of its internal concurrency primitives.
    assert len(injectable_params) > 0, (
        f"ModelState constructor {sig} is hard-coded and lacks injection points "
        "for threading primitives (lock/thread-factory). "
        "Expected parameters for dependency injection."
    )
