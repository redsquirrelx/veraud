import os
import sys
import ast
import pathlib
import pytest

def test_hardcoded_environment_and_filesystem_dependencie():
    """
    Verifies that 'ai-service/scripts/extract_erp_modules.py' does not contain hardcoded 
    dependencies on os.environ or direct filesystem writes that prevent dependency injection.
    
    The script fails if it performs direct access to 'os.environ' or 'Path(out).write_text()' 
    within its logic, as these block testability by coupling the code to the host 
    environment's state and filesystem.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service" / "scripts" / "extract_erp_modules.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    with open(target_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())
    
    violations = []
    
    for node in ast.walk(tree):
        # Detect reading from os.environ
        if isinstance(node, ast.Subscript):
            if isinstance(node.value, ast.Attribute):
                if getattr(node.value.value, 'id', None) == 'os' and node.value.attr == 'environ':
                    violations.append(f"Hardcoded os.environ access at line {node.lineno}")
        
        # Detect direct filesystem writes using Path.write_text
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                if node.func.attr == 'write_text':
                    violations.append(f"Hardcoded Path.write_text() usage at line {node.lineno}")
            
            # Also check for explicit calls to open() for writing
            if isinstance(node.func, ast.Name) and node.func.id == 'open':
                for kw in node.keywords:
                    if kw.arg == 'mode' and isinstance(kw.value, ast.Constant) and 'w' in str(kw.value.value):
                        violations.append(f"Hardcoded file write (open with 'w') at line {node.lineno}")

    assert not violations, f"Component has hardcoded dependencies: {'; '.join(violations)}"
