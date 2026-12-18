"""
probe-027: Detect hard-coded time.sleep in _post_with_retry.
This test scans the source code of `agents_service.agent_sql.client` using AST to ensure
that the `_post_with_retry` function does not call `time.sleep` directly, which prevents
controllable retry delays in tests.
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql import client

def test_retry_logic_avoids_direct_time_sleep():
    """
    Asserts that _post_with_retry does not contain hard-coded time.sleep calls.
    The test passes if no `Call` node to `time.sleep` is found within the
    function definition of `_post_with_retry` in the source file.
    """
    source_path = Path(client.__file__)
    
    with open(source_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    def find_post_with_retry(node):
        for item in node.body:
            if isinstance(item, ast.FunctionDef) and item.name == "_post_with_retry":
                return item
        return None

    func_def = find_post_with_retry(tree)
    if not func_def:
        raise RuntimeError("Could not locate _post_with_retry in client.py")

    # Walk the AST of the function to find any call to time.sleep
    for node in ast.walk(func_def):
        if isinstance(node, ast.Call):
            # Check for direct calls to time.sleep(...)
            if isinstance(node.func, ast.Attribute):
                if getattr(node.func.value, 'id', None) == 'time' and node.func.attr == 'sleep':
                    pytest.fail(
                        f"Found hard-coded time.sleep() at line {node.lineno}. "
                        "Retry logic must use an injectable sleeper or clock abstraction."
                    )
            # Check for direct calls if 'from time import sleep' was used (less likely but covered)
            elif isinstance(node.func, ast.Name) and node.func.id == 'sleep':
                pytest.fail(
                    f"Found hard-coded sleep() at line {node.lineno}. "
                    "Use a controlled dependency instead."
                )

    # If execution reaches here, no direct sleep calls were found.
    assert True
