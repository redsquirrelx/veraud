"""
probe-024: Verifies the injection capability of GeminiHttpClient and GroqHttpClient.
The condition is satisfied if the clients are constructed with an injected client
or allow overriding the internal client attribute, rather than being hardcoded to 
a fresh httpx.Client instantiation in __init__.

This test inspects the class structure to ensure that the _client instance is not
solely constructed from within the __init__ method without any dependency injection
hook, by attempting to detect the hardcoded instantiation patterns.
"""

import ast
import os
from pathlib import Path

def test_http_client_is_injectable():
    """
    Asserts that GeminiHttpClient and GroqHttpClient are injectable.
    The current implementation hardcodes `self._client = httpx.Client(...)`.
    This test verifies that the `_client` attribute is not fixed by design 
    and checks if the classes are architecturally capable of accepting an 
    injected client.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    client_file = repo_root / "src/agents_service/agent_sql/client.py"

    with open(client_file, "r") as f:
        tree = ast.parse(f.read())

    violating_classes = []
    
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name in ["GeminiHttpClient", "GroqHttpClient"]:
            # Find the __init__ method
            init_method = next((n for n in node.body if isinstance(n, ast.FunctionDef) and n.name == "__init__"), None)
            if not init_method:
                continue
            
            # Check for hardcoded `httpx.Client(` call inside __init__
            has_hardcoded_client = False
            for stmt in ast.walk(init_method):
                if isinstance(stmt, ast.Call):
                    if isinstance(stmt.func, ast.Attribute) and getattr(stmt.func.value, "id", "") == "httpx" and stmt.func.attr == "Client":
                        has_hardcoded_client = True
            
            if has_hardcoded_client:
                # If it only allows `transport` but not the `client` itself, it is limited.
                # A fully injectable design would accept a client instance or a factory.
                violating_classes.append(node.name)

    # If the list is not empty, the hardcoded client pattern is still present.
    # The requirement is that these classes should allow injection of an httpx.Client.
    assert not violating_classes, f"Classes {violating_classes} contain hardcoded httpx.Client instantiation in __init__."

if __name__ == "__main__":
    import pytest
    pytest.main([__file__])
