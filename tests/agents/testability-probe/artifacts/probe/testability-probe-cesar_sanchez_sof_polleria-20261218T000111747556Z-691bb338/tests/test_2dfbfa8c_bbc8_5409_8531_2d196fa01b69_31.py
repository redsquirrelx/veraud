"""
probe-031: Enforce interface-based sleeping in retry logic.
This test verifies that `_post_with_retry` does not contain hard-coded
`time.sleep` calls, which prevent testing retry delays without blocking.
A compliant implementation will use an injected clock/sleeper dependency.
"""

import ast
import os
from pathlib import Path

def test_no_direct_time_sleep_usage():
    """
    Checks that the `_post_with_retry` function in the client module
    does not call `time.sleep` directly.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    source_path = repo_root / "src/agents_service/agent_sql/client.py"

    if not source_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File not found at {source_path}")

    tree = ast.parse(source_path.read_text())

    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            for child in ast.walk(node):
                # Search for calls to time.sleep
                if isinstance(child, ast.Call):
                    func = child.func
                    # Matches time.sleep()
                    if isinstance(func, ast.Attribute):
                        if (
                            isinstance(func.value, ast.Name) and func.value.id == "time" and
                            func.attr == "sleep"
                        ):
                            raise AssertionError(
                                f"Found hard-coded 'time.sleep' at line {child.lineno} "
                                "in _post_with_retry. This prevents proper injection "
                                "of a testable sleeper."
                            )

    # If the check completes, no direct usage of time.sleep was found
    assert True
