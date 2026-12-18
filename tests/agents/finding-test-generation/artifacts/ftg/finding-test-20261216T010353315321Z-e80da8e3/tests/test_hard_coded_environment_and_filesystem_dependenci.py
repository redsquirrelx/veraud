import os
import pathlib
import pytest
import inspect
from ai_service.inference_server.engine import TransformersEngine

def test_hard_coded_environment_and_filesystem_dependenci():
    """
    Verifies that the TransformersEngine.load() method does not hard-code global 
    side effects (environment variables and filesystem paths) that hinder test isolation.
    
    The test inspects the source code of the 'load' method to ensure it avoids
    hard-coded 'os.environ' assignments and direct 'Path' usage for config loading,
    which should instead be injected via configuration or a gateway pattern.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "ai-service/inference_server/engine.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    # Retrieve source code of the load method
    source = inspect.getsource(TransformersEngine.load)
    
    # Check for prohibited patterns:
    # 1. Hard-coded environment variable assignments
    # 2. Hard-coded usage of Path/json to read config files directly from disk
    forbidden_patterns = [
        'os.environ["HF_HUB_OFFLINE"]',
        'os.environ["TRANSFORMERS_OFFLINE"]',
        'Path(self._settings.adapter_dir)',
        '.read_text('
    ]
    
    violations = [pattern for pattern in forbidden_patterns if pattern in source]
    
    assert not violations, (
        f"TransformersEngine.load() violates test-isolation by having hard-coded "
        f"dependencies: {violations}. Refactor to accept an environment-provider "
        "and a filesystem-gateway."
    )
