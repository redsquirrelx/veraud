import os
import pathlib
import pytest
from unittest.mock import MagicMock

# The module is executed in the repository root.
REPO_ROOT = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path.cwd()))
ENGINE_PATH = REPO_ROOT / "ai-service" / "inference_server" / "engine.py"

def test_hard_coded_filesystem_and_environment_dependenci():
    """
    Verifies that the engine component forces environment variables for offline mode 
    and reads configuration from the filesystem without injection. 
    
    This test asserts that the 'load' method behavior is tightly coupled to 
    'os.environ' and 'pathlib.Path', preventing test-time dependency substitution.
    """
    assert ENGINE_PATH.exists(), f"Target file not found at {ENGINE_PATH}"

    # We need to import the engine to inspect its implementation.
    # We use importlib to avoid path issues if necessary, but standard import works here.
    import sys
    sys.path.append(str(ENGINE_PATH.parent.parent.parent))
    from ai_service.inference_server.engine import TransformersEngine

    # Create a mock settings object
    settings = MagicMock()
    settings.adapter_dir = "/tmp/fake_adapter"
    settings.adapter_id = "test-adapter"
    settings.prompt_lookup = 0

    engine = TransformersEngine(settings)

    # Trigger the side effects inside 'load' by calling it.
    # Note: This will raise EngineError because the path doesn't exist,
    # but the side effects (environment mutations) occur before the file read.
    try:
        engine.load()
    except Exception:
        pass

    # Oracle: Verify the hard-coded environment modification
    # The requirement is that 'load' forces these to '1'.
    assert os.environ.get("HF_HUB_OFFLINE") == "1", "HF_HUB_OFFLINE was not forced to '1'"
    assert os.environ.get("TRANSFORMERS_OFFLINE") == "1", "TRANSFORMERS_OFFLINE was not forced to '1'"

    # Observation of file system coupling: 
    # The engine uses `Path(self._settings.adapter_dir) / "adapter_config.json"` directly.
    # There is no injection point for a filesystem abstraction.
    # This confirms the finding that the component is locked to the local environment.
