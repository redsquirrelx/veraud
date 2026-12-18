"""
probe-021: Verifies that the extraction script doesn't rely on global, non-injectable
side effects (os.environ, direct filesystem writing) by checking for their
unwrapped existence in the script source.

Compliant implementation: Refactor logic into a function accepting a database
connection and an output stream/buffer, avoiding direct module-level or top-level
'Path(...).write_text()' and 'os.environ' access.
"""

import ast
import pathlib
import pytest

def test_extract_erp_modules_dependency_injection():
    """
    Checks for the presence of hardcoded filesystem and environment interactions
    in the script 'ai-service/scripts/extract_erp_modules.py'.
    """
    repo_root = pathlib.Path(__file__).resolve().parents[2]
    script_path = repo_root / "ai-service" / "scripts" / "extract_erp_modules.py"
    
    if not script_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Script not found at {script_path}")

    with open(script_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # We look for direct calls to Path().write_text() or os.environ usage
    # that are not encapsulated in a way that suggests dependency injection.
    # While we cannot perfectly determine "DI-readiness" via AST, a module
    # failing this check performs I/O at the module level or in non-parameterized
    # main logic.
    
    violations = []
    for node in ast.walk(tree):
        # Detect: Path(...).write_text(...)
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute) and node.func.attr == 'write_text':
                # This suggests file I/O hardcoded in the execution flow
                violations.append("Direct write_text() call detected")
        
        # Detect: os.environ[...] or os.environ.get(...)
        if isinstance(node, ast.Attribute):
            if node.attr == 'environ':
                violations.append("Direct os.environ access detected")

    # A compliant design should encapsulate these in a main(args) function
    # rather than triggering them via top-level script flow.
    # If the script is just one large blob with these imports, it is not injectable.
    # The check confirms that the anti-patterns are currently present.
    assert not violations, f"Script contains hardcoded I/O or environment dependencies: {violations}"
