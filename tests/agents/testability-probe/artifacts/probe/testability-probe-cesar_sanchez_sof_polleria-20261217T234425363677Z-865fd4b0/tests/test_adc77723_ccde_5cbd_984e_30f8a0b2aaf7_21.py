"""
Verification of finding adc77723-ccde-5cbd-984e-30f8a0b2aaf7.
This test validates that the script 'extract_erp_modules.py' does not rely exclusively 
on global side-effecting lookups (os.environ, sys.argv) by checking if the primary
execution logic is encapsulated in a callable function.
"""

import ast
from pathlib import Path
import os

def test_dependency_injection_pattern():
    """
    Analyzes the script for functional encapsulation.
    A compliant script should define a 'main' or equivalent function that 
    accepts configuration/IO handles rather than relying on module-level globals.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    script_path = repo_root / "ai-service/scripts/extract_erp_modules.py"
    
    assert script_path.exists(), f"Target script not found at {script_path}"
    
    with open(script_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # We look for a function definition (e.g., 'main' or 'run') that takes arguments.
    # If the logic is all at module level, it's not testable.
    # The requirement is that main logic is gated behind a function.
    
    functions = [n for n in tree.body if isinstance(n, ast.FunctionDef)]
    
    # Check if a 'main' function exists with parameters
    main_func = next((f for f in functions if f.name == "main"), None)
    
    assert main_func is not None, "Script lacks a 'main' function to encapsulate logic."
    
    # A testable function should accept dependencies. 
    # Check if arguments are defined for the function.
    assert len(main_func.args.args) > 0, (
        "The 'main' function exists but accepts no parameters, "
        "indicating it likely still reads from sys.argv or os.environ internally."
    )

    # Verification passes if the AST shows a function with at least one parameter,
    # facilitating dependency injection.
