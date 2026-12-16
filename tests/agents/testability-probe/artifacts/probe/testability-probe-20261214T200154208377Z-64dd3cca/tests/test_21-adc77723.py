"""
probe-021: Verify script dependencies are not hardcoded.
Checks that 'ai-service/scripts/extract_erp_modules.py' does not rely on
global os.environ or direct filesystem writes (e.g., Path.write_text)
without abstraction. Compliant code should move these to an injectable
interface or main function arguments.
"""

import ast
from pathlib import Path
import os

REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
TARGET_FILE = REPO_ROOT / "ai-service" / "scripts" / "extract_erp_modules.py"

def test_script_dependencies_are_not_hardcoded():
    """
    Analyzes the AST to detect hardcoded dependencies:
    - Direct access to 'os.environ'
    - Direct calls to '.write_text' (filesystem modification)
    """
    if not TARGET_FILE.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File {TARGET_FILE} not found.")

    tree = ast.parse(TARGET_FILE.read_text(encoding="utf-8"))

    violations = []

    for node in ast.walk(tree):
        # Check for os.environ access
        if isinstance(node, ast.Attribute):
            if isinstance(node.value, ast.Name) and node.value.id == "os" and node.attr == "environ":
                violations.append(f"Hardcoded os.environ access at line {node.lineno}")
        
        # Check for Path.write_text() calls
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute) and node.func.attr == "write_text":
                violations.append(f"Hardcoded Path.write_text() filesystem access at line {node.lineno}")

    # The oracle: If the script is tightly coupled to the environment/filesystem,
    # it fails this test. Refactoring to inject these as parameters will cause this
    # to pass because the logic calling .write_text or os.environ will move 
    # outside the main processing scope or be abstracted away.
    assert not violations, f"Found hardcoded environmental/filesystem dependencies: {violations}"
