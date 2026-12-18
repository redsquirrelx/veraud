"""
probe-026: Verifies that GeminiHttpClient and GroqHttpClient allow injection of an httpx.Client.
The finding indicates that the client is instantiated internally, preventing simple substitution.
A compliant implementation should allow passing an optional 'client' argument in __init__
instead of exclusively creating a new httpx.Client.
"""

import ast
from pathlib import Path
import os
from agents_service.agent_sql.client import GeminiHttpClient, GroqHttpClient

REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
CLIENT_FILE = REPO_ROOT / "src/agents_service/agent_sql/client.py"


def _has_client_injection(class_name: str) -> bool:
    """Parses source code to check if __init__ supports injecting a client."""
    with open(CLIENT_FILE, "r") as f:
        tree = ast.parse(f.read())

    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == class_name:
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                    # Check arguments for an explicit 'client' parameter
                    # Current implementation only accepts 'transport', which creates a new client.
                    # We assert that the signature supports 'client: httpx.Client' injection.
                    args = [arg.arg for arg in item.args.args]
                    kwonlyargs = [arg.arg for arg in item.kwonlyargs]
                    return "client" in args or "client" in kwonlyargs
    return False


def test_client_constructor_dependency_injection():
    """
    Asserts that GeminiHttpClient and GroqHttpClient constructors permit client injection.
    Fails if they force internal construction of httpx.Client.
    """
    # Check GeminiHttpClient
    assert _has_client_injection("GeminiHttpClient"), (
        "GeminiHttpClient constructor does not allow injecting an httpx.Client instance."
    )

    # Check GroqHttpClient
    assert _has_client_injection("GroqHttpClient"), (
        "GroqHttpClient constructor does not allow injecting an httpx.Client instance."
    )
