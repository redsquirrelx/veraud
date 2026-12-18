"""
probe-023: Verify ModelState concurrency lock injectability.

The test asserts that the ModelState constructor accepts an optional `lock` argument
allowing the injection of a mock or custom synchronization primitive, rather than
exclusively instantiating `threading.Lock()`.
"""

import inspect
import threading
from unittest.mock import MagicMock
from inference_server.app import ModelState


def test_model_state_lock_injectability():
    """
    Checks if ModelState.__init__ accepts a 'lock' keyword argument.
    A compliant implementation allows passing a lock object to override the default
    threading.Lock instance.
    """
    sig = inspect.signature(ModelState.__init__)
    
    # Assert that 'lock' is in the signature
    assert 'lock' in sig.parameters, (
        "ModelState.__init__ must accept a 'lock' argument to support dependency injection."
    )
    
    # Verify that we can actually pass a mock lock to the constructor
    mock_lock = MagicMock(spec=threading.Lock)
    try:
        # We use a keyword-only attempt as per the existing API style
        state = ModelState(lock=mock_lock)
    except TypeError as e:
        pytest.fail(f"ModelState did not accept the 'lock' argument: {e}")
    
    # Assert that the instance is using the injected object
    assert state.generation_lock == mock_lock, (
        "ModelState did not use the injected lock object."
    )
