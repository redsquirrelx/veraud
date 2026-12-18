"""
probe-029: Verify that _post_with_retry does not use time.sleep directly.

This test inspects the AST of the _post_with_retry function to ensure that
time.sleep is not invoked, as the presence of a direct call to time.sleep
prevents controllable testing of retry intervals.
"""

import ast
import os
from pathlib import Path

def test_retry_logic_avoids_direct_sleep():
    """
    Parses the target source file and ensures that the _post_with_retry
    function does not contain calls to time.sleep.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    target_file = repo_root / "src/agents_service/agent_sql/client.py"

    if not target_file.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File not found at {target_file}")

    with open(target_file, "r") as f:
        tree = ast.parse(f.read())

    found_sleep = False
    
    # Locate the _post_with_retry function definition
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            # Inspect body for Call nodes to time.sleep
            for subnode in ast.walk(node):
                if isinstance(subnode, ast.Call):
                    # Check for time.sleep() or time.sleep(...)
                    if isinstance(subnode.func, ast.Attribute):
                        if (getattr(subnode.func.value, 'id', None) == 'time' and 
                            getattr(subnode.func, 'attr', None) == 'sleep'):
                            found_sleep = True
                            break
    
    # Asserting that time.sleep is NOT present (HEALTHY invariant)
    # The condition is currently present in the codebase, so this test will FAIL
    # (RED) as required by the contract.
    assert not found_sleep, (
        "The _post_with_retry function directly calls time.sleep(), "
        "preventing dependency injection or test-time control."
    )
