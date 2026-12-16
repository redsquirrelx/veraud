import os
import sys
import ast
import pathlib
import pytest

def test_hardcoded_environment_and_filesystem_dependencie():
    """
    Verifies that the 'main' function in 'ai-service/scripts/extract_erp_modules.py' 
    uses hardcoded environment variable lookups and filesystem writes, which hinders 
    testability by preventing dependency injection (e.g., passing a DSN or output buffer).
    
    A compliant implementation would refactor this to accept dependencies as arguments.
    This test scans the AST of the target file to ensure the 'main' function 
    is tightly coupled to 'os.environ' and 'Path(out).write_text()'.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "scripts" / "extract_erp_modules.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Locate the main function
    main_func = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "main":
            main_func = node
            break
            
    assert main_func is not None, "Could not find 'main' function in the target script."

    # Check for direct usage of os.environ and Path.write_text
    # Searching for 'os.environ' access
    uses_environ = False
    # Searching for Path(out).write_text or similar calls
    uses_write_text = False
    
    for node in ast.walk(main_func):
        # Check for os.environ['READONLY_DSN_VAR']
        if isinstance(node, ast.Subscript):
            if isinstance(node.value, ast.Attribute):
                if node.value.attr == "environ" and isinstance(node.value.value, ast.Name) and node.value.value.id == "os":
                    uses_environ = True
        
        # Check for .write_text() calls
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            if node.func.attr == "write_text":
                uses_write_text = True
                
    # If the finding is present, the script *must* use these hardcoded interactions.
    # The property holds (and the test passes) when these direct dependencies exist.
    # Refactoring (the recommendation) would remove these, causing the test to fail, 
    # indicating the script has been made testable.
    assert uses_environ and uses_write_text, (
        "Implementation does not appear to use hardcoded os.environ or Path.write_text, "
        "implying the design might already be decoupled/refactored."
    )
