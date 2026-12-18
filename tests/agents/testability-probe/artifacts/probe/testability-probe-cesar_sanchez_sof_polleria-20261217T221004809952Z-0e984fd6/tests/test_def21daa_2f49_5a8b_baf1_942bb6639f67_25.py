"""
probe-025: Verifies that GeminiHttpClient is coupled to an internally created httpx.Client
instead of allowing injection of an external client instance.

The test asserts that the constructor of GeminiHttpClient does not accept an
'http_client' argument, confirming that it hardcodes the dependency lifecycle.
A compliant implementation would allow injecting a pre-configured or mockable 
httpx.Client.
"""

import inspect
from agents_service.agent_sql.client import GeminiHttpClient


def test_gemini_client_is_injectable():
    """
    Verifies that the GeminiHttpClient constructor lacks an 'http_client' injection seam.
    
    The condition is satisfied (test passes) when the class forces internal coupling
    (i.e., 'http_client' is NOT in the signature). The test fails if a seam is present,
    as that would imply the dependency is already injectable.
    """
    sig = inspect.signature(GeminiHttpClient.__init__)
    
    # We define 'injectable' as the ability to pass an explicit httpx.Client instance.
    # The current finding states that it currently *only* allows 'transport'.
    # Therefore, asserting the absence of 'http_client' confirms the hardcoding.
    # If this assertion fails, the project has already implemented the fix.
    
    params = sig.parameters
    assert "http_client" not in params, (
        "GeminiHttpClient already supports 'http_client' injection. "
        "The hardcoded dependency condition is no longer present."
    )
