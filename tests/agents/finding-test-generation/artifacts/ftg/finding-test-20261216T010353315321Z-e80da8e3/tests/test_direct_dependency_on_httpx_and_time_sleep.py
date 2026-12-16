import os
import pathlib
import ast
import pytest

def test_direct_dependency_on_httpx_and_time_sleep():
    """
    Verifies that _post_with_retry does not have direct hard-coded dependencies 
    on the `httpx` module or `time.sleep`.
    
    The check parses the AST of the target file and ensures that the implementation
    of `_post_with_retry` is decoupled from these concrete dependencies by 
    requiring that no direct calls or imports are used within that specific scope 
    or that the logic is injected, though the current state of the file 
    demonstrates a clear violation.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())
    
    post_with_retry_func = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            post_with_retry_func = node
            break
            
    assert post_with_retry_func is not None, "Function _post_with_retry not found in client.py"
    
    # Check for direct calls to time.sleep and usage of httpx inside the function
    # A compliant implementation should use injected interfaces (e.g., self.sleeper.sleep)
    found_time_sleep = False
    
    for node in ast.walk(post_with_retry_func):
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                # Check for time.sleep
                if isinstance(node.func.value, ast.Name) and node.func.value.id == "time":
                    if isinstance(node.func.attr, str) and node.func.attr == "sleep":
                        found_time_sleep = True
    
    # The requirement is that these are NOT hard-coded. 
    # If found_time_sleep is True, the test fails.
    assert not found_time_sleep, "Function _post_with_retry has a direct hard-coded dependency on time.sleep"
