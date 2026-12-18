"""
probe-026: Verification of decoupling in TransformersEngine.

This test uses AST analysis to verify that the 'load' method of 'TransformersEngine'
does not perform hardcoded mutations to 'os.environ' or rely on hardcoded
'pathlib.Path' instantiations, which prevents proper dependency injection.
"""

import ast
import os
from pathlib import Path
from ai_service.inference_server.engine import TransformersEngine

def test_transformers_engine_decoupled_from_system():
    """
    Verifies that the TransformersEngine.load method does not contain
    hard-coded environment mutations or filesystem dependencies.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"
    
    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    load_method = None
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "load":
            load_method = node
            break
    
    if not load_method:
        raise RuntimeError("NOT_VERIFIABLE: Could not locate load method in engine.py")

    # Check for prohibited patterns:
    # 1. os.environ mutations (Subscript to os.environ assigned in load)
    # 2. Hardcoded Path instantiation (Path(...) called in load)
    
    found_violations = []
    
    for node in ast.walk(load_method):
        # Detect os.environ assignments
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Subscript):
                    if isinstance(target.value, ast.Attribute):
                        if getattr(target.value.value, 'id', None) == 'os' and target.value.attr == 'environ':
                            found_violations.append(f"Hardcoded os.environ mutation at line {node.lineno}")
        
        # Detect direct Path usage
        if isinstance(node, ast.Call):
            func_name = ""
            if isinstance(node.func, ast.Name):
                func_name = node.func.id
            elif isinstance(node.func, ast.Attribute):
                func_name = node.func.attr
                
            if func_name == "Path":
                found_violations.append(f"Hardcoded Path instantiation at line {node.lineno}")

    assert not found_violations, f"TransformersEngine is coupled to system: {'; '.join(found_violations)}"
