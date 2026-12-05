"""Fixtures compartidas para los tests de agentes (solo LLM simulado).

La suite vive fuera de ``agent-server/``; por eso reubica el ``src`` del
servidor. El contexto offline (snapshot, modelo simulado y documentación
sintética) vive en ``agent_context.py`` dentro de esta carpeta, para que la
suite sea autocontenida y no contacte a un proveedor.
"""

import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[4]
AGENT_SERVER_SRC = ROOT / "agent-server" / "src"
HERE = Path(__file__).resolve().parent.parent
SUPPORT = HERE / "support"

for entry in (str(HERE), str(SUPPORT), str(AGENT_SERVER_SRC)):
    if entry not in sys.path:
        sys.path.insert(0, entry)


@pytest.fixture(autouse=True)
def enabled_agent_budgets(monkeypatch):
    """Los tests usan presupuestos finitos, independientemente de launch.json."""
    from config.agents.budgets import BudgetPolicy
    from server.agent_services.budgeting import policy

    monkeypatch.setattr(
        policy, "token_budget_policy", lambda: BudgetPolicy(budgets_enabled=True)
    )


@pytest.fixture(autouse=True)
def isolated_execution_event_delivery(tmp_path, monkeypatch):
    """Ningún ID de ejecución de fixture se replaya contra un backend real."""
    from server.infrastructure import execution_event_buffer as outbox
    from server.infrastructure import execution_events as event_store

    journals = []

    def journal():
        if not journals:
            journals.append(outbox.ExecutionEventBuffer())
        return journals[0]

    async def offline_delivery(stop, sink_factory):
        await stop.wait()

    monkeypatch.setattr(event_store, "execution_event_buffer", journal)
    monkeypatch.setattr(outbox, "execution_event_buffer", journal)
    monkeypatch.setattr(outbox, "execution_event_delivery_worker", offline_delivery)


@pytest.fixture(autouse=True)
def isolated_global_provider_quotas(tmp_path, monkeypatch):
    """Los tests nunca consumen la ventana de cuota persistida de la aplicación."""
    from server.infrastructure.llm import quota

    store = None

    def isolated_store():
        nonlocal store
        if store is None:
            store = quota.QuotaStore(tmp_path / "provider-quotas.sqlite3")
        return store

    monkeypatch.setattr(quota, "global_quota_store", isolated_store)
    from server.runtimes.investigation import provider

    monkeypatch.setattr(provider, "global_quota_store", isolated_store)
