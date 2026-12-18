"""
probe-030: Verify _post_with_retry abstraction.

The function `_post_with_retry` currently forces a dependency on `httpx.Client`
via type hinting in its signature, which prevents dependency injection of
alternative HTTP clients or test-double drivers. This test asserts that the
signature remains restricted to the concrete `httpx.Client` type, failing when
the unwanted strict coupling persists.
"""

import ast
import os
from pathlib import Path
from typing import Any

def test_http_client_interface_abstraction():
    """
    Verifies that _post_with_retry signature is hardcoded to httpx.Client.
    
    A compliant implementation should have moved to an abstract protocol or 
    a more generic base class (like httpx.Client or any type supporting .post),
    meaning this test should FAIL once the abstraction is correctly implemented.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src" / "agents_service" / "agent_sql" / "client.py"

    with open(source_path, "r") as f:
        tree = ast.parse(f.read())

    found_func = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            found_func = True
            # Check the first argument's type annotation
            arg = node.args.args[0]
            if arg.annotation:
                # Expecting 'httpx.Client' which is the current hardcoded state
                annotation_str = ""
                if isinstance(arg.annotation, ast.Attribute):
                    annotation_str = f"{arg.annotation.value.id}.{arg.annotation.attr}"
                elif isinstance(arg.annotation, ast.Name):
                    annotation_str = arg.annotation.id
                
                # Oracle: Fail if the interface is abstracted (not just httpx.Client)
                assert annotation_str == "httpx.Client", (
                    f"Signature of _post_with_retry is {annotation_str}, "
                    "expected httpx.Client (finding persists)."
                )
            break
    
    assert found_func, "Could not find _post_with_retry in client.py"
