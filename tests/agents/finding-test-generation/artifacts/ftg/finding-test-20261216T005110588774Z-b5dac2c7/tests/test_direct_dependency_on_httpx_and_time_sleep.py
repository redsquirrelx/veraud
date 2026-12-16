import os
import pathlib
import ast
import pytest

def test_direct_dependency_on_httpx_and_time_sleep():
    """
    Verifies that _post_with_retry does not have direct hard-coded dependencies on 
    httpx or time.sleep that prevent substitution. 
    
    The audit finding identifies that _post_with_retry uses these globally, 
    making it impossible to inject mocks for network/sleep in unit tests.
    A compliant implementation should accept these as arguments or use a wrapper/provider.
    
    This test scans the AST of the target file to ensure that global 'time.sleep' 
    and 'httpx' usage is restricted to injected or abstracted forms, rather than 
    direct calls within the logic.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    violation_found = False
    
    for node in ast.walk(tree):
        # Look for the definition of _post_with_retry
        if isinstance(node, ast.FunctionDef) and node.name == "_post_with_retry":
            for child in ast.walk(node):
                # Detect direct call to time.sleep()
                if isinstance(child, ast.Call):
                    if isinstance(child.func, ast.Attribute):
                        if getattr(child.func.value, 'id', None) == 'time' and child.func.attr == 'sleep':
                            violation_found = True
                    # Detect direct usage of httpx.Client (as a constructor call within the scope)
                    if isinstance(child.func, ast.Attribute):
                        if getattr(child.func.value, 'id', None) == 'httpx' and child.func.attr == 'Client':
                            violation_found = True

    # The finding specifies that the code *uses* these directly. 
    # If the code is compliant (injected), it should not call time.sleep or construct httpx.Client 
    # directly inside the retry logic function.
    assert not violation_found, (
        "Found hard-coded 'time.sleep' or 'httpx.Client' usage inside '_post_with_retry'. "
        "Dependencies must be injected or abstracted to allow per-instance substitution."
    )
