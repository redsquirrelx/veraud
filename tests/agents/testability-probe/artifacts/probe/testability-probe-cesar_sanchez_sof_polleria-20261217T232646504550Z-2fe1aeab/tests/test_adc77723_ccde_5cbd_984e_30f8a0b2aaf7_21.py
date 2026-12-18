"""probe-021: Verifies that 'extract_erp_modules.py' does not rely on hardcoded environment or file dependencies.

This module uses AST analysis to verify that the target script does not contain explicit
calls to `os.environ` or `Path.write_text` in its global scope, indicating a lack of
dependency injection seams for configuration and output.
"""

import ast
import os
from pathlib import Path

def test_script_dependencies_are_injectable():
    """
    Assert that the script avoids hardcoded dependency access.
    
    A compliant implementation should rely on injectable parameters (e.g., config objects
    passed to a main function) rather than directly accessing os.environ or 
    performing I/O operations directly in the execution scope.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "scripts" / "extract_erp_modules.py"
    
    assert target_path.exists(), f"Target script not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())
    
    # We inspect for direct calls to disallowed global dependency sources
    # in the script logic.
    for node in ast.walk(tree):
        # Check for 'os.environ' usage
        if isinstance(node, ast.Attribute):
            if isinstance(node.value, ast.Name) and node.value.id == "os" and node.attr == "environ":
                # We expect dependency injection, so global env access is a violation.
                raise AssertionError(
                    f"Direct access to 'os.environ' found at line {node.lineno}. "
                    "Dependencies should be injected."
                )
        
        # Check for Path.write_text usage (typical for direct file output)
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute) and node.func.attr == "write_text":
                raise AssertionError(
                    f"Direct call to 'Path.write_text' found at line {node.lineno}. "
                    "Output should be handled by an injected stream or parameter."
                )
