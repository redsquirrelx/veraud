"""
probe-026: Verifies that GeminiHttpClient does not hardcode its dependency on httpx.Client,
allowing for dependency injection.

The current implementation (as of the audited commit) instantiates an `httpx.Client` 
inside the `__init__` method, which is a violation of the dependency injection principle
required for testability. This test uses AST analysis to verify that the constructor
contains an internal instantiation of `httpx.Client`.
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql.client import GeminiHttpClient
import inspect


def test_gemini_client_injection_seam():
    """
    Verifies that the GeminiHttpClient constructor does not instantiate httpx.Client
    internally, or alternatively provides a seam for injection.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    client_file = repo_root / "src/agents_service/agent_sql/client.py"

    with open(client_file, "r") as f:
        tree = ast.parse(f.read())

    # Find GeminiHttpClient class
    gemini_class = next(
        node for node in tree.body 
        if isinstance(node, ast.ClassDef) and node.name == "GeminiHttpClient"
    )
    
    # Find __init__ method
    init_method = next(
        node for node in gemini_class.body 
        if isinstance(node, ast.FunctionDef) and node.name == "__init__"
    )

    # Search for "httpx.Client" instantiation inside __init__
    found_hardcoded_client = False
    for node in ast.walk(init_method):
        if isinstance(node, ast.Call):
            # Check for direct call to httpx.Client()
            if isinstance(node.func, ast.Attribute):
                if getattr(node.func.value, 'id', '') == 'httpx' and node.func.attr == 'Client':
                    found_hardcoded_client = True
                    break

    # If the condition persists (hardcoded client exists), the test fails.
    # We expect the implementation to allow passing a pre-constructed client.
    assert not found_hardcoded_client, (
        "GeminiHttpClient instantiates its own httpx.Client internally, "
        "blocking dependency injection."
    )
