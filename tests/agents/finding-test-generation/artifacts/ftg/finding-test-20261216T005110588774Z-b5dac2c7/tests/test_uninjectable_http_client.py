import os
import pathlib
import inspect
import httpx
import pytest
from agents_service.agent_sql.client import GeminiHttpClient, GroqHttpClient

def test_uninjectable_http_client():
    """
    Verifies that GeminiHttpClient and GroqHttpClient allow injecting an HTTP client instance
    or are designed to be easily testable. The current implementation instantiates
    a hardcoded httpx.Client inside the constructor, which is the observed violation.
    
    This test fails if the client cannot be replaced, confirming the uninjectable finding.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[3]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    # Ensure the target file exists
    assert target_path.exists(), f"Target file not found at {target_path}"

    def check_constructor_injection(client_class):
        # We look for a constructor that accepts a client or allows overriding self._client
        # If the class only accepts 'settings' and optional 'transport', and internally calls 
        # 'httpx.Client(...)', then we cannot inject a mock client easily.
        sig = inspect.signature(client_class.__init__)
        params = sig.parameters
        
        # The violation is that they only accept 'transport', but not the 'client' itself.
        # An injectable design would either allow passing 'client' or be factorable.
        has_client_arg = 'client' in params
        return has_client_arg

    # The oracle: The class must allow injecting the client to pass the "injectable" requirement.
    # Current code only takes 'settings' and 'transport'.
    gemini_injectable = check_constructor_injection(GeminiHttpClient)
    groq_injectable = check_constructor_injection(GroqHttpClient)

    # If the implementation is still at the stage where it forces internal construction
    # of httpx.Client (as seen in the provided source), this assertion will FAIL,
    # correctly identifying that the property does not hold.
    assert gemini_injectable and groq_injectable, (
        "GeminiHttpClient and GroqHttpClient do not currently support client injection. "
        "The constructor must allow passing an httpx.Client instance to facilitate testing."
    )
