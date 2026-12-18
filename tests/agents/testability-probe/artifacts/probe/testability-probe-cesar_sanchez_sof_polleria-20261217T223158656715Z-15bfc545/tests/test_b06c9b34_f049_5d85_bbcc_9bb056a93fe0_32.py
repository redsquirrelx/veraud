"""probe-032: Verifies that TransformersEngine.load does not directly mutate os.environ.

This test uses the 'ast' module to inspect the source code of the 'load' method
in ai-service/inference_server/engine.py. A compliant implementation must avoid
direct os.environ assignments, as this global state mutation prevents test 
isolation and parallel execution.
"""

import ast
import inspect
import os
from pathlib import Path
from inference_server.engine import TransformersEngine


def test_no_direct_os_environ_mutation():
    """
    Asserts that the 'load' method of TransformersEngine does not contain 
    assignments to os.environ.
    """
    source = inspect.getsource(TransformersEngine.load)
    tree = ast.parse(source)

    for node in ast.walk(tree):
        # We look for Subscript nodes where the value is os.environ
        # e.g., os.environ['KEY'] = 'value'
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Subscript):
                    # Check if the subscript's value is os.environ
                    # In AST: Subscript(value=Attribute(value=Name(id='os'), attr='environ'), ...)
                    if isinstance(target.value, ast.Attribute):
                        if (
                            isinstance(target.value.value, ast.Name) 
                            and target.value.value.id == "os"
                            and target.value.attr == "environ"
                        ):
                            raise AssertionError(
                                "Found direct mutation of os.environ in TransformersEngine.load. "
                                "This violates test isolation constraints."
                            )

    # Secondary check: ensure that the logic is actually being analyzed
    # If the method was empty or otherwise changed, this ensures the test 
    # remains relevant.
    assert "os.environ" in source, "Source inspection failure: os.environ not found in code."
