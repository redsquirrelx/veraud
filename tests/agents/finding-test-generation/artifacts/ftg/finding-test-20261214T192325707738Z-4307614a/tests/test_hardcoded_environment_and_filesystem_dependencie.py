import os
import sys
import ast
import pathlib
import pytest

def test_hardcoded_environment_and_filesystem_dependencie():
    """
    Verifies that 'ai-service/scripts/extract_erp_modules.py' contains hardcoded dependencies
    on 'os.environ' and 'Path(out).write_text()', violating test-controllability.
    
    The test parses the AST of the target file to ensure that the implementation directly
    interacts with the environment and filesystem in the 'main' logic, confirming the 
    finding that it lacks injection points for configuration and output.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "scripts" / "extract_erp_modules.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Search for hardcoded interactions described in the finding:
    # 1. Access to os.environ for READONLY_DSN_VAR
    # 2. Use of Path(out).write_text() or similar filesystem writes
    
    found_env_access = False
    found_fs_write = False
    
    for node in ast.walk(tree):
        # Detect 'os.environ' access
        if isinstance(node, ast.Attribute):
            if isinstance(node.value, ast.Name) and node.value.id == 'os' and node.attr == 'environ':
                found_env_access = True
        
        # Detect 'Path(...).write_text(...)'
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute) and node.func.attr == 'write_text':
                found_fs_write = True
                
    # The requirement is that the code currently has these dependencies (violating testability).
    # A passing test implementation at this stage confirms the presence of the violation 
    # to be refactored.
    assert found_env_access and found_fs_write, (
        "Implementation does not contain the expected hardcoded environment/filesystem "
        "dependencies, or they have already been refactored."
    )
