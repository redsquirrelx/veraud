"""
probe-027: Verify that TransformersEngine lacks a filesystem abstraction layer.

This test uses static analysis to detect hardcoded Path usage, which signifies 
the absence of a filesystem port or injection seam. A healthy implementation 
would pass this by using an abstract interface rather than hardcoding pathlib.Path.
"""

import ast
import os
from pathlib import Path
from typing import List

def test_engine_has_no_direct_filesystem_access():
    """
    Verifies that TransformersEngine.load does not directly use pathlib.Path 
    for filesystem operations, which prevents mocking the filesystem.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"
    
    if not engine_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {engine_path}")

    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_path_usage = False
    
    for node in ast.walk(tree):
        # We look for direct instantiation of Path() within the class methods
        # specifically checking for the reported hardcoding in TransformersEngine.load
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    for subnode in ast.walk(item):
                        # Detect "Path(self._settings.adapter_dir)" usage
                        if isinstance(subnode, ast.Call):
                            if isinstance(subnode.func, ast.Name) and subnode.func.id == "Path":
                                found_path_usage = True
                                break
                    break
            break

    # If Path is used directly, it violates the filesystem abstraction principle.
    # The oracle FAILS when the reported unwanted condition (hardcoded path) persists.
    assert not found_path_usage, (
        "TransformersEngine directly uses pathlib.Path, preventing "
        "filesystem dependency injection."
    )
