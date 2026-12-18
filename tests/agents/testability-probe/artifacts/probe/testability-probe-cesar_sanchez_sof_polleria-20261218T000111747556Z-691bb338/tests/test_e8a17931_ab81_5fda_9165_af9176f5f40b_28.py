"""
probe-028: Verifies that the TransformersEngine.load method does not mutate os.environ.
The implementation directly assigns to os.environ, which is a global side effect
that violates isolation. This test uses the AST to inspect the load method 
for assignments to os.environ.
"""

import ast
import os
from pathlib import Path
from typing import List

def test_engine_no_global_env_mutation():
    """
    Checks the source code of TransformersEngine.load for os.environ mutation.
    Passes if no direct assignments to os.environ are found.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "inference_server" / "engine.py"
    
    if not engine_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File not found at {engine_path}")

    source = engine_path.read_text(encoding="utf-8")
    tree = ast.parse(source)

    class EnvMutationVisitor(ast.NodeVisitor):
        def __init__(self):
            self.violations: List[str] = []

        def visit_Assign(self, node):
            # Check for: os.environ[...] = ...
            if isinstance(node.targets[0], ast.Subscript):
                target = node.targets[0]
                if (isinstance(target.value, ast.Attribute) and 
                    target.value.attr == 'environ'):
                    self.violations.append(f"Assignment to os.environ found at line {node.lineno}")
            self.generic_visit(node)

    visitor = EnvMutationVisitor()
    
    # Locate the TransformersEngine class and its load method
    found_load = False
    for node in tree.body:
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    found_load = True
                    visitor.visit(item)
                    break
    
    if not found_load:
        raise RuntimeError("NOT_VERIFIABLE: Could not locate TransformersEngine.load method")

    assert not visitor.violations, f"Violations found: {', '.join(visitor.violations)}"
