"""
probe-022: Enforce Dependency Injection for IO and Configuration
The oracle verifies that the 'main' logic does not directly perform hardcoded 
IO operations (os.environ, Path.write_text) by scanning the AST of the target
script. A compliant version should accept a DSN string and a file handle/stream
to avoid coupling.
"""

import ast
import os
from pathlib import Path
from typing import Set, Tuple

def test_script_dependencies_decoupled():
    """
    Analyzes the AST of extract_erp_modules.py to detect direct access
    to global environment configuration or filesystem writing in the
    main entry logic.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    script_path = repo_root / "ai-service/scripts/extract_erp_modules.py"
    
    with open(script_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Patterns indicating hard-coupled dependencies
    # 1. os.environ.get usage
    # 2. Path(out).write_text usage
    
    found_violations = []

    for node in ast.walk(tree):
        # Detect 'os.environ.get'
        if isinstance(node, ast.Attribute):
            if node.attr == 'get':
                if isinstance(node.value, ast.Attribute) and node.value.attr == 'environ':
                    found_violations.append("Direct usage of os.environ.get")
        
        # Detect 'Path(...).write_text(...)'
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute) and node.func.attr == 'write_text':
                found_violations.append("Direct usage of Path.write_text")

    # If the script logic is decoupled, these patterns should not exist in the 
    # main processing body. If they do, the assertion fails.
    # Note: If the script is already refactored to accept arguments, 
    # this test will PASS by not finding these calls in the main logic path.
    
    assert not found_violations, f"Found hardcoded IO/Env dependencies: {found_violations}"
