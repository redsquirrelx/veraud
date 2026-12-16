import os
import pathlib
import inspect
import httpx
import pytest
from agents_service.agent_sql.client import GeminiHttpClient, GroqHttpClient

def test_uninjectable_http_client():
    """
    Verifies that GeminiHttpClient and GroqHttpClient allow injecting an HTTP client instance
    or its behavior. The current implementation instantiates httpx.Client inside the 
    constructor, preventing dependency injection of a mock client for unit testing.
    
    The test fails if the client cannot be controlled via constructor parameters (injection).
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file missing at {target_path}"

    # Verify if __init__ only accepts settings and an optional transport (which is 
    # insufficient to swap the actual httpx.Client logic as it's built inside __init__).
    # To be fully testable, the class should accept an optional `client` parameter 
    # (a Protocol or instance of httpx.Client) to be used instead of creating one.
    
    for cls in [GeminiHttpClient, GroqHttpClient]:
        sig = inspect.signature(cls.__init__)
        params = sig.parameters
        
        # The design constraint is that we cannot swap the client instance itself.
        # If 'client' is not in the signature, we can't inject a mock client.
        has_client_injection = "client" in params
        
        assert has_client_injection, (
            f"Class {cls.__name__} violates the 'Uninjectable HTTP client' rule. "
            "The constructor must accept an optional `client` argument (httpx.Client) "
            "to allow for mocking and better testability."
        )
