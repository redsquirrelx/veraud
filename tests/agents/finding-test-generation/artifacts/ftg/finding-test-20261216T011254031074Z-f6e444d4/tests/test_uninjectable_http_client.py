import os
import pathlib
import inspect
import httpx
import pytest
from agents_service.agent_sql.client import GeminiHttpClient, GroqHttpClient

def test_uninjectable_http_client():
    """
    Verifies that GeminiHttpClient and GroqHttpClient allow injection of a full httpx.Client.
    
    The documented finding indicates that these clients hardcode the instantiation of 
    httpx.Client inside the constructor, preventing full mock substitution of the 
    network client. This test asserts that the constructor signature should ideally
    support receiving an already instantiated httpx.Client (dependency injection).
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_file = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_file.exists(), f"Target file {target_file} not found."

    # Analyze the constructor signatures to see if they accept a 'client' parameter
    # instead of forcing internal instantiation.
    for client_cls in [GeminiHttpClient, GroqHttpClient]:
        sig = inspect.signature(client_cls.__init__)
        params = sig.parameters
        
        # Current constraint: Constructor only accepts 'settings' and optionally 'transport'.
        # Target for fix: Should accept 'client: httpx.Client | None = None'.
        # We assert that the class MUST accept a client injection to pass the requirement.
        assert "client" in params, (
            f"{client_cls.__name__} does not allow injection of an httpx.Client instance. "
            "The constructor should accept a 'client' parameter to improve testability."
        )

        # Verify that if a client is provided, it is used instead of creating a new one.
        mock_client = httpx.Client()
        # This will fail to run if the constructor doesn't accept the 'client' argument,
        # verifying the interface requirement.
        instance = client_cls(settings=None, client=mock_client) # type: ignore
        assert instance._client is mock_client, "The injected client was not used by the component."
