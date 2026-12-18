"""
probe-031: Verify that TransformersEngine.load() does not perform direct
mutations of os.environ.

The current implementation assigns directly to os.environ["HF_HUB_OFFLINE"]
and os.environ["TRANSFORMERS_OFFLINE"], which causes side effects in the
global process state. This assertion scans the AST to ensure these direct
mutations are absent, mandating a cleaner dependency injection approach.
"""

import ast
import os
from pathlib import Path

def test_no_direct_os_environ_mutation():
    """
    Analyzes the source code of TransformersEngine.load to ensure it does not
    mutate os.environ directly, which is a global state violation.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_file = repo_root / "src" / "ai_service" / "inference_server" / "engine.py"

    if not engine_file.exists():
        # Fallback for different directory structure or naming
        engine_file = repo_root / "src" / "inference_server" / "engine.py"
    
    if not engine_file.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: Source file not found at {engine_file}")

    with open(engine_file, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    # Locate TransformersEngine class and load method
    class_def = next((n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "TransformersEngine"), None)
    if not class_def:
        raise RuntimeError("NOT_VERIFIABLE: TransformersEngine class not found")

    load_method = next((n for n in class_def.body if isinstance(n, ast.FunctionDef) and n.name == "load"), None)
    if not load_method:
        raise RuntimeError("NOT_VERIFIABLE: load method not found")

    # Search for assignments to os.environ
    # Pattern: os.environ[...] = ...
    for node in ast.walk(load_method):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Subscript):
                    if isinstance(target.value, ast.Attribute):
                        # Matches os.environ[...]
                        if target.value.attr == "environ":
                            raise AssertionError(
                                f"Direct os.environ mutation detected at line {node.lineno}. "
                                "Use configuration injection instead."
                            )
                        # Also check if it's accessed via imported environ
                        if isinstance(target.value.value, ast.Name) and target.value.value.id == "os":
                             if target.value.attr == "environ":
                                raise AssertionError(
                                    f"Direct os.environ mutation detected at line {node.lineno}. "
                                    "Use configuration injection instead."
                                )
