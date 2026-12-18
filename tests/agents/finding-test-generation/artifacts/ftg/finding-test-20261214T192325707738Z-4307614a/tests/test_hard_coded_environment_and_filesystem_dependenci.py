import os
import pathlib
import ast
import pytest
from typing import Any

def test_hard_coded_environment_and_filesystem_dependenci():
    """
    Verifies that the TransformersEngine.load() method does not hard-code environment 
    variable assignments or perform direct path operations, ensuring test isolation.
    
    The test parses the AST of the target engine.py to check for 'os.environ' 
    assignments and 'pathlib.Path' instantiations within the load() method.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_file = repo_root / "ai-service" / "inference_server" / "engine.py"
    
    assert target_file.exists(), f"Target file not found at {target_file}"
    
    with open(target_file, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())
    
    load_method = None
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    load_method = item
                    break
    
    assert load_method is not None, "load() method not found in TransformersEngine"
    
    # Check for prohibited patterns: direct os.environ assignments and Path instantiations
    # within the load method block.
    for node in ast.walk(load_method):
        # Detect: os.environ[...] = ...
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Subscript) and isinstance(target.value, ast.Attribute):
                    if getattr(target.value.value, 'id', None) == 'os' and target.value.attr == 'environ':
                        pytest.fail("load() method modifies os.environ directly; dependency injection required.")
        
        # Detect: Path(...)
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'Path':
            pytest.fail("load() method uses Path directly; filesystem-gateway dependency injection required.")

if __name__ == "__main__":
    pytest.main([__file__])
