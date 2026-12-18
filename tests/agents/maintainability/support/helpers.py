"""Test de agente para la jerarquía maintainability v2 (Manager -> coordinador -> investigador).

Cobertura nueva frente a ``tests/units/agent-server/pipeline``:
- repetibilidad del grafo completo con un único transcript simulado;
- que el transcript active solamente los participantes seleccionados.

No hay llamadas a proveedores reales: el modelo es el ``Model`` offline de
``agent_context.py`` (copia local), con respuestas por tipo de payload.
"""

import asyncio
import json
import re
from pathlib import Path

from agent_context import (
    Model,
    assess_all,
    claim,
    context_from_packaged,
    verified_tools,
)
from langchain_core.messages import AIMessage

from config.agents import InvestigationConfig, ProviderRateLimits
from server.agents.maintainability.v2.manager import (
    MaintainabilityManager,
    MaintainabilityRequest,
)
from server.agents.maintainability.v2.manager.config import MaintainabilityConfig
from server.agents.maintainability.v2.modularity.coordinator.config import (
    ModularityConfig,
)
from server.runtimes.repository.context import RepositoryContext

# Fixture empaquetado parceldesk compartido con architecture-context (ver
# tests/agents/fixtures/PROVENANCE-parceldesk.md): repo JS de 408 líneas con
# puertos/adaptadores, relojes y reglas documentales propias.
AGENTS_ROOT = Path(__file__).resolve().parent.parent.parent
FIXTURE_ROOT = AGENTS_ROOT / "fixtures" / "parceldesk"
PACKAGED_CONTEXT_PATH = AGENTS_ROOT / "fixtures" / "parceldesk-architecture-context.json"


def packaged_documentary_context(tools):
    """Contexto documental real de parceldesk (101 claims), rebindeado al checkout.

    Suplemento mínimo de siembra: los puertos JS de parceldesk son clases sin
    herencia, así que el planificador de abstraction solo genera candidatos
    para helpers documentados por nombre de función (buildDesk).
    """
    raw = json.loads(PACKAGED_CONTEXT_PATH.read_text(encoding="utf-8"))
    extra = [
        claim(
            "buildDesk composes the parcel store and system clock adapters "
            "behind the application ports.",
            subject="buildDesk",
            related_subjects=["Clock"],
            category="interfaces_and_contracts",
        )
    ]
    return context_from_packaged(tools, raw, extra_claims=extra)


def fixture_repository():
    return {
        path.relative_to(FIXTURE_ROOT).as_posix(): path.read_text(encoding="utf-8")
        for path in sorted(FIXTURE_ROOT.rglob("*"))
        if path.is_file()
    }


LEGACY_IDENTIFIERS = (
    "dependency_impact",
    "reuse_opportunity",
    "component_adaptability",
)


class Tracing:
    async def wrap_stage(self, operation, **metadata):
        return await operation


def investigation_turn(payload):
    """Source-bound provisional close used by the six documented investigators."""
    task = payload["investigation"]
    records = []
    for item in payload.get("evidence", []):
        if isinstance(item, dict):
            records.append(item)
        elif len(item) >= 3:
            records.append(
                {
                    "id": item[0],
                    "path": item[1],
                    "kind": item[2],
                    "symbol_ids": item[5] if len(item) > 5 else [],
                }
            )
    sources = [item for item in records if item.get("kind") == "source"]
    evidence_ids = [item["id"] for item in sources]
    components = list(dict.fromkeys(item["path"] for item in sources))
    symbols = list(
        dict.fromkeys(
            symbol for item in sources for symbol in item.get("symbol_ids", [])
        )
    )
    claim_ids = list(task.get("document_claim_ids", []))
    claim_assessments = [
        {
            "claim_id": identifier,
            "status": "contradicted",
            "rationale": "The inspected source contradicts the scoped documentary obligation.",
            "code_evidence_ids": evidence_ids,
            "scope_paths": components,
            "exceptions_examined": ["Inspected the applicable implementation and use."],
            "limitations": ["This conclusion is limited to the inspected source."],
        }
        for identifier in claim_ids
    ]
    common = {
        "id": "fixture-candidate",
        "title": "Source-supported maintainability observation",
        "description": "The local fixture exhibits the selected structural condition.",
        "criterion_id": payload["criteria"][0]["id"],
        "kind": "design_observation",
        "components": components,
        "evidence_ids": evidence_ids,
        "justification": "The cited source excerpts show the implementation mechanism in the fixture.",
        "modularity_impact": "This is a bounded local observation, not a repository-wide verdict.",
        "severity": "low",
        "confidence": 0.7,
        "recommendation": "Review the observed seam against the documented local contract.",
        "symbol_ids": symbols,
        "relationship_ids": [],
        "document_claim_ids": claim_ids,
    }
    if "documented_isolation_contract" in task:
        specialized = {
            "observed_mechanisms": [
                "Api constructs SqlStore directly in its initializer.",
                "Api reads and mutates the module-level CACHE dictionary.",
            ],
            "substitution_blockers": [
                "Api accepts no store or factory parameter.",
                "The shared CACHE state is not isolated per Api instance.",
            ],
        }
        evidence_assessments = []
    elif "documented_control_contract" in task:
        specialized = {
            "observed_mechanisms": [
                "Api.report calls datetime.now directly.",
                "Api.report generates identifiers with secrets.token_hex.",
            ],
            "substitution_blockers": [
                "The report method accepts no clock dependency.",
                "The identifier source cannot be seeded through the request.",
            ],
        }
        evidence_assessments = []
    elif "abstraction_name" in task:
        specialized = {
            "guarantees": [
                "The abstraction contract can be substituted by its implementations."
            ],
            "implementers": components,
            "consumers": components,
        }
        evidence_assessments = [
            {
                "requirement_index": index,
                "status": "resolved",
                "rationale": "The inspected source provides the requested local evidence.",
                "evidence_ids": evidence_ids,
                "scope_paths": components,
            }
            for index, _ in enumerate(task.get("evidence_requirements", []))
        ]
    elif "variation_mechanism" in task:
        alternatives = task.get("alternatives") or ["MemoryStore", "SqlStore"]
        specialized = {
            "variation_mechanism": task["variation_mechanism"],
            "selected_alternatives": alternatives[:6],
            "implementations": components,
            "consumers": components,
        }
        evidence_assessments = [
            {
                "requirement_index": index,
                "status": "resolved",
                "rationale": "The inspected source resolves this local variation question.",
                "evidence_ids": evidence_ids,
                "scope_paths": components,
            }
            for index, _ in enumerate(task.get("evidence_requirements", []))
        ]
        selection_phase = "startup"
        selection_sites = components[:1]
        consumer_impact = "not_required"
    elif "control_category" in task:
        specialized = {
            "observed_mechanisms": ["Clock and random sources are read directly."],
            "substitution_blockers": [
                "The sources are not injected through a replaceable seam."
            ],
        }
        evidence_assessments = []
    elif "documented_responsibility" in task or "observed_indicators" in task:
        specialized = {
            "observed_responsibilities": [
                "Storage coordination",
                "Response formatting",
            ],
            "independent_change_reasons": ["Storage changes", "Representation changes"],
        }
        evidence_assessments = []
    else:
        specialized = {
            "inferred_boundary": "The port is intended to isolate the consumer from concrete stores.",
            "contradictory_dependency": "The consumer directly constructs a concrete store.",
            "technical_basis": "The cited implementation contains the construction and use.",
        }
        evidence_assessments = []

    candidate = {**common, **specialized}
    conclusion = {
        "investigation_id": task["id"],
        "status": "finding_candidate",
        "summary": "The selected fixture condition is supported by inspected source.",
        "justification": "This provisional candidate is limited to source excerpts delivered in this run.",
        "components": components,
        "symbol_ids": symbols,
        "relationship_ids": [],
        "evidence_ids": evidence_ids,
        "candidates": [candidate],
        "limitations": ["This is a fixture-scoped provisional observation."],
        "claim_assessments": claim_assessments,
    }
    if evidence_assessments:
        conclusion["evidence_assessments"] = evidence_assessments
    if "selection_phase" in locals():
        conclusion.update(
            selection_phase=selection_phase,
            selection_sites=selection_sites,
            consumer_impact=consumer_impact,
        )
    return {"action": "close", "conclusion": conclusion}


class ScriptedV2Model(Model):
    """Transcript determinista: planea una vez por nivel y cierra la investigación."""

    def __init__(
        self,
        coordinator="modularity",
        investigator="architecture_boundary",
        *,
        coordinators=None,
        investigators_by_coordinator=None,
    ):
        super().__init__(
            lambda payload: assess_all(
                payload, "contradicted", status="finding_candidate", candidate=True
            )
        )
        self.coordinator, self.investigator = coordinator, investigator
        self.coordinators = coordinators or [coordinator]
        self.investigators_by_coordinator = investigators_by_coordinator or {}
        self.catalogs = []

    @staticmethod
    def coordinator_for(identifiers):
        if any(item.startswith("test_") for item in identifiers):
            return "testability"
        if any(
            item in {"abstraction", "reuse_parametrization_doc_driven"}
            for item in identifiers
        ):
            return "reusability"
        return "modularity"

    async def ainvoke(self, messages, **kwargs):
        payload = json.loads(messages[1].content)
        if "coordinator_catalog" in payload:
            self.catalogs.append(
                (
                    "coordinator",
                    tuple(item["id"] for item in payload["coordinator_catalog"]),
                )
            )
            coordinator_catalog = payload["coordinator_catalog"]
            available_coordinators = [item["id"] for item in coordinator_catalog]
            assignments = self.coordinators or available_coordinators
            value = {
                "objective": "Inspeccionar la arquitectura de app.",
                "assignments": [
                    {
                        "coordinator_id": identifier,
                        "objective": f"Evaluar app con {identifier}.",
                        "scope": ["src"],
                        "constraints": [],
                        "rationale": "Seleccionado explícitamente por el llamador.",
                    }
                    for identifier in assignments
                ],
                "uncovered_requirements": [],
                "limitations": [],
            }
        elif "investigator_catalog" in payload:
            identifiers = tuple(item["id"] for item in payload["investigator_catalog"])
            self.catalogs.append(("investigator", identifiers))
            coordinator = self.coordinator_for(identifiers)
            if coordinator in self.investigators_by_coordinator:
                requested_investigators = self.investigators_by_coordinator[coordinator]
            elif isinstance(self.investigator, (list, tuple, set)):
                requested_investigators = self.investigator
            elif len(self.coordinators) > 1:
                requested_investigators = {
                    "modularity": ("architecture_boundary", "responsibility"),
                    "reusability": ("abstraction", "reuse_parametrization_doc_driven"),
                    "testability": ("test_isolation", "test_controllability"),
                }[coordinator]
            else:
                requested_investigators = (self.investigator,)
            selected_investigators = list(requested_investigators)
            value = {
                "objective": "Investigar el límite documentado.",
                "assignments": [
                    {
                        "investigator_id": identifier,
                        "objective": "Investigar el límite documentado de app.",
                        "targets": ["src"],
                        "constraints": [],
                        "rationale": "Seleccionado explícitamente por el llamador.",
                    }
                    for identifier in selected_investigators
                ],
                "uncovered_requirements": [],
                "limitations": [],
            }
        elif "candidates" in payload and isinstance(payload["candidates"], list):
            candidates = payload["candidates"]
            selected = candidates[:1]
            identifiers = [item["id"] for item in selected]
            questions = {
                item["id"]: (
                    f"Inspect the primary component {item.get('primary_component') or item['scope'][0]} "
                    "and cite source evidence for the supplied question."
                )
                for item in selected
            }
            value = {
                "candidate_ids": identifiers,
                "questions": questions,
            }
            if selected and "abstraction_name" in selected[0]:
                item = selected[0]
                anchor = item.get("abstraction_name") or item.get("primary_component")
                value["evidence_requirements"] = {
                    item["id"]: [
                        f"Inspect the implementation contract for {anchor}.",
                        f"Inspect a consumer or implementer of {anchor}.",
                    ]
                }
        elif "investigation" in payload:
            if (
                payload["investigation"]
                .get("id", "")
                .startswith("documented_boundary:")
            ):
                return await super().ainvoke(messages, **kwargs)
            value = investigation_turn(payload)
        else:
            return await super().ainvoke(messages, **kwargs)
        self.contexts.append(payload)
        return AIMessage(
            content=json.dumps(value),
            usage_metadata={
                "input_tokens": 100,
                "output_tokens": 100,
                "total_tokens": 200,
            },
        )


def checkout(directory):
    directory.mkdir(parents=True, exist_ok=True)
    tools = verified_tools(directory, fixture_repository())
    tools.context = RepositoryContext(
        tools.context.snapshot,
        tools.context.input.model_copy(
            update={
                "budget": tools.context.input.budget.model_copy(
                    update={
                        "max_model_calls": 64,
                        "max_tool_calls": 100,
                        "max_tokens_per_objective": 300_000,
                        "max_total_tokens": 300_000,
                    }
                )
            }
        ),
    )
    return tools


def manager(model):
    no_provider_quota = ProviderRateLimits(
        requests_per_minute=None,
        tokens_per_minute=None,
    )
    return MaintainabilityManager(
        model,
        MaintainabilityConfig(
            max_model_calls=48,
            max_tool_calls=90,
            timeout_seconds=300,
            max_total_tokens=300_000,
            provider_request_interval_seconds=0,
            provider_rate_limits=no_provider_quota,
            invocation_limits=ModularityConfig(
                max_model_calls=32,
                max_tool_calls=60,
                max_total_tokens=300_000,
                provider_request_interval_seconds=0,
                provider_rate_limits=no_provider_quota,
                max_schema_retries=0,
                invocation_limits=InvestigationConfig(
                    max_total_tokens=300_000,
                    max_tool_calls=100,
                    max_context_characters=100_000,
                    max_output_tokens=3_000,
                    provider_rate_limits=no_provider_quota,
                ),
            ),
        ),
        tracing_backend=Tracing(),
    )


def run(
    tools,
    model,
    coordinator="modularity",
    investigator="architecture_boundary",
    *,
    use_selection=True,
    selection=None,
):
    request = MaintainabilityRequest(
        objective="Inspeccionar la mantenibilidad de parceldesk.",
        targets=["src"],
        constraints=["No modificar archivos."],
        documented_architecture=packaged_documentary_context(tools),
        maintainability_selection=(
            selection
            if selection is not None
            else {
                coordinator: list(investigator)
                if isinstance(investigator, (list, tuple))
                else [investigator]
            }
        )
        if use_selection or selection is not None
        else None,
    )
    return asyncio.run(manager(model).run(tools, request))


GENERATED_ID = re.compile(r"(?i)\b[a-z][a-z_-]*[-:_][0-9a-f]{12,}\b")


def normalize(value):
    """Los IDs de invocación/herramienta se generan por ejecución, no son contrato."""
    if isinstance(value, dict):
        return {key: normalize(item) for key, item in value.items()}
    if isinstance(value, list):
        return [normalize(item) for item in value]
    if isinstance(value, str):
        if re.fullmatch(r"[0-9a-f]{32,}", value):
            return "<id>"
        return GENERATED_ID.sub("<id>", value)
    return value


def projection(result):
    """Compare el comportamiento del agente, no IDs ni tiempos de ejecución."""
    return normalize(
        {
            "status": result.status,
            "termination_reason": result.termination_reason,
            "node_transitions": result.node_transitions,
            "objective": result.objective,
            "targets": result.targets,
            "assignments": [
                item.model_dump(mode="json") for item in result.plan.assignments
            ]
            if result.plan
            else None,
            "coordinator_statuses": [
                item.status for item in result.coordinator_results
            ],
            "findings": sorted(
                json.dumps(value.payload, sort_keys=True, ensure_ascii=False)
                for value in result.findings.values()
            ),
            "evidence": sorted(result.evidence),
            "coverage": result.coverage.model_dump(mode="json"),
            "limitations": result.limitations,
            "consumption": result.consumption.model_dump(mode="json"),
        }
    )
