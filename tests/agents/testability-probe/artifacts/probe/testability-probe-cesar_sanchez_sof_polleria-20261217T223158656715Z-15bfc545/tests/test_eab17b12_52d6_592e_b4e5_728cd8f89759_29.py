"""
probe-029: Verifies the absence of hardcoded time.sleep calls in _post_with_retry.
The oracle parses the source AST to ensure that no direct calls to time.sleep 
are present, enforcing the requirement for injectable clock/delay mechanisms.
"""

import ast
import os
from pathlib import Path

def test_retry_logic_no_hardcoded_sleep():
    """
    Asserts that _post_with_retry does not contain 'time.sleep' calls.
    Compliant code must use an injectable sleeper or abstraction to avoid
    hardcoded blocking in tests.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/agents_service/agent_sql/client.py"

    if not source_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File not found at {source_path}")

    tree = ast.parse(source_path.read_text())
    
    found_sleep = False
    for node in ast.walk(tree):
        # We are looking for calls to 'time.sleep'
        if isinstance(node, ast.Call):
            # Check for direct attribute call: time.sleep()
            if isinstance(node.func, ast.Attribute):
                if (isinstance(node.func.value, ast.Name) and 
                    node.func.value.id == "time" and 
                    node.func.attr == "sleep"):
                    found_sleep = True
            
            # Check for direct name call if 'from time import sleep' was used (less likely here)
            elif isinstance(node.func, ast.Name) and node.func.id == "sleep":
                found_sleep = True

    # The condition is: IF time.sleep is found, the assertion FAILS.
    # We want to PASS when the condition is ABSENT.
    assert not found_sleep, (
        f"Violation found: Hard-coded 'time.sleep' detected in {source_path}. "
        "Inject a sleeper or clock abstraction to improve testability."
    )
