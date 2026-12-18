import os
import pathlib
import inspect
import time
import ast
import pytest
from agents_service.agent_sql import client

def test_uncontrollable_retry_delay():
    """
    Verifies that the `_post_with_retry` function in `agents_service/agent_sql/client.py`
    does not have a hard-coded dependency on `time.sleep` that prevents test-time injection.
    
    The implementation is considered violating if it invokes `time.sleep` directly
    within the retry loop, as this prevents tests from controlling or bypassing
    the delay without patching the global `time` module.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file {target_path} not found."
    
    with open(target_path, "r", encoding="utf-8") as f:
        source = f.read()
    
    tree = ast.parse(source)
    
    # Find _post_with_retry function
    post_func = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            post_func = node
            break
            
    assert post_func is not None, "Could not locate _post_with_retry in the target file."
    
    # Analyze the function body to see if it calls time.sleep directly
    # A compliant implementation should use an injected sleeper (e.g. self.sleeper() or a passed function)
    # rather than calling time.sleep from the global namespace.
    has_direct_sleep = False
    for node in ast.walk(post_func):
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                # Matches: time.sleep(...)
                if (isinstance(node.func.value, ast.Name) and 
                    node.func.value.id == "time" and 
                    node.func.attr == "sleep"):
                    has_direct_sleep = True
    
    # The requirement is that we must be able to inject a mechanism. 
    # If the code calls time.sleep directly, it fails the controllability criterion.
    assert not has_direct_sleep, (
        "The _post_with_retry function uses a hard-coded time.sleep(RETRY_PAUSE_S), "
        "which makes retry logic non-deterministic and slow in tests. "
        "Please inject a sleeper or scheduler abstraction."
    )
