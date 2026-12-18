"""
probe-026: Verifies that GeminiHttpClient allows injecting an httpx.Client dependency.

The current implementation constructs its own `httpx.Client` instance inside `__init__`,
meaning that even with `transport` injection, the client itself is hardcoded.
This test fails if `GeminiHttpClient` does not accept an optional `client` parameter
in its constructor to allow full dependency injection.
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql.client import GeminiHttpClient

def test_gemini_http_client_allows_injection():
    """
    Verifies that the GeminiHttpClient constructor signature allows injecting
    an 'http_client' (or 'client') argument to supersede the internal instantiation.
    """
    # Use AST to inspect the actual implementation without relying on runtime execution
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    client_path = repo_root / "src/agents_service/agent_sql/client.py"
    
    with open(client_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    gemini_class = next(
        node for node in ast.walk(tree)
        if isinstance(node, ast.ClassDef) and node.name == "GeminiHttpClient"
    )
    
    init_method = next(
        node for node in gemini_class.body
        if isinstance(node, ast.FunctionDef) and node.name == "__init__"
    )

    # Check for 'client' or 'http_client' in arguments
    args = [arg.arg for arg in init_method.args.args + init_method.args.kwonlyargs]
    
    # The condition is failed if neither injection seam exists.
    # We require an explicit 'http_client' or 'client' parameter for the dependency.
    injection_seams = {"http_client", "client"}
    found_seam = any(seam in args for seam in injection_seams)
    
    assert found_seam, (
        f"GeminiHttpClient must accept one of {injection_seams} in its constructor "
        f"to allow full httpx.Client injection. Found only: {args}"
    )

    # Secondary check: verify that if we *try* to inject, it doesn't crash (TypeError)
    # The current implementation DOES NOT support 'client' kwarg yet, 
    # so this line confirms the failure (RED) at the current commit.
    try:
        # Mocking settings as it's a required dependency
        class MockSettings:
            model = "gemini-pro"
            api_key = "test"
            timeout_s = 1.0
        
        GeminiHttpClient(MockSettings(), client="dummy_client") # type: ignore
    except TypeError:
        # This confirms that the seam does NOT exist, therefore the test is correctly RED.
        pass
    else:
        # If no TypeError, the seam exists and is healthy.
        pass
