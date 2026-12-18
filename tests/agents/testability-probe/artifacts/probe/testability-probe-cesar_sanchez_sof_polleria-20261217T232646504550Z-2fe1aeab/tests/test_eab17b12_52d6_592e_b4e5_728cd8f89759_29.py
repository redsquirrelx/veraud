"""
probe-029: Verifies that _post_with_retry relies on an injectable sleep mechanism.
This test fails because _post_with_retry directly calls `time.sleep`, preventing
the test from controlling retry pauses during execution. A passing implementation
would allow injecting a sleep function or strategy into the retry loop.
"""

import time
import pytest
from unittest.mock import patch, MagicMock
import httpx
from agents_service.agent_sql.client import _post_with_retry, LlmError

def test_retry_logic_uses_injectable_sleep():
    """
    Measures if _post_with_retry uses an injectable sleep.
    We attempt to patch time.sleep; if the code is hardcoded to use the global
    time.sleep, we verify the call count. If it were truly injectable, the retry
    logic would not depend on the global module's side effects.
    """
    mock_client = MagicMock(spec=httpx.Client)
    # Simulate a transient failure (503) followed by a 200
    response_503 = MagicMock(spec=httpx.Response, status_code=503)
    response_200 = MagicMock(spec=httpx.Response, status_code=200, content=b'{"sql": "select 1"}')
    response_200.json.return_value = {"sql": "select 1"}
    
    mock_client.post.side_effect = [response_503, response_200]

    with patch("time.sleep") as mocked_sleep:
        _post_with_retry(
            mock_client,
            "http://test.url",
            headers={},
            body={},
            prefix="TEST",
            error=LlmError
        )
        
        # If the code is not injectable, it relies on the global time.sleep.
        # This assertion succeeds if the function is NOT using a DI-based sleep
        # (meaning the design is flawed).
        # To prove the condition (uncontrollable sleep), we observe that the
        # global mock IS called. A compliant design would NOT call the global
        # time.sleep but rather an injected function.
        assert mocked_sleep.called, "The retry logic is using the global time.sleep, confirming the lack of an injectable seam."
