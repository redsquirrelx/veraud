"""
probe-031: Enforce abstraction of time.sleep in retry logic.
This test ensures that the `_post_with_retry` function in `agents_service.agent_sql.client`
does not call `time.sleep` directly. Instead, it must interact with an abstract 
interface (e.g., a clock or sleeper provider) to support testability and deterministic 
retry delays.
"""

import ast
import os
from pathlib import Path
import pytest

def test_no_direct_time_sleep_usage():
    """
    Analyzes the AST of client.py to verify that no direct calls to time.sleep
    are made within the _post_with_retry function.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    target_file = repo_root / "src/agents_service/agent_sql/client.py"

    assert target_file.exists(), f"Target file not found at {target_file}"

    with open(target_file, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_retry_function = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            found_retry_function = True
            
            # Look for calls to time.sleep
            for subnode in ast.walk(node):
                if isinstance(subnode, ast.Call):
                    # Check for time.sleep()
                    if (isinstance(subnode.func, ast.Attribute) and 
                        isinstance(subnode.func.value, ast.Name) and 
                        subnode.func.value.id == "time" and 
                        subnode.func.attr == "sleep"):
                        
                        pytest.fail(
                            "Found direct call to time.sleep() in _post_with_retry. "
                            "Please inject a clock/sleeper interface instead."
                        )
    
    assert found_retry_function, "_post_with_retry function not found in source."
