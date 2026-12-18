"""
probe-029: Verify decoupling of time.sleep usage.

This module inspects the AST of _post_with_retry in the agents_service.agent_sql.client
module to ensure that the global `time.sleep` function is not called directly.
Hardcoding `time.sleep` prevents proper dependency injection of a clock/sleeper
interface, making retry logic difficult to test without actual wall-clock waits.

Compliant implementation: The code should use an injected sleeper or clock utility.
"""

import ast
import os
import pathlib
import pytest
from agents_service.agent_sql import client

def test_no_direct_time_sleep_usage():
    """
    Assert that the _post_with_retry function does not contain direct calls to
    time.sleep, ensuring that retry waits are potentially decoupled.
    """
    source_file = pathlib.Path(client.__file__)
    tree = ast.parse(source_file.read_text())

    found_sleep_usage = False
    
    # Locate the _post_with_retry function node
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            # Search for Call nodes to time.sleep within this function
            for subnode in ast.walk(node):
                if isinstance(subnode, ast.Call):
                    # Check for time.sleep(...)
                    if (
                        isinstance(subnode.func, ast.Attribute) and
                        isinstance(subnode.func.value, ast.Name) and
                        subnode.func.value.id == "time" and
                        subnode.func.attr == "sleep"
                    ):
                        found_sleep_usage = True
                        break
            break

    # If usage is found, the test fails (RED).
    # If not found, it passes.
    assert not found_sleep_usage, (
        f"Direct usage of time.sleep detected in {client.__file__}:_post_with_retry. "
        "Inject a sleeper interface instead."
    )
