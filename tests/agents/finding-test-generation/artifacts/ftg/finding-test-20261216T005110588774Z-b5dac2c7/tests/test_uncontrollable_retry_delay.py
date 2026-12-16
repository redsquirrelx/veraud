import os
import pathlib
import ast
import inspect
from agents_service.agent_sql import client

def test_uncontrollable_retry_delay():
    """
    Verifies that _post_with_retry does not use hard-coded time.sleep calls.
    
    The original finding highlights that 'time.sleep' is used directly, making
    it impossible to inject a mock sleeper for testing. A compliant implementation
    should accept an optional 'sleeper' argument or use a clock abstraction that
    can be overridden.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    # Analyze the source code for direct time.sleep calls in _post_with_retry
    source_code = inspect.getsource(client._post_with_retry)
    tree = ast.parse(source_code)
    
    class SleepDetector(ast.NodeVisitor):
        def __init__(self):
            self.found_sleep = False

        def visit_Call(self, node):
            # Check for direct calls to time.sleep
            if isinstance(node.func, ast.Attribute):
                if getattr(node.func.value, 'id', None) == 'time' and node.func.attr == 'sleep':
                    self.found_sleep = True
            elif isinstance(node.func, ast.Name):
                if node.func.id == 'sleep': # Less likely but valid
                    self.found_sleep = True
            self.generic_visit(node)

    detector = SleepDetector()
    detector.visit(tree)
    
    # If the function still contains a direct call to time.sleep, the check fails
    # because it confirms the lack of an injection mechanism (the dependency is hard-coded).
    assert not detector.found_sleep, (
        "The _post_with_retry function contains a direct call to time.sleep(), "
        "violating the testability requirement for retry delay controllability."
    )
