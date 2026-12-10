import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "agent-server" / "src"))
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "tests" / "integration" / "agent-server"))  # fallback: helpers movidos a tests/integration
sys.path.insert(0, str(Path(__file__).resolve().parent))


@pytest.fixture(autouse=True)
def enabled_agent_budgets(monkeypatch):
    """Tests use finite budgets regardless of the operator's launch settings."""
    from config.agents.budgets import BudgetPolicy
    from server.agent_services.budgeting import policy

    monkeypatch.setattr(policy, "token_budget_policy", lambda: BudgetPolicy(budgets_enabled=True))


@pytest.fixture(autouse=True)
def isolated_execution_event_delivery(tmp_path, monkeypatch):
    """Tests must never replay fixture execution IDs to a running real backend."""
    from server.infrastructure import execution_event_buffer as outbox
    from server.infrastructure import execution_events as history

    journals = []

    def journal():
        if not journals:
            journals.append(outbox.ExecutionEventBuffer())
        return journals[0]

    async def offline_delivery(stop, sink_factory):
        await stop.wait()

    monkeypatch.setattr(history, "execution_event_buffer", journal)
    monkeypatch.setattr(outbox, "execution_event_buffer", journal)
    monkeypatch.setattr(outbox, "execution_event_delivery_worker", offline_delivery)


# --- fixtures de agent-server/conftest.py ---
"""Provider tests must never consume the application's persistent quota window."""

import pytest


@pytest.fixture
def finite_token_budget(monkeypatch):
    """Budget-exhaustion regressions explicitly opt out of the unlimited default."""
    from server.config import token_budget

    monkeypatch.setattr(token_budget, "token_budget_policy", lambda: token_budget.TokenBudgetPolicy(budgets_enabled=True))


@pytest.fixture(autouse=True)
def isolated_global_provider_quotas(tmp_path, monkeypatch):
    from server.infrastructure.llm import quota

    store = None

    def isolated_store():
        nonlocal store
        if store is None:
            store = quota.QuotaStore(tmp_path / "provider-quotas.sqlite3")
        return store

    monkeypatch.setattr(quota, "global_quota_store", isolated_store)
    # The pacing module also imports the store factory for settlement.
    from server.runtimes.investigation import provider

    monkeypatch.setattr(provider, "global_quota_store", isolated_store)
