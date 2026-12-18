"""
probe-027: Ensure environment variables are not hard-coded in engine.py.

The TransformersEngine.load method directly assigns to os.environ["HF_HUB_OFFLINE"]
and os.environ["TRANSFORMERS_OFFLINE"], which forces a process-wide state change
and prevents test-time configuration overrides. This test performs static
analysis on the source code to verify that no direct assignments to these 
environment keys are present in the load method's implementation.
"""

import ast
import os
from pathlib import Path

def test_engine_does_not_mutate_environment():
    """
    Parses the engine.py file to ensure no hard-coded os.environ mutations
    exist within the TransformersEngine.load method.
    """
    repo_root = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
    engine_path = repo_root / "src/ai_service/inference_server/engine.py"

    if not engine_path.exists():
        raise RuntimeError(f"NOT_VERIFIABLE: File not found at {engine_path}")

    tree = ast.parse(engine_path.read_text(encoding="utf-8"))

    forbidden_vars = {"HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE"}
    
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef) and node.name == "TransformersEngine":
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name == "load":
                    # Scan the load method body for assignments to os.environ
                    for sub_node in ast.walk(item):
                        if isinstance(sub_node, ast.Assign):
                            for target in sub_node.targets:
                                # Check for: os.environ["KEY"] = ...
                                if isinstance(target, ast.Subscript):
                                    if isinstance(target.value, ast.Attribute):
                                        if (target.value.attr == "environ" and 
                                            isinstance(target.slice, ast.Constant) and 
                                            target.slice.value in forbidden_vars):
                                            
                                            raise AssertionError(
                                                f"Hard-coded environment mutation detected: "
                                                f"os.environ['{target.slice.value}'] = ... "
                                                f"found in TransformersEngine.load"
                                            )

    # Verification: If reached, no forbidden mutations were detected.
    assert True
