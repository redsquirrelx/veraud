"""
probe-032: Ensure filesystem I/O is abstracted through an interface.
This test verifies that TransformersEngine does not perform direct filesystem
instantiation (Path) or direct file reading inside the load() method.
A compliant implementation should inject a file system gateway/provider interface.
"""

import ast
import os
from pathlib import Path

REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
ENGINE_PATH = REPO_ROOT / "src" / "ai_service" / "inference_server" / "engine.py"


def test_no_direct_filesystem_path_instantiation():
    """
    Analyzes the AST of TransformersEngine.load to ensure no direct Path usage
    or .read_text calls exist, which indicates a violation of DI principles.
    """
    if not ENGINE_PATH.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {ENGINE_PATH}")

    with open(ENGINE_PATH, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    class PathUsageVisitor(ast.NodeVisitor):
        def __init__(self):
            self.violations = []

        def visit_ClassDef(self, node):
            if node.name == "TransformersEngine":
                self.generic_visit(node)

        def visit_FunctionDef(self, node):
            if node.name == "load":
                self.generic_visit(node)

        def visit_Call(self, node):
            # Check for direct 'Path(...)' instantiation
            if isinstance(node.func, ast.Name) and node.func.id == "Path":
                self.violations.append(f"Direct Path() instantiation at line {node.lineno}")
            
            # Check for .read_text() calls
            if isinstance(node.func, ast.Attribute) and node.func.attr == "read_text":
                self.violations.append(f"Direct .read_text() call at line {node.lineno}")
            
            self.generic_visit(node)

    visitor = PathUsageVisitor()
    visitor.visit(tree)

    assert not visitor.violations, f"Found direct filesystem I/O: {'; '.join(visitor.violations)}"
