"""
probe-027: Ensure httpx.Client is injectable in GeminiHttpClient.

This test verifies that the GeminiHttpClient constructor does not exclusively 
hardcode the creation of httpx.Client, which prevents replacing the client 
instance with a mock for testing purposes.

A compliant implementation should allow passing an existing client instance 
(e.g., via a 'client' parameter) instead of forcing instantiation inside 
the constructor.
"""

import ast
import os
from pathlib import Path
from unittest.mock import MagicMock
import pytest

# Attempt to import subject; if it fails, fallback to AST verification
try:
    from agents_service.agent_sql.client import GeminiHttpClient
except ImportError:
    GeminiHttpClient = None


def test_gemini_client_injection_seam():
    """
    Verifies that GeminiHttpClient is not hardcoded to create its own client 
    without allowing injection. If GeminiHttpClient takes an optional 'client' 
    argument, it passes; otherwise, it raises an AssertionError.
    """
    
    # Strategy 1: Dynamic check if possible
    if GeminiHttpClient is not None:
        # Check signature for a parameter that allows overriding the client
        import inspect
        sig = inspect.signature(GeminiHttpClient.__init__)
        params = list(sig.parameters.keys())
        
        # We assert that there is a way to inject a client beyond just a transport
        # (e.g., a 'client' parameter or similar).
        # Currently, the source shows only 'settings' and 'transport'.
        has_client_injection = "client" in params
        assert has_client_injection, (
            "GeminiHttpClient should accept an optional 'client' argument "
            "to allow full substitution in tests."
        )

    # Strategy 2: Static AST check on the source file
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/agents_service/agent_sql/client.py"
    
    with open(source_path, "r") as f:
        tree = ast.parse(f.read())

    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "GeminiHttpClient":
            for method in node.body:
                if isinstance(method, ast.FunctionDef) and method.name == "__init__":
                    # Check for explicit 'httpx.Client(...)' call in the constructor
                    for subnode in ast.walk(method):
                        if isinstance(subnode, ast.Call) and isinstance(subnode.func, ast.Attribute):
                            if getattr(subnode.func.value, 'id', None) == 'httpx' and subnode.func.attr == 'Client':
                                # If we found it, and it's not guarded by an injected client parameter,
                                # we have identified the limitation.
                                has_param = any(p.arg == "client" for p in method.args.args)
                                assert has_param, "Hardcoded httpx.Client instantiation found without 'client' injection seam."
