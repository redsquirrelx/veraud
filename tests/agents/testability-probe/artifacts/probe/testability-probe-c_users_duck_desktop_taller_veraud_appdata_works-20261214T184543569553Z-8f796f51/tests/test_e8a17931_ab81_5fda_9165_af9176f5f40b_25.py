"""
probe-025: Enforce filesystem and environment separation via dependency injection.
This test verifies that the TransformersEngine.load method does not directly mutate 
the global environment (os.environ) or perform hard-coded filesystem access that 
cannot be overridden by the provided settings object.

A compliant implementation should replace global environment mutations with 
configuration passed to the Transformers constructor and abstract filesystem 
access through an injected dependency or settings object.
"""

import ast
import os
from pathlib import Path

def test_engine_load_dependencies_are_abstracted():
    """
    Verifies that the engine does not perform direct global side effects 
    (os.environ mutations) or hard-coded file system access within the load method.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src" / "inference_server" / "engine.py"
    
    if not engine_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {engine_path}")

    with open(engine_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    def find_method(node, method_name):
        for item in node.body:
            if isinstance(item, ast.ClassDef) and item.name == "TransformersEngine":
                for sub_item in item.body:
                    if isinstance(sub_item, ast.FunctionDef) and sub_item.name == method_name:
                        return sub_item
        return None

    load_method = find_method(tree, "load")
    if not load_method:
        raise RuntimeError("NOT_VERIFIABLE: load method not found in TransformersEngine")

    # Detect forbidden os.environ mutations
    for node in ast.walk(load_method):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Subscript):
                    if isinstance(target.value, ast.Attribute):
                        # Detect os.environ[...] = ...
                        if target.value.attr == "environ" and isinstance(target.value.value, ast.Name):
                            if target.value.value.id == "os":
                                raise AssertionError(
                                    "Found hard-coded global environment mutation in 'load'. "
                                    "Dependencies should be injected via constructor settings."
                                )

    # Detect hard-coded path resolution (Path(self._settings.adapter_dir) is acceptable, 
    # but reading files directly from absolute paths or hard-coded strings is not)
    for node in ast.walk(load_method):
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div):
            # Check for pattern like (Path(...) / "adapter_config.json")
            if isinstance(node.right, ast.Constant) and node.right.value == "adapter_config.json":
                # If it accesses the path directly, it violates the abstraction
                # This is a basic heuristic for hard-coded file dependency
                raise AssertionError(
                    "Detected direct filesystem path access to 'adapter_config.json'. "
                    "Component should use an abstracted FileSystem port."
                )

    # If execution reaches here, we assume no hard-coded violations were detected.
    assert True
