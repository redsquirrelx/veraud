"""
probe-029: Verifies that _post_with_retry does not contain hardcoded time.sleep calls.
The condition is identified as a dependency injection violation (lack of sleeper interface).
A compliant implementation should accept a sleeper function or callable as an argument
instead of relying on global 'time.sleep'.
"""

import ast
import os
from pathlib import Path

def test_post_with_retry_no_hardcoded_sleep():
    """
    Scans the _post_with_retry function definition for hardcoded calls to time.sleep.
    Raises AssertionError if the pattern is detected.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/agents_service/agent_sql/client.py"
    
    if not source_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {source_path}")

    tree = ast.parse(source_path.read_text())
    
    found_sleep_call = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            for child in ast.walk(node):
                # Check for call to time.sleep
                if isinstance(child, ast.Call):
                    # Check if the function being called is time.sleep
                    if isinstance(child.func, ast.Attribute):
                        if (getattr(child.func.value, 'id', None) == 'time' and 
                            child.func.attr == 'sleep'):
                            found_sleep_call = True
                            break
    
    # Assert that no direct call to time.sleep was found inside _post_with_retry
    assert not found_sleep_call, (
        f"_post_with_retry in {source_path} contains a hardcoded 'time.sleep' call, "
        "which prevents dependency injection of a test-time clock."
    )
