"""
probe-021: Verifies that extract_erp_modules.py provides a testable interface.
The script currently relies on global `os.environ` and `sys.argv`. A testable
implementation should encapsulate logic in a function that accepts dependencies
(DSN/database connection, output destination/stream) as arguments rather than 
reading globals directly.
"""

import ast
from pathlib import Path
import os

def test_extract_erp_modules_dependency_injection():
    """
    Asserts that the main logic in extract_erp_modules.py is encapsulated in a
    function that is not merely the module's top-level execution flow or is 
    designed to accept configuration parameters, allowing dependency injection.
    
    If the code remains procedural and depends on globals, this test fails.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    script_path = repo_root / "ai-service/scripts/extract_erp_modules.py"
    
    with open(script_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # We look for a main function that accepts at least one argument, suggesting
    # support for injection. Procedural scripts often use 'def main():' or no def.
    main_func_found = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == 'main':
            # Compliant design: main() should accept parameters for DSN or Output Path
            # instead of reading os.environ or sys.argv directly.
            assert len(node.args.args) > 0, (
                f"Function 'main' at line {node.lineno} is parameterless. "
                "It should accept dependencies (dsn, output_path) to allow injection."
            )
            main_func_found = True
            break
    
    if not main_func_found:
        # If no main function exists, it is likely running as a raw script (top-level code)
        # which is inherently non-testable for DI.
        raise AssertionError("No 'main' function found. The script is procedural and lacks DI seams.")
