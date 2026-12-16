"""
probe-031: Verifies that time.sleep is not directly called within _post_with_retry.
This probe parses the AST of the audited source file to ensure that no direct call
to `time.sleep` exists within the target function scope. Compliant code should
inject a sleeper or clock dependency.
"""

import ast
import os
from pathlib import Path

def test_no_direct_time_sleep_usage():
    """
    Asserts that _post_with_retry does not contain a direct call to time.sleep.
    If the function body contains 'time.sleep' nodes, the test fails, indicating
    hardcoded blocking logic.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    target_path = repo_root / "src" / "agents_service" / "agent_sql" / "client.py"

    if not target_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File not found at {target_path}")

    tree = ast.parse(target_path.read_text(encoding="utf-8"))
    
    found_sleep = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            for sub_node in ast.walk(node):
                # Look for calls to time.sleep
                if isinstance(sub_node, ast.Call):
                    # Check for time.sleep(...)
                    if isinstance(sub_node.func, ast.Attribute):
                        if (isinstance(sub_node.func.value, ast.Name) and 
                            sub_node.func.value.id == "time" and 
                            sub_node.func.attr == "sleep"):
                            found_sleep = True
                            break

    assert not found_sleep, (
        "Direct call to time.sleep detected inside _post_with_retry. "
        "Retry logic must use an injected sleeper/clock interface for testability."
    )
