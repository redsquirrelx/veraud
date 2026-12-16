"""
probe-028: Verifies that _post_with_retry does not use time.sleep directly.
The function _post_with_retry is responsible for retrying HTTP requests.
Currently, it uses time.sleep, which introduces a hard dependency on the system clock.
A compliant implementation should inject a sleeper dependency.
"""

import ast
from pathlib import Path
import os

def test_no_direct_time_sleep_usage():
    """
    Analyzes the source code of agents-service/src/agents_service/agent_sql/client.py
    to ensure that time.sleep is not called within the _post_with_retry function.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/agents_service/agent_sql/client.py"

    if not source_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: {source_path} not found")

    tree = ast.parse(source_path.read_text())

    target_func = None
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            target_func = node
            break

    if not target_func:
        raise RuntimeError("NOT_VERIFIABLE: _post_with_retry function not found")

    # Check for direct calls to time.sleep within _post_with_retry
    for node in ast.walk(target_func):
        if isinstance(node, ast.Call):
            # Check for direct time.sleep() call
            if isinstance(node.func, ast.Attribute):
                if (isinstance(node.func.value, ast.Name) and 
                    node.func.value.id == "time" and 
                    node.func.attr == "sleep"):
                    raise AssertionError(
                        "Found direct usage of time.sleep() in _post_with_retry. "
                        "Expected an injected sleeper interface."
                    )
            # Check if someone aliased time.sleep elsewhere and used it directly
            elif isinstance(node.func, ast.Name):
                # This is a basic heuristic; AST-based analysis of the module
                # scope for local renames would be needed for full robustness,
                # but direct 'time.sleep' is the target violation.
                pass
