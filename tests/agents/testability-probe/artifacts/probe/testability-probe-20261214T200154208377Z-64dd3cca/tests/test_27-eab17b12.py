"""
probe-027: Detects the presence of direct time.sleep calls in the _post_with_retry function.
The presence of hardcoded time.sleep calls prevents dependency injection of a sleeper 
or clock, forcing tests to incur real-time delays. A compliant implementation must 
delegate timing to an injectable component or function reference.
"""

import ast
import os
from pathlib import Path
from agents_service.agent_sql.client import _post_with_retry

def test_retry_logic_uses_injectable_sleeper():
    """
    Analyzes the source code of _post_with_retry to ensure no direct calls to time.sleep 
    are made, which would indicate a lack of dependency injection for timing.
    """
    import inspect
    import textwrap

    source = inspect.getsource(_post_with_retry)
    tree = ast.parse(textwrap.dedent(source))

    class SleepDetector(ast.NodeVisitor):
        def __init__(self):
            self.found_sleep = False

        def visit_Call(self, node):
            # Check for direct calls like time.sleep(...)
            if isinstance(node.func, ast.Attribute):
                if (isinstance(node.func.value, ast.Name) and 
                    node.func.value.id == 'time' and 
                    node.func.attr == 'sleep'):
                    self.found_sleep = True
            self.generic_visit(node)

    detector = SleepDetector()
    detector.visit(tree)

    # If sleep is detected, the property is violated.
    # The test FAILS when the unwanted condition (hardcoded sleep) exists.
    assert not detector.found_sleep, (
        "The _post_with_retry function contains direct calls to time.sleep(), "
        "preventing effective dependency injection of the retry delay."
    )
