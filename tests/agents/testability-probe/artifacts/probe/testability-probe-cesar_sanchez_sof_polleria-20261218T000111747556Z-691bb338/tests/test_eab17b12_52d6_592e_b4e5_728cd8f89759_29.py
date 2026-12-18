"""
Verification of probe-eab17b12: Ensures retry logic does not use hard-coded time.sleep().

The finding reports that _post_with_retry calls time.sleep() directly, which prevents 
controllable testing. This test verifies that the source code does not contain 
hard-coded 'time.sleep' calls, indicating that a refactor to an injectable sleeper 
is required for compliance.
"""

import ast
import os
from pathlib import Path

def test_retry_logic_no_hardcoded_sleep():
    """
    Checks that the _post_with_retry function in the subject module does not 
    contain direct calls to time.sleep().
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src" / "agents_service" / "agent_sql" / "client.py"
    
    if not source_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {source_path}")

    with open(source_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_sleep_in_retry = False
    
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            for child in ast.walk(node):
                # Look for calls like time.sleep(...)
                if isinstance(child, ast.Call):
                    if isinstance(child.func, ast.Attribute):
                        if getattr(child.func.value, 'id', None) == 'time' and child.func.attr == 'sleep':
                            found_sleep_in_retry = True
    
    # If a hardcoded sleep is found, the assertion fails (RED),
    # meaning the unwanted condition persists.
    assert not found_sleep_in_retry, (
        "Found hardcoded time.sleep() call in _post_with_retry. "
        "Retry logic must use an injectable sleeper or clock to be testable."
    )
