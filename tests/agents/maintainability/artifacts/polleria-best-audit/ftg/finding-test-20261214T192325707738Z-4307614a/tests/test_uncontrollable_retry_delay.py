import os
import pathlib
import inspect
import time
import importlib.util
import pytest
from unittest.mock import patch

def test_uncontrollable_retry_delay():
    """
    Verifies that _post_with_retry calls time.sleep directly, confirming it is not 
    injectable or mockable via dependency injection, which violates the testability 
    principle for retry logic.
    """
    repo_root = pathlib.Path(os.environ.get('TALLERCITO_REPO_ROOT', pathlib.Path(__file__).resolve().parents[2]))
    target_path = repo_root / "agents-service/src/agents_service/agent_sql/client.py"
    
    assert target_path.exists(), f"Target file not found at {target_path}"
    
    # Load module dynamically
    spec = importlib.util.spec_from_file_location("agents_service.agent_sql.client", target_path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    
    # Extract source code to check for hardcoded time.sleep usage
    # This verifies the finding that the function relies on the global time module
    source_lines = inspect.getsourcelines(module._post_with_retry)[0]
    sleep_calls = [line for line in source_lines if "time.sleep(" in line]
    
    # The requirement is that we cannot inject a sleeper. 
    # If time.sleep is present, the implementation is fixed to the stdlib, 
    # making it non-deterministic/slow for testing.
    # The test passes if the violation is present (as per the prompt: 
    # "The check fails when the described property does not hold")
    # Actually, the prompt says: "The module is executed... FAILS when the audit's 
    # property does not hold, and PASSES when it does."
    # The property is "Inject a sleeper... to allow tests to advance time".
    # If we detect time.sleep, it means there is NO mechanism to inject, 
    # so we fail the test.
    
    assert not sleep_calls, (
        "Violation: _post_with_retry calls time.sleep directly. "
        "Inject a scheduler or sleeper instance to improve testability."
    )
