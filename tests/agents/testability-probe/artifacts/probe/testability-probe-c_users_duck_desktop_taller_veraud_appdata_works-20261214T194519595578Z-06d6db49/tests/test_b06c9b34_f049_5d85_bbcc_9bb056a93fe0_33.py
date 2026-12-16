"""
probe-033: Verifies that TransformersEngine does not perform hard-coded filesystem 
I/O or environment modifications within its load() method.

The implementation fails this test if it uses pathlib.Path.read_text() or 
sets os.environ variables directly within the load() method body, as this 
prevents proper dependency injection for testing.
"""

import ast
import os
from pathlib import Path
import pytest

def test_transformers_engine_no_direct_filesystem_io():
    """
    Analyzes the AST of TransformersEngine.load to ensure it does not 
    contain hard-coded filesystem calls (read_text) or global environment 
    mutations.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_file = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"
    
    if not engine_file.exists():
        pytest.fail(f"Could not find engine file at {engine_file}")

    tree = ast.parse(engine_file.read_text())
    
    class Visitor(ast.NodeVisitor):
        def __init__(self):
            self.violations = []
            self.in_load_method = False

        def visit_FunctionDef(self, node):
            if node.name == "load":
                self.in_load_method = True
                self.generic_visit(node)
                self.in_load_method = False
            else:
                self.generic_visit(node)

        def visit_Call(self, node):
            if self.in_load_method:
                # Detect .read_text() call
                if isinstance(node.func, ast.Attribute) and node.func.attr == "read_text":
                    self.violations.append("Direct usage of .read_text() detected in load()")
            self.generic_visit(node)

        def visit_Subscript(self, node):
            if self.in_load_method:
                # Detect direct os.environ[...] = ... assignment
                if isinstance(node.value, ast.Attribute):
                    if getattr(node.value.value, 'id', None) == 'os' and node.value.attr == 'environ':
                        self.violations.append("Direct modification of os.environ in load()")
            self.generic_visit(node)

    visitor = Visitor()
    visitor.visit(tree)

    assert not visitor.violations, f"Found hard-coded dependencies: {visitor.violations}"
