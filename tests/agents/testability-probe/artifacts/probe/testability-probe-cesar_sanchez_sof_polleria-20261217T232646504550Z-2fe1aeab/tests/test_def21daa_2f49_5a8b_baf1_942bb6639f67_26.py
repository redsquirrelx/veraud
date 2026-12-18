"""
probe-026: Verifies constructor-based client dependency injection in LLM clients.
The test asserts that the constructor accepts a full client (or equivalent injection
seam) rather than hardcoding the construction of httpx.Client, which hampers testing.
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql.client import GeminiHttpClient, GroqHttpClient

def test_http_client_constructor_is_injectable():
    """
    Verifies that GeminiHttpClient and GroqHttpClient classes do not lock their
    internal _client dependency to a new httpx.Client() construction.
    
    Compliance requires allowing the injection of an httpx.Client or an 
    equivalent object that satisfies the interface, instead of the 
    current implementation where 'self._client = httpx.Client(...)' is 
    called inside __init__.
    """
    REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = REPO_ROOT / "src/agents_service/agent_sql/client.py"
    
    with open(source_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    def check_for_hardcoded_client(cls_name: str):
        for node in ast.walk(tree):
            if isinstance(node, ast.ClassDef) and node.name == cls_name:
                for item in node.body:
                    if isinstance(item, ast.FunctionDef) and item.name == "__init__":
                        # Look for 'self._client = httpx.Client(' in the constructor
                        for stmt in item.body:
                            if isinstance(stmt, ast.Assign):
                                for target in stmt.targets:
                                    if isinstance(target, ast.Attribute) and target.attr == "_client":
                                        # Assert that we are NOT just creating a new client unconditionally
                                        is_hardcoded = (
                                            isinstance(stmt.value, ast.Call) and
                                            isinstance(stmt.value.func, ast.Attribute) and
                                            getattr(stmt.value.func.value, "id", None) == "httpx" and
                                            stmt.value.func.attr == "Client"
                                        )
                                        assert not is_hardcoded, (
                                            f"Class {cls_name} hardcodes httpx.Client() in constructor. "
                                            "Expected injection of an existing client instance."
                                        )

    check_for_hardcoded_client("GeminiHttpClient")
    check_for_hardcoded_client("GroqHttpClient")
