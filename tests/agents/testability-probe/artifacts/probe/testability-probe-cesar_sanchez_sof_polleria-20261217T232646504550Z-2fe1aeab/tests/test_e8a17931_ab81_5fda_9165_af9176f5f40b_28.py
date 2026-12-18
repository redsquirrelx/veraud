"""
Finding ID: e8a17931-ab81-5fda-9165-af9176f5f40b
Verification: Detects if TransformersEngine.load() mutates os.environ globally.
A compliant implementation should allow configuration via settings or DI, 
rather than hard-coding environment variables.
"""

import ast
import os
from pathlib import Path

# Resolve repo root and source file
REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
ENGINE_PATH = REPO_ROOT / "src" / "ai_service" / "inference_server" / "engine.py"

def test_the_transformersengine_mutates_os_environ_global_28():
    """
    Parses the TransformersEngine.load method and asserts that it does not
    contain hard-coded assignments to os.environ.
    """
    if not ENGINE_PATH.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {ENGINE_PATH}")

    source = ENGINE_PATH.read_text(encoding="utf-8")
    tree = ast.parse(source)

    class LoadMethodVisitor(ast.NodeVisitor):
        def __init__(self):
            self.in_load = False
            self.mutates_env = False

        def visit_FunctionDef(self, node):
            if node.name == "load":
                self.in_load = True
                self.generic_visit(node)
                self.in_load = False
            else:
                self.generic_visit(node)

        def visit_Subscript(self, node):
            # Detect os.environ[...] = ...
            if self.in_load:
                if isinstance(node.value, ast.Attribute):
                    if (isinstance(node.value.value, ast.Name) and node.value.value.id == "os" and 
                        node.value.attr == "environ"):
                        # Check if this is a store operation (assignment)
                        if isinstance(node.ctx, ast.Store):
                            self.mutates_env = True
            self.generic_visit(node)

    visitor = LoadMethodVisitor()
    visitor.visit(tree)

    # Assertion: If mutates_env is True, the unwanted condition persists (RED).
    # If False, the condition is absent (PASS).
    assert not visitor.mutates_env, (
        "TransformersEngine.load() was found to mutate os.environ globally, "
        "preventing isolated environment-independent test execution."
    )
