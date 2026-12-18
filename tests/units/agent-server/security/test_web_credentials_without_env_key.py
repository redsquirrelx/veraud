"""The web app supplies model credentials per request, not via .env."""

from types import SimpleNamespace

import pytest

import server.run_architecture_context as runner
from server.app.execution_config import ExecutionConfig, ModelConfig
from server.app.model_configuration import resolve_model_settings
from server.config.schemas import ModelSettings
from server.run_architecture_context import create_planning_model


def base_config():
    settings = ModelSettings(
        provider="gemini", name="gemini-test", temperature=0.2, max_tokens=100
    )
    return {"dummy": (None, settings)}


def test_request_api_key_is_used_without_a_server_key():
    config = ExecutionConfig(model=ModelConfig(), api_key="request-key")

    settings, credentials, _ = resolve_model_settings(
        base_config(), "dummy", config, api_key_provider=lambda: ""
    )

    assert credentials.api_key == "request-key"
    assert settings.name == "gemini-test"


def test_empty_server_key_keeps_the_development_fallback():
    config = ExecutionConfig(model=ModelConfig())

    _, credentials, _ = resolve_model_settings(
        base_config(), "dummy", config, api_key_provider=lambda: ""
    )

    assert credentials.api_key == "dev-dummy-key"


def test_server_key_is_still_used_when_present():
    config = ExecutionConfig(model=ModelConfig())

    _, credentials, _ = resolve_model_settings(
        base_config(), "dummy", config, api_key_provider=lambda: "server-key"
    )

    assert credentials.api_key == "server-key"


def test_standalone_runner_requires_an_explicit_key(monkeypatch):
    args = SimpleNamespace(agent_config="dummy", provider=None, model=None, max_output_tokens=None)
    monkeypatch.setattr(runner, "load_dev_agents_config", base_config)
    monkeypatch.setattr(
        runner, "get_server_settings", lambda: SimpleNamespace(llm_api_key="")
    )

    with pytest.raises(ValueError, match="LLM_API_KEY"):
        create_planning_model(args)
