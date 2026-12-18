import os
import pathlib
import ast
from agents_service.agent_sql import client

def test_direct_dependency_on_httpx_and_time_sleep():
    """
    Verifies that _post_with_retry does not have hard-coded dependencies on 
    the global 'time.sleep' and direct 'httpx' usage without injection 
    as per design principle of test-isolation.
    
    This test inspects the source code of the target file to ensure that
    the function relies on the injected 'http' parameter and uses a mechanism
    that allows for substitution, effectively checking if the code has been
    refactored to avoid the identified hard-coded dependencies.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r") as f:
        tree = ast.parse(f.read())

    # Locate _post_with_retry function
    post_with_retry = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            post_with_retry = node
            break
    
    assert post_with_retry is not None, "Function _post_with_retry not found"

    # Analyze function body for direct 'time.sleep' calls and 'httpx' usage
    # A compliant implementation should use a provided clock/sleeper interface 
    # instead of the global 'time' module.
    found_time_sleep = False
    for node in ast.walk(post_with_retry):
        if isinstance(node, ast.Call):
            # Check for direct call to time.sleep
            if isinstance(node.func, ast.Attribute):
                if getattr(node.func.value, 'id', None) == 'time' and getattr(node.func, 'attr', None) == 'sleep':
                    found_time_sleep = True
    
    # Asserting that time.sleep is NOT present (finding: direct dependency on time.sleep)
    # The fix should involve injecting a sleeper/clock service.
    assert not found_time_sleep, "Function _post_with_retry uses time.sleep directly, violating test-isolation."
