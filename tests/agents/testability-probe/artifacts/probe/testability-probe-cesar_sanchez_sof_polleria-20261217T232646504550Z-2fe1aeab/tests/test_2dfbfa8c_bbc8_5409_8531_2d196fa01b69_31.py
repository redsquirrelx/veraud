"""
probe-031: Verify absence of direct `time.sleep` calls in _post_with_retry.

The `_post_with_retry` function in `agents_service.agent_sql.client` uses `time.sleep`
directly, preventing efficient testing of retry logic. This test asserts that the
function body does not contain the string "time.sleep", ensuring the implementation
has been decoupled from the global clock.
"""

import ast
import os
from pathlib import Path

def test_no_direct_time_sleep_usage():
    """
    Checks that _post_with_retry does not call time.sleep directly.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    client_path = repo_root / "src" / "agents_service" / "agent_sql" / "client.py"
    
    if not client_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File not found at {client_path}")

    with open(client_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Locate _post_with_retry function
    post_with_retry = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            post_with_retry = node
            break
            
    if not post_with_retry:
        raise RuntimeError("NOT_VERIFIABLE: _post_with_retry function not found in source")

    # Walk the AST to look for time.sleep calls
    for node in ast.walk(post_with_retry):
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                # Checking for time.sleep()
                if isinstance(node.func.value, ast.Name) and node.func.value.id == "time" and node.func.attr == "sleep":
                    raise AssertionError(
                        "_post_with_retry contains direct call to time.sleep. "
                        "Expected injection of a sleep/delay strategy."
                    )
