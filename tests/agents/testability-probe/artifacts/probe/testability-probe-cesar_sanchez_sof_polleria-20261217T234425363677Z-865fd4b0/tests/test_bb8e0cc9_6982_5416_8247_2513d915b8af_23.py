"""
probe-023: Verify ModelState concurrency primitive injection.
This module checks if ModelState allows injection of a synchronization primitive.
A compliant implementation should support passing a lock/sync object to the 
constructor instead of hardcoding threading.Lock() inside the init.
"""

import inspect
import threading
from inference_server.app import ModelState


def test_model_state_supports_lock_injection():
    """
    Checks that the ModelState constructor signature allows for an optional
    lock parameter to facilitate Dependency Injection.
    """
    signature = inspect.signature(ModelState.__init__)
    parameters = signature.parameters

    # Check if 'generation_lock' or a generic 'lock' parameter is available
    # to avoid hardcoding the lock instantiation.
    injected_params = [
        name for name in parameters 
        if "lock" in name.lower() or "sync" in name.lower()
    ]

    # If this fails, the subject is violating the requirement by forcing
    # the creation of an internal, un-injectable threading.Lock()
    assert len(injected_params) > 0, (
        f"ModelState.__init__ signature {parameters} does not expose a lock/sync "
        "injection point. Expected at least one parameter for concurrency primitives."
    )

    # Verify that the instance uses the injected lock if provided, or at least
    # does not blindly ignore passed arguments.
    mock_lock = threading.Lock()
    try:
        # We attempt to pass the lock; the implementation must support it
        # or at least not raise TypeError if the signature includes it.
        instance = ModelState(warmup=False, **{injected_params[0]: mock_lock})
        
        # Verify the attribute reflects the injected object
        assert getattr(instance, "generation_lock", None) is mock_lock, (
            "ModelState did not store the injected lock instance in 'generation_lock'."
        )
    except TypeError as e:
        raise AssertionError(f"ModelState constructor rejected injected lock: {e}")
