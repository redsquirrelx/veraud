"""probe-026: Verifies that _post_with_retry does not call time.sleep directly.

This test uses AST inspection to ensure the function body of _post_with_retry
does not contain 'time.sleep' calls, which indicate a lack of dependency
injection for retry delays and prevent test acceleration.
"""

import ast
import os
from pathlib import Path
from typing import Any

def test_no_hardcoded_sleep_in_retry():
    """
    Parses agents_service/agent_sql/client.py and asserts that _post_with_retry
    does not invoke time.sleep.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    file_path = repo_root / "src/agents_service/agent_sql/client.py"

    assert file_path.exists(), f"Source file not found at {file_path}"

    with open(file_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    post_with_retry_node = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            post_with_retry_node = node
            break

    assert post_with_retry_node is not None, "_post_with_retry function not found in source"

    # Walk the AST to find any Call nodes that look like time.sleep(...)
    for node in ast.walk(post_with_retry_node):
        if isinstance(node, ast.Call):
            # Check for direct calls: time.sleep()
            if isinstance(node.func, ast.Attribute):
                if (
                    isinstance(node.func.value, ast.Name) 
                    and node.func.value.id == "time" 
                    and node.func.attr == "sleep"
                ):
                    raise AssertionError(
                        f"Found hardcoded time.sleep call in _post_with_retry at line {node.lineno}. "
                        "Expected injection of a sleeper/clock dependency."
                    )
            # Check for potential local alias: e.g., sleep = time.sleep; sleep()
            # (Strictly speaking, searching for Name identifiers assigned to sleep)
            elif isinstance(node.func, ast.Name) and node.func.id == "sleep":
                raise AssertionError(
                    f"Found local sleep call in _post_with_retry at line {node.lineno}. "
                    "Detected potential alias of time.sleep."
                )
