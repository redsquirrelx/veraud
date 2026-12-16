import os
import pathlib
import pytest
from unittest.mock import MagicMock

# The module is executed by an independent CI runner.
# Repository root is available via TALLERCITO_REPO_ROOT
REPO_ROOT = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
ENGINE_PATH = REPO_ROOT / "ai-service/inference_server/engine.py"

def test_hard_coded_environment_and_filesystem_dependenci():
    """
    Verifies that the TransformersEngine.load() method does not hard-code environment
    variable assignments and filesystem interactions, which currently prevents 
    test isolation.
    
    The test asserts that the load method is properly refactored to use Dependency Injection.
    If the implementation remains hard-coded, the source code analysis (AST/Text search)
    will detect the prohibited patterns.
    """
    assert ENGINE_PATH.exists(), f"Target file not found at {ENGINE_PATH}"
    
    content = ENGINE_PATH.read_text(encoding="utf-8")
    
    # Check for hard-coded os.environ assignments
    # A compliant implementation should not be setting global environment variables 
    # directly inside the load() method of the class.
    env_violation = 'os.environ["HF_HUB_OFFLINE"] = "1"' in content or \
                    'os.environ["TRANSFORMERS_OFFLINE"] = "1"' in content
    
    # Check for direct Path object usage for configuration files 
    # indicating a lack of filesystem abstraction/gateway.
    path_violation = 'Path(self._settings.adapter_dir)' in content
    
    # The requirement is that the load method accepts providers/gateways.
    # We verify the violation exists in the current state to ensure the test 
    # fails until the specific refactoring is applied.
    is_violating = env_violation or path_violation
    
    assert not is_violating, (
        "TransformersEngine.load() contains hard-coded dependencies "
        "(os.environ or direct Path usage) that prevent test isolation. "
        "Refactor to use dependency injection for environment/filesystem access."
    )
