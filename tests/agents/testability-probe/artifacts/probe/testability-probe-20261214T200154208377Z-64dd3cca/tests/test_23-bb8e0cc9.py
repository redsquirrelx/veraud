"""
probe-023: Verifies ModelState constructor injection seam.
This test asserts that the ModelState constructor accepts a custom locking
mechanism (e.g., via a keyword argument) to allow dependency injection
for testing concurrency control. It fails if the constructor hardcodes
threading.Lock() and refuses to accept external primitives.
"""

import threading
from unittest.mock import MagicMock
import pytest
from inference_server.app import ModelState


def test_model_state_constructor_injection_seam():
    """
    Verifies that ModelState allows injecting a lock.
    A compliant implementation should support passing a custom lock object.
    The current implementation (as analyzed) hardcodes threading.Lock() 
    in __init__ and does not accept parameters for it, which this test 
    correctly identifies as a lack of an injection seam.
    """
    mock_lock = MagicMock(spec=threading.Lock)
    
    # Attempt to inject the lock. If the subject is compliant, this succeeds.
    # If the subject is hardcoded, this will raise a TypeError.
    try:
        # We test for an optional keyword argument 'lock' or similar.
        # Given the instruction to be non-prescriptive on naming, we check
        # common patterns for DI.
        state = ModelState(warmup=False, lock=mock_lock)
    except TypeError:
        # The constructor does not accept the injected lock, confirming the 
        # lack of the desired injection seam.
        pytest.fail(
            "ModelState constructor does not accept an optional lock parameter "
            "(dependency injection seam missing)."
        )
    except Exception as e:
        pytest.fail(f"Unexpected error during injection test: {e}")

    # Verify that the injected lock is actually used
    assert state.generation_lock is mock_lock, "Injected lock was not stored or used."
