"""
probe-026: Verifies that GeminiHttpClient and GroqHttpClient support dependency injection.
The condition "the subject lacks an injection/substitution seam" is violated if the 
constructor forces internal instantiation of httpx.Client without allowing an external 
instance to be passed.

This test measures the control surface: it asserts that the client accepts an optional 
'client' argument in its constructor, allowing for a fully-controlled injected 
implementation instead of the default-managed one.
"""

import ast
import inspect
from pathlib import Path
import os
import pytest
from agents_service.agent_sql.client import GeminiHttpClient, GroqHttpClient

def test_http_clients_use_dependency_injection():
    """
    Verifies that GeminiHttpClient and GroqHttpClient constructors permit 
    injecting an httpx.Client instance.
    """
    targets = [GeminiHttpClient, GroqHttpClient]

    for target in targets:
        sig = inspect.signature(target.__init__)
        
        # Check if the class signature supports an explicit 'client' parameter.
        # Allowing 'client: httpx.Client | None = None' is the standard DI approach.
        has_client_param = 'client' in sig.parameters
        
        # If the parameter is missing, verify the source AST to confirm if it 
        # is hardcoded to instantiate httpx.Client (denounced condition).
        if not has_client_param:
            source_file = inspect.getsourcefile(target)
            tree = ast.parse(inspect.getsource(target))
            
            # Find the __init__ definition and check for 'httpx.Client(...)'
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef) and node.name == "__init__":
                    for sub in ast.walk(node):
                        if isinstance(sub, ast.Call):
                            # Check if calling httpx.Client inside the constructor
                            if isinstance(sub.func, ast.Attribute):
                                if getattr(sub.func.value, 'id', None) == 'httpx' and \
                                   sub.func.attr == 'Client':
                                    raise AssertionError(
                                        f"DI Violation: {target.__name__} instantiates "
                                        "httpx.Client internally and lacks an injection seam."
                                    )
        
        assert has_client_param, (
            f"Class {target.__name__} must accept an injected 'client' parameter "
            "to satisfy dependency injection requirements."
        )
