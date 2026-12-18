"""
probe-021: Verifies that the extraction script relies on global state (os.environ, sys.argv)
which indicates a lack of dependency injection/decoupling.

The test passes if it detects direct references to these global interfaces within the script's
module scope, confirming the audit finding that the script is not testable in isolation.
"""

import ast
import os
from pathlib import Path

def test_script_dependencies_decoupled():
    """
    Analyzes the AST of extract_erp_modules.py to identify direct access to
    os.environ and sys.argv, which prevents testing without modifying global state.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    script_path = repo_root / "ai-service" / "scripts" / "extract_erp_modules.py"
    
    with open(script_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_global_dependencies = False
    
    for node in ast.walk(tree):
        # Check for os.environ access (Attribute 'environ' on Name 'os')
        if isinstance(node, ast.Attribute):
            if (isinstance(node.value, ast.Name) and node.value.id == "os" and 
                node.attr == "environ"):
                found_global_dependencies = True
        
        # Check for sys.argv access (Attribute 'argv' on Name 'sys')
        if isinstance(node, ast.Attribute):
            if (isinstance(node.value, ast.Name) and node.value.id == "sys" and 
                node.attr == "argv"):
                found_global_dependencies = True

    # The condition is "the script uses global os.environ and sys.argv directly".
    # We assert that the finding is present (True). 
    # If the script were refactored to be decoupled, this assertion would fail.
    assert found_global_dependencies, (
        "Script appears to be decoupled: no direct reliance on os.environ or sys.argv "
        "detected. If this is a refactoring, update this test to expect clean separation."
    )
