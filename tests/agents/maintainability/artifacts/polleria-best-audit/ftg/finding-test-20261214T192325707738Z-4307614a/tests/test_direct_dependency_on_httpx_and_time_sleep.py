import os
import pathlib
import ast
import pytest

def test_direct_dependency_on_httpx_and_time_sleep():
    """
    Verifies that _post_with_retry does not have direct hard-coded dependencies 
    on 'httpx' and 'time.sleep'.
    
    The check identifies hard-coded dependencies by analyzing the AST of 
    the _post_with_retry function to ensure no direct calls to 'time.sleep' 
    occur, and verifies that the function signature/body relies on the 
    passed 'http' parameter rather than global/imported 'httpx' usage within 
    the function body.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    post_with_retry_node = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            post_with_retry_node = node
            break
            
    assert post_with_retry_node is not None, "Function _post_with_retry not found in client.py"

    # Oracle: Verify no direct usage of time.sleep
    for node in ast.walk(post_with_retry_node):
        if isinstance(node, ast.Attribute):
            # Check for time.sleep() call
            if (isinstance(node.value, ast.Name) and node.value.id == "time" and node.attr == "sleep"):
                pytest.fail("Direct dependency on 'time.sleep' found in _post_with_retry.")
        
        # Check for direct usage of global 'httpx' module inside the function body
        # (It should use the injected 'http' parameter)
        if isinstance(node, ast.Name) and node.id == "httpx":
            # Allow use in type hints (FunctionDef/arg/AnnAssign/etc) 
            # but fail if used as an object/module call inside the function body
            pytest.fail("Direct usage of 'httpx' module found inside _post_with_retry; should use injected 'http' parameter.")

    # If the logic reaches here without failing, it means the dependencies are abstracted/not directly invoked
    assert True
