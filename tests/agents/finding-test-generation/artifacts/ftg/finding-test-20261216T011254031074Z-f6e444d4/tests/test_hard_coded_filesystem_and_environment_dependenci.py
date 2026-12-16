import os
import pathlib
import pytest
from unittest.mock import MagicMock

# The module is executed by an independent CI runner.
# We locate the repository root via TALLERCITO_REPO_ROOT or relative to this file.
REPO_ROOT = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
TARGET_FILE = REPO_ROOT / "ai-service" / "inference_server" / "engine.py"

def test_hard_coded_filesystem_and_environment_dependenci():
    """
    Verifies that the engine component's load() method modifies global environment 
    variables and reads from the local filesystem in a way that prevents 
    dependency injection (i.e., hard-coded paths and environment keys).
    
    This test asserts that the engine directly touches os.environ and accesses 
    the filesystem via Path() objects derived from self._settings, which violates 
    the controllability principle.
    """
    assert TARGET_FILE.exists(), f"Target file not found at {TARGET_FILE}"

    # We import the engine dynamically to inspect its behavior
    import sys
    sys.path.append(str(REPO_ROOT / "ai-service"))
    from inference_server.engine import TransformersEngine

    # Mock settings to provide a controllable adapter_dir
    mock_settings = MagicMock()
    mock_settings.adapter_dir = "/tmp/fake_adapter"
    mock_settings.adapter_id = "test-adapter"
    mock_settings.prompt_lookup = 0
    mock_settings.hf_hub_cache = "/tmp/cache"

    engine = TransformersEngine(mock_settings)

    # Strategy: Verify that calling load() triggers direct environment mutation.
    # If the component were properly abstracted, it would inject the filesystem/env.
    # Because it hard-codes these side effects, we can observe the changes in os.environ.
    
    # Pre-condition: check that we are not currently set to offline
    os.environ["HF_HUB_OFFLINE"] = "0"
    os.environ["TRANSFORMERS_OFFLINE"] = "0"

    # We expect the implementation to forcefully overwrite these in load()
    # Note: This will raise an exception because the file path /tmp/fake_adapter 
    # doesn't exist, but the environment mutation happens BEFORE file IO.
    try:
        engine.load()
    except Exception:
        pass

    # The violation exists if the engine forces these environment variables.
    # The property holds if the engine is controllable (i.e., injects dependencies).
    # Currently, it is locked to the local environment as described.
    is_hardcoded = (
        os.environ.get("HF_HUB_OFFLINE") == "1" and 
        os.environ.get("TRANSFORMERS_OFFLINE") == "1"
    )

    # The assertion fails if the environment is still "0" (or unset), 
    # meaning the hard-coding/side-effect behavior is absent.
    assert is_hardcoded, "The engine did not force environment variables to '1'; controllability or implementation mismatch."
