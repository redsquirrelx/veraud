"""
probe-026: Verify that GeminiHttpClient does not hardcode its dependency on httpx.Client 
but instead relies on a constructable or injectable interface.

The current implementation in GeminiHttpClient.__init__ invokes `httpx.Client(...)` 
directly inside the body, which binds the class to a concrete, hardcoded 
instantiation. A compliant implementation should allow the injection of an 
`httpx.Client` instance or a factory, permitting full control for testing.

The assertion below checks that `_client` is not automatically initialized 
as a fixed `httpx.Client` without providing a way to override the client instance 
itself (beyond just the transport).
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql.client import GeminiHttpClient

def test_gemini_http_client_constructor_hardcodes_dependency():
    """
    Asserts that GeminiHttpClient.__init__ performs hardcoded instantiation
    of httpx.Client, which we treat as a violation of dependency injection.
    
    This test scans the AST of the constructor to confirm that it calls 
    `httpx.Client(...)` directly, proving the lack of an injected client.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src" / "agents_service" / "agent_sql" / "client.py"
    
    with open(source_path, "r") as f:
        tree = ast.parse(f.read())

    found_hardcoded_client = False
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "GeminiHttpClient":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                    # Check for direct httpx.Client() call in the constructor
                    for sub in ast.walk(item):
                        if (isinstance(sub, ast.Call) and 
                            isinstance(sub.func, ast.Attribute) and 
                            sub.func.attr == "Client" and 
                            getattr(sub.func.value, "id", None) == "httpx"):
                            found_hardcoded_client = True

    # The oracle: If the condition (hardcoded dependency) persists, the test FAILS.
    # An assertion error indicates the presence of the anti-pattern.
    assert not found_hardcoded_client, (
        "GeminiHttpClient is hardcoded to instantiate httpx.Client; "
        "it should accept an injected client or factory."
    )
