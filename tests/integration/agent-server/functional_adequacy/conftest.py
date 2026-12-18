"""Entorno de las pruebas de integración de Adecuación Funcional.

Todo corre sin red ni LLM:

- El repositorio auditado es el fixture local ``fixtures/shelf/repo`` (se copia
  a un checkout git temporal en cada prueba).
- SBERT se sustituye por un codificador léxico determinista: estas pruebas
  verifican la integración entre componentes, no la calidad de los embeddings
  (eso lo cubren los casos reales de ``datasets/functional_adequacy/``).
- El modelo de chat es un doble que falla si se invoca: el verificador
  determinista no debe llamar al LLM.
"""

from __future__ import annotations

import asyncio
import json
import math
import re
import shutil
import subprocess
import sys
from collections import Counter
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[3]
AGENT_SERVER_SRC = REPO_ROOT / "agent-server" / "src"
FIXTURE_DIR = HERE / "fixtures" / "shelf"
FIXTURE_REPO = FIXTURE_DIR / "repo"
# config/dev-agents.yaml es local (.gitignore): las pruebas usan siempre la
# plantilla versionada para dar el mismo resultado en cualquier clon.
AGENT_CONFIG_TEMPLATE = REPO_ROOT / "agent-server" / "config" / "dev-agents.yaml.template"

sys.path.insert(0, str(AGENT_SERVER_SRC))

# El fixture contiene su propio tests/test_inventory.py: no es una prueba de Veraud.
collect_ignore_glob = ["fixtures/*"]


def load_requirements() -> list[dict]:
    return json.loads((FIXTURE_DIR / "requirements.json").read_text(encoding="utf-8"))["requirements"]


def load_ground_truth() -> dict[str, str]:
    labels = json.loads((FIXTURE_DIR / "ground_truth.json").read_text(encoding="utf-8"))["labels"]
    return {key: value["label"] for key, value in labels.items()}


@pytest.fixture(autouse=True)
def describe_test(request, record_property):
    """Publica el docstring de cada prueba en el JUnit para el informe."""
    doc = (request.node.function.__doc__ or "").strip()
    record_property("descripcion", " ".join(doc.split()))


@pytest.fixture(autouse=True)
def versioned_agent_config(monkeypatch):
    from server.config import dev_agents_config

    monkeypatch.setattr(dev_agents_config, "CONFIG_PATH", AGENT_CONFIG_TEMPLATE)


@pytest.fixture(autouse=True)
def isolated_execution_event_delivery(monkeypatch):
    """Los IDs de ejecución de las pruebas nunca se envían a un backend real."""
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


@pytest.fixture(autouse=True)
def isolated_provider_quotas(tmp_path, monkeypatch):
    """Ninguna prueba consume la ventana de cuota persistente de la aplicación."""
    from server.infrastructure.llm import quota

    store = None

    def isolated_store():
        nonlocal store
        if store is None:
            store = quota.QuotaStore(tmp_path / "provider-quotas.sqlite3")
        return store

    monkeypatch.setattr(quota, "global_quota_store", isolated_store)


def _tokens(text: str) -> Counter:
    return Counter(re.findall(r"[a-z0-9_]+", text.lower()))


class LexicalEncoder:
    """Sustituto determinista de SentenceTransformer: bolsa de palabras."""

    def encode(self, texts, **_options):
        return [_tokens(text) for text in texts]


def lexical_cosine(left, right):
    def cosine(a: Counter, b: Counter) -> float:
        norm = math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values()))
        return sum(a[key] * b[key] for key in a) / norm if norm else 0.0

    return [[cosine(a, b) for b in right] for a in left]


@pytest.fixture
def offline_embeddings(monkeypatch):
    from server.agents.functional_adequacy import agent as functional_agent

    monkeypatch.setattr(functional_agent, "_get_sbert_model", lambda *args, **kwargs: LexicalEncoder())
    monkeypatch.setattr(functional_agent, "_cosine_similarity", lexical_cosine)


def committed_checkout(source: Path, destination: Path) -> str:
    shutil.copytree(source, destination)
    for args in (["init", "-q"], ["add", "."],
                 ["-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-q", "-m", "fixture"]):
        subprocess.run(["git", "-C", str(destination), *args], check=True, capture_output=True)
    return subprocess.check_output(["git", "-C", str(destination), "rev-parse", "HEAD"], text=True).strip()


@pytest.fixture
def audit_workspace(tmp_path, monkeypatch, offline_embeddings):
    """Checkout del fixture dentro de un workspace aislado y modelo que no debe usarse."""
    from server.app import audit_service, quality_audit_definition
    from server.config.schemas import ModelCredentials, ModelSettings
    from server.infrastructure.tracing import NoOpTracingBackend

    workspace = tmp_path / "workspace"
    workspace.mkdir()
    root = workspace / "shelf"
    commit = committed_checkout(FIXTURE_REPO, root)
    monkeypatch.setattr(audit_service, "resolve_workspace_root", lambda: workspace)
    monkeypatch.setattr(quality_audit_definition, "resolve_workspace_root", lambda: workspace)
    monkeypatch.setattr(audit_service, "resolve_model_settings", Mock(return_value=(
        ModelSettings(provider="openai", name="offline", temperature=0.0, max_tokens=1000),
        ModelCredentials(api_key="offline-key"), 1200)))
    model = SimpleNamespace(client=SimpleNamespace(close=Mock()), async_client=SimpleNamespace(aclose=AsyncMock()))
    model.bind_tools = lambda tools: model
    model.bind = lambda **kwargs: model
    model.ainvoke = AsyncMock(side_effect=AssertionError("El LLM no debe invocarse en estas pruebas"))
    monkeypatch.setattr(audit_service, "build_chat_model", Mock(return_value=model))
    monkeypatch.setattr(audit_service, "LangSmithTracingBackend", NoOpTracingBackend)
    # El pipeline publica el informe y el DOCX como artefactos en disco.
    artifacts = tmp_path / "audit-artifacts"
    monkeypatch.setenv("VERAUD_ARTIFACT_DIR", str(artifacts))
    return SimpleNamespace(root=root, commit=commit, model=model, artifacts=artifacts)


def run_quality_audit(workspace, attributes: list[str], *, with_requirements: bool = True,
                      functional_config: dict | None = None) -> dict:
    """Ejecuta el pipeline orquestador ``quality-audit`` y devuelve su carga ``audit``.

    Sin requisitos, el agente funcional ejecuta el modo exploratorio. Añade
    ``report`` (report.json) y ``docx`` (report.docx), leídos de los artefactos
    que publica el pipeline para esa ejecución.
    """
    from server.api.schemas import ExecutionConfig
    from server.app.pipeline_service import GenericPipelineService
    from server.infrastructure.tracing import NoOpTracingBackend

    options = {"functional_adequacy": {"functional_config": {"verifier": "deterministic", **(functional_config or {})}}}
    # Sin requisitos, el agente funcional no usa modelo y no admite configuración de modelo.
    model_attributes = [name for name in attributes if name != "functional_adequacy" or with_requirements]
    stage_configs = {name: ExecutionConfig(model={"provider": "openai", "name": name}, api_key="offline-key")
                     for name in model_attributes}

    async def execute():
        service = GenericPipelineService(callbacks_factory=lambda: None, tracing_backend=NoOpTracingBackend())
        return await service.run("quality-audit", {
            "root_path": str(workspace.root),
            "commit_hash": workspace.commit,
            "attributes": attributes,
            "attribute_options": options,
            "functional_requirements": load_requirements() if with_requirements else None,
            "include_blackboard": True,
        }, ExecutionConfig(), stage_configs=stage_configs)

    payload = asyncio.run(execute())["audit"]
    published = workspace.artifacts / payload["run_id"]
    payload["report"] = json.loads((published / "report.json").read_text(encoding="utf-8"))
    payload["docx"] = (published / "report.docx").read_bytes()
    return payload


def functional_output(payload: dict) -> dict:
    assessment = next(item for item in payload["blackboard"]["assessments"]
                      if item["agent_id"] == "functional_adequacy")
    return assessment["details"]["functional_output"]
