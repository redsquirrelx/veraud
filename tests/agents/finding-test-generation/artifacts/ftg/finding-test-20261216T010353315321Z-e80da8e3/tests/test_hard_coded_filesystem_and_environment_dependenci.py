import os
import pathlib
import pytest
from unittest.mock import MagicMock

# The module is executed by an independent CI runner.
# We locate the repository root via TALLERCITO_REPO_ROOT or relative paths.
REPO_ROOT = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
TARGET_FILE = REPO_ROOT / "ai-service/inference_server/engine.py"

def test_hard_coded_filesystem_and_environment_dependenci():
    """
    Verifies that the TransformersEngine.load() method forces specific environment
    variables and reads from the filesystem path derived from self._settings.adapter_dir.
    
    The audit finding identifies a lack of test-time controllability (hard-coded
    dependencies). This test confirms that when load() is called, these hard-coded 
    dependencies are indeed enforced globally, confirming the lack of isolation.
    """
    assert TARGET_FILE.exists(), f"Target file not found at {TARGET_FILE}"
    
    # Import the target component
    import sys
    sys.path.append(str(REPO_ROOT / "ai-service"))
    from inference_server.engine import TransformersEngine
    
    # Mock settings
    mock_settings = MagicMock()
    mock_settings.adapter_dir = "/tmp/fake_adapter"
    mock_settings.adapter_id = "test-adapter"
    mock_settings.prompt_lookup = 0
    mock_settings.hf_hub_cache = "/tmp/cache"
    
    engine = TransformersEngine(mock_settings)
    
    # Clear env vars before check
    os.environ.pop("HF_HUB_OFFLINE", None)
    os.environ.pop("TRANSFORMERS_OFFLINE", None)
    
    # We expect this to fail inside load() due to missing files (which confirms
    # it is trying to access the filesystem directly), but we inspect the 
    # environment variable state during execution.
    try:
        engine.load()
    except Exception:
        # We expect an exception because the filesystem path is fake,
        # but the environment variables must have been set.
        pass
    
    # Verification: check if the global environment was locked as described.
    # The requirement is that it forces these settings.
    assert os.environ.get("HF_HUB_OFFLINE") == "1"
    assert os.environ.get("TRANSFORMERS_OFFLINE") == "1"
