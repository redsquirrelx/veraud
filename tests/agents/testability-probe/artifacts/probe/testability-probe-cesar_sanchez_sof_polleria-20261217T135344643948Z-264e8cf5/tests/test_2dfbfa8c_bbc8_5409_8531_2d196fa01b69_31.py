"""
probe-031: Verifies that _post_with_retry does not invoke time.sleep directly.

This test uses the 'ast' module to inspect the source code of the target
function. It asserts that no call to 'time.sleep' exists within the body
of '_post_with_retry'. Compliance requires the implementation to use an
injected clock/sleeper interface instead of the global 'time' module.
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql import client


def test_no_direct_time_sleep_usage():
    """
    Assert that the _post_with_retry function in client.py does not contain
    a direct call to time.sleep.
    """
    # Resolve file path from module
    file_path = Path(client.__file__)
    source = file_path.read_text()
    tree = ast.parse(source)

    target_func = None
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            target_func = node
            break

    assert target_func is not None, "Could not find _post_with_retry in source"

    # Walk function body and check for Call nodes to time.sleep
    for node in ast.walk(target_func):
        if isinstance(node, ast.Call):
            # Matches time.sleep(...)
            if isinstance(node.func, ast.Attribute):
                if (
                    isinstance(node.func.value, ast.Name)
                    and node.func.value.id == "time"
                    and node.func.attr == "sleep"
                ):
                    assert False, (
                        f"Direct usage of time.sleep detected in "
                        f"{client.__file__}:{node.lineno}. "
                        "Expected injected clock provider."
                    )
            # Matches sleep(...) if imported directly
            elif isinstance(node.func, ast.Name) and node.func.id == "sleep":
                assert False, (
                    f"Direct usage of sleep detected in "
                    f"{client.__file__}:{node.lineno}. "
                    "Expected injected clock provider."
                )
