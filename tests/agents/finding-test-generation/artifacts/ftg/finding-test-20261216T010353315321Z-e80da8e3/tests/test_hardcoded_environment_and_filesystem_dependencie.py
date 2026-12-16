import os
import sys
import ast
import pathlib
import pytest

def test_hardcoded_environment_and_filesystem_dependencie():
    """
    Verifies that 'ai-service/scripts/extract_erp_modules.py' contains hardcoded
    dependencies on 'os.environ' and 'sys.argv' for IO operations, which impedes
    testability by preventing injection of mock database connections or output streams.
    
    The test parses the AST of the target file to ensure these dependencies are 
    actually present, confirming the finding.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service/scripts/extract_erp_modules.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())
    
    found_env_read = False
    found_argv_read = False
    found_path_write = False
    
    for node in ast.walk(tree):
        # Look for os.environ access
        if isinstance(node, ast.Attribute) and node.attr == 'environ':
            if isinstance(node.value, ast.Name) and node.value.id == 'os':
                found_env_read = True
        
        # Look for sys.argv access
        if isinstance(node, ast.Attribute) and node.attr == 'argv':
            if isinstance(node.value, ast.Name) and node.value.id == 'sys':
                found_argv_read = True
                
        # Look for Path(...).write_text()
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            if node.func.attr == 'write_text':
                found_path_write = True
    
    # The property holds (and thus the test passes) if the script relies on these
    # hardcoded interactions as described in the finding.
    # An implementation that refactored this to accept arguments would NOT
    # perform these top-level/function-level hardcoded lookups.
    assert (found_env_read and found_argv_read and found_path_write), (
        "The script does not contain the expected hardcoded environment/filesystem "
        "dependencies (os.environ, sys.argv, or Path.write_text). If it was refactored "
        "to be testable, this check must be updated."
    )
