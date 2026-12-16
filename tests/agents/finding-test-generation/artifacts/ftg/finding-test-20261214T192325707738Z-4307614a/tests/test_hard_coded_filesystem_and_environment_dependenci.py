import os
import pathlib
import pytest
from unittest.mock import MagicMock

# The module is executed in the CI environment with the repo root set via environment variable
REPO_ROOT = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
ENGINE_PATH = REPO_ROOT / "ai-service" / "inference_server" / "engine.py"

def test_hard_coded_filesystem_and_environment_dependenci():
    """
    Verifies that the TransformersEngine enforces offline environment variables 
    and reads configuration from a filesystem path derived from settings.
    
    This test confirms that the 'load' method performs hard-coded environment 
    modifications and filesystem access, which violates test-time controllability. 
    A compliant implementation should inject these dependencies (FileSystem/Env) 
    via the constructor rather than mutating global state and hard-coding paths.
    """
    assert ENGINE_PATH.exists(), f"Target file {ENGINE_PATH} does not exist."

    # Manually importing to avoid side effects if possible, or using it dynamically
    import sys
    import importlib.util
    spec = importlib.util.spec_from_file_location("engine", str(ENGINE_PATH))
    engine_module = importlib.util.module_from_spec(spec)
    sys.modules["engine"] = engine_module
    spec.loader.exec_module(engine_module)

    # Mock settings
    mock_settings = MagicMock()
    mock_settings.adapter_dir = "/tmp/mock_adapter"
    
    # We expect the engine's load() to attempt to set these global environment variables
    # We clear them first to ensure our check detects the modification.
    os.environ.pop("HF_HUB_OFFLINE", None)
    os.environ.pop("TRANSFORMERS_OFFLINE", None)

    engine = engine_module.TransformersEngine(mock_settings)
    
    # Trigger the load method. We expect it to try reading from the path
    # and setting the env vars. We wrap this to catch the side effects.
    try:
        engine.load()
    except (Exception):
        # We expect failure because the file does not exist, but the 
        # side effects (env vars) should have been set before the IO error.
        pass

    assert os.environ.get("HF_HUB_OFFLINE") == "1", "HF_HUB_OFFLINE should be set to '1' by load()"
    assert os.environ.get("TRANSFORMERS_OFFLINE") == "1", "TRANSFORMERS_OFFLINE should be set to '1' by load()"
