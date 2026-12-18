"""
probe-031: Verify _post_with_retry does not call global time.sleep.

This test inspects the source code of `_post_with_retry` using AST to ensure that the
global `time.sleep` function is not present in its body. A compliant implementation
should instead use an injected clock/sleeper dependency.
"""

import ast
import os
from pathlib import Path

def test_post_with_retry_no_global_sleep():
    """
    Verifies that _post_with_retry in client.py does not call time.sleep directly.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    file_path = repo_root / "src/agents_service/agent_sql/client.py"

    with open(file_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_func = None
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            found_func = node
            break

    if not found_func:
        raise RuntimeError("NOT_VERIFIABLE: _post_with_retry not found in source.")

    # Walk the function body looking for Call nodes where func is time.sleep
    for node in ast.walk(found_func):
        if isinstance(node, ast.Call):
            # Check for direct calls to time.sleep
            if isinstance(node.func, ast.Attribute):
                if (
                    isinstance(node.func.value, ast.Name) 
                    and node.func.value.id == "time" 
                    and node.func.attr == "sleep"
                ):
                    raise AssertionError(
                        f"Found direct call to time.sleep at line {node.lineno}. "
                        "The retry logic must use an injected clock interface."
                    )
            # Check for direct call to sleep (if imported via from time import sleep)
            elif isinstance(node.func, ast.Name) and node.func.id == "sleep":
                raise AssertionError(
                    f"Found direct call to sleep at line {node.lineno}. "
                    "The retry logic must use an injected clock interface."
                )
