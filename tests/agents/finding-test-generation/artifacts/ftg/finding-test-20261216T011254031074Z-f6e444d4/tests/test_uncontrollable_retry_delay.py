import os
import pathlib
import ast
import inspect
from agents_service.agent_sql import client

def test_uncontrollable_retry_delay():
    """
    Verifies that _post_with_retry in client.py does not contain direct calls to time.sleep.
    
    The audit finding identifies a testability issue where hard-coded time.sleep calls
    prevent mocking or bypassing retry delays. A compliant implementation should 
    either use a configurable sleep function or a dependency-injected scheduler.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    # Parse the source code to check for direct time.sleep usage in _post_with_retry
    source_code = inspect.getsource(client._post_with_retry)
    tree = ast.parse(source_code)
    
    for node in ast.walk(tree):
        # Look for calls that look like 'time.sleep(...)'
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                if isinstance(node.func.value, ast.Name) and node.func.value.id == 'time':
                    if node.func.attr == 'sleep':
                        # If we find time.sleep, the test fails, confirming the audit finding.
                        # A fix would involve removing/refactoring this.
                        pytest_fail_msg = (
                            "Violation detected: _post_with_retry calls time.sleep directly. "
                            "Retry delays must be controlled via dependency injection or "
                            "a configurable clock to satisfy testability requirements."
                        )
                        assert False, pytest_fail_msg

    # If the check reaches here, no direct time.sleep calls were found in the scope of the function.
    assert True
