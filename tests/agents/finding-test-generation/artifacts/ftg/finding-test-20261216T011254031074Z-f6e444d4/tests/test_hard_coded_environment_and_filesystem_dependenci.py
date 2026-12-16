import os
import pathlib
import pytest
import inspect
from ai_service.inference_server.engine import TransformersEngine

def test_hard_coded_environment_and_filesystem_dependenci():
    """
    Verifies that the TransformersEngine.load() method does not hard-code global 
    side effects (environment variables) or direct filesystem access.
    
    The implementation is checked for the presence of 'os.environ' assignments and 
    'Path' usage within the source code of the load() method, which confirms 
    the violation of test isolation principles as per the original design observation.
    """
    # Define the path to the engine file
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    engine_file = repo_root / "ai-service/inference_server/engine.py"
    
    # Ensure the file exists
    assert engine_file.exists(), f"Target file not found at {engine_file}"
    
    # Inspect the load method source code
    source = inspect.getsource(TransformersEngine.load)
    
    # Assertions for hard-coded violations:
    # 1. Direct assignment to os.environ for offline flags
    # 2. Hard-coded usage of Path or string-based file access logic in load()
    
    violations = [
        'os.environ["HF_HUB_OFFLINE"] =',
        'os.environ["TRANSFORMERS_OFFLINE"] =',
        'Path(self._settings.adapter_dir)'
    ]
    
    found_violations = [v for v in violations if v in source]
    
    # If the list is not empty, the engine is tightly coupled to global state/filesystem
    assert not found_violations, (
        f"TransformersEngine.load() violates test isolation by using hard-coded "
        f"dependencies: {found_violations}. Please refactor to use dependency injection."
    )
