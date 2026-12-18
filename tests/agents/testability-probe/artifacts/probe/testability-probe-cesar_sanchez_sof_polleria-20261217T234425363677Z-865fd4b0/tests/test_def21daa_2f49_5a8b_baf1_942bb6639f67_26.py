"""
probe-026: Verifies that GeminiHttpClient provides an injection seam for the HTTP client.
The condition is satisfied if the constructor accepts an optional 'client' argument
allowing for dependency substitution, rather than strictly relying on internal
instantiation or transport-only injection.
"""

import inspect
from agents_service.agent_sql.client import GeminiHttpClient


def test_gemini_client_injection_seam():
    """
    Verifies that GeminiHttpClient's constructor allows injection of an httpx.Client.
    
    The current implementation forces internal creation of httpx.Client via __init__.
    This test asserts that the constructor signature includes an optional 'client' 
    argument. If it only accepts 'settings' and 'transport', it fails, indicating
    the unwanted condition persists.
    """
    signature = inspect.signature(GeminiHttpClient.__init__)
    parameters = signature.parameters

    # Check for the presence of a 'client' parameter in the constructor
    # Providing an injection point for the full httpx.Client is the goal.
    assert "client" in parameters, (
        f"GeminiHttpClient constructor does not support dependency injection of "
        f"httpx.Client. Found parameters: {list(parameters.keys())}. "
        "Expected an optional 'client' parameter."
    )

    # Verify that the 'client' parameter is optional (has a default value)
    client_param = parameters["client"]
    assert client_param.default is not inspect.Parameter.empty, (
        "The 'client' parameter must be optional to allow existing code to function "
        "without explicit modification."
    )
