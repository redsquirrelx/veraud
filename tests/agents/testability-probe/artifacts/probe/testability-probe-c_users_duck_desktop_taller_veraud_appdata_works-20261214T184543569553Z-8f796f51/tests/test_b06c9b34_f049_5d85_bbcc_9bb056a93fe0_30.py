"""
probe-030: Verification that TransformersEngine.load() uses direct Path I/O.
This test asserts that the load() method performs direct filesystem access using
pathlib.Path, confirming the lack of an injected filesystem gateway or abstraction.
A compliant implementation would replace direct Path usage with a provided provider.
"""

import ast
import os
from pathlib import Path
import pytest

# Resolve the repo root as instructed
REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
ENGINE_PATH = REPO_ROOT / "src/ai_service/inference_server/engine.py"

def test_the_load_method_uses_pathlib_path_to_read_files__30():
    """
    Parses the source code to confirm the presence of hardcoded Path usage 
    in TransformersEngine.load().
    """
    if not ENGINE_PATH.exists():
        pytest.fail(f"Source file not found at {ENGINE_PATH}")

    with open(ENGINE_PATH, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    found_load_method = False
    uses_path_io = False

    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    found_load_method = True
                    # Check for explicit usage of Path/read_text inside load
                    for sub_node in ast.walk(item):
                        if isinstance(sub_node, ast.Attribute):
                            # Check for .read_text() call
                            if sub_node.attr == "read_text":
                                uses_path_io = True
                        if isinstance(sub_node, ast.Call):
                            # Check for Path(...) constructor usage
                            if isinstance(sub_node.func, ast.Name) and sub_node.func.id == "Path":
                                uses_path_io = True

    if not found_load_method:
        raise RuntimeError("NOT_VERIFIABLE: TransformersEngine.load not found")

    # The condition is "uses pathlib.Path to read files directly".
    # This assertion FAILS if direct I/O is found (i.e., the violation is present).
    # Per instructions, this test MUST raise AssertionError if the condition persists.
    assert not uses_path_io, (
        "TransformersEngine.load directly uses pathlib.Path for I/O. "
        "Refactor to use an injected filesystem gateway."
    )
