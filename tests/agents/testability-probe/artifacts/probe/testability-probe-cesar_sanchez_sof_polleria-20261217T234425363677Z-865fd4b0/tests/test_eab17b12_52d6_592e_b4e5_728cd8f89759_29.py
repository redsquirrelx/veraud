"""
probe-029: Verify that `_post_with_retry` avoids hard-coded `time.sleep` calls.

This test uses AST inspection to ensure `time.sleep` is not invoked directly within
the retry logic, which would prevent injection or mockery of the delay mechanism.
A compliant implementation should rely on an injectable sleeper or clock provider.
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql import client


def test_retry_logic_avoids_time_sleep():
    """
    Analyzes the AST of _post_with_retry to ensure no direct call to time.sleep exists.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/agents_service/agent_sql/client.py"

    with open(source_path, "r") as f:
        tree = ast.parse(f.read())

    found_retry_function = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            found_retry_function = True
            for child in ast.walk(node):
                # Look for calls: time.sleep(...)
                if isinstance(child, ast.Call):
                    func = child.func
                    if isinstance(func, ast.Attribute):
                        # Detect time.sleep()
                        if (
                            isinstance(func.value, ast.Name) and func.value.id == "time" and func.attr == "sleep"
                        ):
                            raise AssertionError(
                                f"Forbidden direct call to 'time.sleep' found in {_post_with_retry.__module__}."
                                " Retry logic must use an injectable clock/sleeper."
                            )
    
    if not found_retry_function:
        raise RuntimeError("Could not locate _post_with_retry in the source file.")
