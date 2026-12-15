import os
import pathlib
import inspect
import httpx
import pytest
from agents_service.agent_sql.client import GeminiHttpClient, GroqHttpClient

def test_uninjectable_http_client():
    """
    Verifies that GeminiHttpClient and GroqHttpClient allow injecting an HTTP client instance
    or are structured to avoid hardcoded instantiation, supporting testability.
    
    The current implementation hardcodes `self._client = httpx.Client(...)` in the constructor.
    This test asserts that the constructor allows passing a custom client, which is a 
    standard pattern to satisfy the 'Uninjectable HTTP client' finding.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file {target_path} does not exist"

    # Check that the constructors accept a 'client' argument, not just 'transport'.
    # The finding specifies: "The GeminiHttpClient constructs its own httpx.Client...
    # Allow the injection of an httpx.Client instance".
    for cls in [GeminiHttpClient, GroqHttpClient]:
        sig = inspect.signature(cls.__init__)
        params = sig.parameters
        
        # We assert that 'client' (the preferred injection point) is a parameter.
        # If the implementation only has 'transport' (which the finding explicitly critiques),
        # this assertion will fail.
        assert "client" in params, (
            f"Class {cls.__name__} does not allow injection of an httpx.Client instance "
            "via the constructor. It currently only accepts 'transport'."
        )
