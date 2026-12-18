"""
probe-027: Verifies that TransformersEngine is tightly coupled to concrete filesystem
operations and lacks an injection seam for file access.

The test uses the AST to inspect the implementation of the `load` method.
It asserts that the code performs direct path instantiation and filesystem reads,
indicating that the class relies on concrete filesystem APIs rather than an
abstracted file system interface. A compliant implementation would use a
injected service for file operations, allowing for mocking.
"""

import ast
import inspect
from pathlib import Path
from ai_service.inference_server.engine import TransformersEngine


def test_engine_filesystem_coupling():
    """
    Checks that the load() method contains direct instantiations of pathlib.Path
    and calls to .read_text(), which are indicators of direct filesystem coupling.
    """
    source = inspect.getsource(TransformersEngine.load)
    tree = ast.parse(source)

    found_path_init = False
    found_read_text = False

    for node in ast.walk(tree):
        # Detect 'Path(...)'
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id == 'Path':
                found_path_init = True
            
            # Detect '.read_text(...)'
            if isinstance(node.func, ast.Attribute) and node.func.attr == 'read_text':
                found_read_text = True

    # The unwanted condition is the presence of direct filesystem manipulation.
    # The oracle fails if these patterns are present.
    # A compliant implementation would be free of these direct concrete dependencies.
    assert not (found_path_init and found_read_text), (
        "Found direct filesystem coupling (Path usage and .read_text()) in "
        "TransformersEngine.load(). This prevents test-time file system substitution."
    )
