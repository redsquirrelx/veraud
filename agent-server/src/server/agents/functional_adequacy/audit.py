"""Repository-backed functional audit using the existing agent and report contracts."""

import hashlib
from collections import Counter
from types import SimpleNamespace
from typing import get_args

from pydantic import BaseModel, ValidationError
from pydantic_core import ErrorType

from config.agents.model import AgentSettings

from ...blackboard.models import Assessment, Evidence, Finding
from ...blackboard.publication import Publication
from ...config.logs import get_logger
from ...runtimes.coordination.schemas import Consumption
from ...runtimes.invocation_reporting import report_invocation_phase
from ...runtimes.repository.budgeted_model import BudgetedModel
from . import schemas
from .agent import FunctionalAdequacyAgent
from .finding_details import (
    common_details,
    documentary_references,
    exploratory_details,
    exploratory_severity,
    requirement_details,
    requirement_severity,
    validation_status,
)
from .repository_adapter import prepare_snapshot_input

logger = get_logger("functional-adequacy-audit")


def _log_validation_error(error):
    """Log contract metadata only: never rejected inputs, messages or context."""
    contracts = {name: value for name, value in vars(schemas).items()
        if isinstance(value, type) and issubclass(value, BaseModel) and value is not BaseModel}
    contracts.update({contract.__name__: contract for contract in (Assessment, Evidence, Finding, AgentSettings)})
    contract = contracts.get(error.title)
    allowed_fields = set()
    if contract is not None:
        schema = contract.model_json_schema()
        allowed_fields.update(schema.get("properties", {}))
        for definition in schema.get("$defs", {}).values():
            allowed_fields.update(definition.get("properties", {}))
    diagnostics = []
    for item in error.errors(include_input=False, include_context=False, include_url=False)[:6]:
        location = ".".join(str(part) if isinstance(part, int) or part in allowed_fields else "<field>"
            for part in item["loc"]) or "response"
        kind = item["type"] if item["type"] in get_args(ErrorType) else "validation_error"
        diagnostics.append(f"{location}: {kind}")
    logger.error("Functional adequacy contract validation failed: schema=%s; errors=%d; %s",
        contract.__name__ if contract is not None else "<unknown>", error.error_count(), "; ".join(diagnostics))


async def run_functional_audit(snapshot, requirements, limits, model, board, identity, tokens, timing):
    try:
        return await _run_functional_audit(snapshot, requirements, limits, model, board, identity, tokens, timing)
    except ValidationError as error:
        _log_validation_error(error)
        raise


async def _run_functional_audit(snapshot, requirements, limits, model, board, identity, tokens, timing):
    await report_invocation_phase("prepare")
    prepared = prepare_snapshot_input(snapshot, requirements, limits.max_fragments)
    fragments = prepared.code_fragments
    managed = BudgetedModel(model, limits, tokens, timing) if requirements else None
    agent = FunctionalAdequacyAgent(AgentSettings(agent_id="functional_adequacy", timeout_seconds=limits.timeout_seconds),
        SimpleNamespace(generate=managed.call, settings=SimpleNamespace(
            provider=getattr(model, "_llm_type", "managed"), name=getattr(model, "model_name", "functional_adequacy")))
        if managed is not None else None, config=limits)
    output = await agent.run(prepared)
    if output.audit_mode == "exploratory":
        return _publish_exploratory(snapshot, prepared, output, board, identity, tokens, limits.max_fragments)
    publication = Publication(board, "functional_adequacy", identity=identity)
    fragment_index = {fragment.fragment_id: fragment for fragment in fragments}
    files = {source.path: source for source in snapshot.files}
    evidence_by_fragment = {}
    findings = []
    limitations = ["Evaluación semántica de los requisitos suministrados; no ejecuta pruebas funcionales ni confirma por sí sola cumplimiento o incumplimiento.",
        *output.limitations]
    if len(fragments) >= limits.max_fragments:
        limitations.append("La selección alcanzó el límite de fragmentos; puede existir código relevante fuera del alcance.")
    for result in output.results:
        evidence_ids = []
        for reference in result.evidence:
            fragment = fragment_index.get(reference.fragment_id)
            if fragment is None:
                continue
            if fragment.fragment_id not in evidence_by_fragment:
                path, lines = fragment.file_path.rsplit(":", 1)
                start, end = (int(value) for value in lines.split("-"))
                source = files[path]
                evidence = Evidence(id=publication.record_id("evidence", fragment.fragment_id),
                    agent_id="functional_adequacy", run_id=identity.run_id, invocation_id=identity.invocation_id,
                    kind="source", source=path, content=fragment.code, snapshot_hash=snapshot.repository.snapshot_hash,
                    commit=snapshot.repository.commit, file_id=source.id,
                    content_hash=hashlib.sha256(fragment.code.encode()).hexdigest(), tool_call_id="functional-retrieval",
                    start_line=start, end_line=end,
                    details={"fragment_id": fragment.fragment_id, "evidence_role": reference.evidence_role})
                board.publish_evidence(evidence)
                evidence_by_fragment[fragment.fragment_id] = evidence.id
            evidence_ids.append(evidence_by_fragment[fragment.fragment_id])
        impact, recommendation = requirement_details(result)
        references = documentary_references(
            [reference for reference in prepared.repository_context.document_references
                if reference.requirement_id == result.requirement_id], files)
        severity_label, severity = requirement_severity(result.status)
        details = common_details("requirements_based", "functional_correctness", result.status, severity_label,
            validation_status(result.status == "cumple", evidence_ids), references, limitations)
        finding = Finding(id=publication.record_id("finding", result.requirement_id), agent_id="functional_adequacy",
            run_id=identity.run_id, invocation_id=identity.invocation_id, local_id=result.requirement_id,
            title=f"{result.requirement_id}: {result.status}", description=result.description,
            kind="design_observation", criterion_id=result.requirement_id,
            criterion={"id": result.requirement_id, "description": result.description,
                "origin": "explicit", "provenance": "Requisito funcional suministrado por el usuario."},
            components=tuple(dict.fromkeys(reference.file_path for reference in result.evidence)) or ("repository",),
            justification=result.justification, modularity_impact=impact, recommendation=recommendation,
            severity=severity, evidence_ids=tuple(evidence_ids),
            details={**details, "functional_requirement": result.model_dump(mode="json")})
        board.publish_finding(finding)
        findings.append(finding.id)
    incomplete = any(item.status == "evidencia_insuficiente" for item in output.results) or len(fragments) >= limits.max_fragments
    status = "partial" if incomplete else "completed"
    board.publish_assessment(Assessment(agent_id="functional_adequacy", run_id=identity.run_id,
        invocation_id=identity.invocation_id, repository_id=snapshot.repository.name,
        snapshot_hash=snapshot.repository.snapshot_hash, commit=snapshot.repository.commit,
        objective="Contrastar los requisitos funcionales suministrados con el código de la revisión seleccionada.",
        quality_attribute="functional_adequacy", status=status,
        termination_reason="incomplete_evidence" if incomplete else "requirements_evaluated",
        summary=f"{output.fulfilled_requirements}/{output.total_requirements} requisitos clasificados como cumple ({output.score}%). "
            "El porcentaje se limita a los requisitos suministrados y no representa la calidad global del proyecto.",
        finding_ids=tuple(findings), evidence_ids=tuple(evidence_by_fragment.values()), limitations=tuple(limitations),
        consumption=Consumption(model_calls=managed.attempts, accounted_tokens=tokens.used, estimated_tokens=tokens.estimated),
        details={"quality_attribute": "functional_adequacy", "functional_output": output.model_dump(mode="json")}))
    return SimpleNamespace(status=status)


def _source_range(source, start_line, end_line):
    """Líneas citadas del archivo retenido, para evidencias con rango pero sin fragmento."""
    if source is None or not source.content or start_line is None:
        return None
    lines = source.content.splitlines()
    end_line = end_line or start_line
    if not 1 <= start_line <= end_line <= len(lines):
        return None
    return "\n".join(lines[start_line - 1:end_line])


def _publish_exploratory(snapshot, prepared, output, board, identity, tokens, max_fragments):
    """Translate agent-owned output to main's existing evidence/report contracts."""
    publication = Publication(board, "functional_adequacy", identity=identity)
    files = {source.path: source for source in snapshot.files}
    evidence_index = {}
    findings = []
    limitations = list(output.limitations)
    truncated = len(prepared.code_fragments) >= max_fragments
    if truncated:
        limitations.append("La selección alcanzó el límite de fragmentos; puede existir código relevante fuera del alcance.")
    subcharacteristics = {"completitud": "functional_completeness", "correccion": "functional_correctness",
        "pertinencia": "functional_appropriateness"}
    capabilities = {item.capability_id: item for item in output.capabilities}
    for result in output.findings:
        evidence_ids = []
        for reference in result.evidence:
            source = files.get(reference.file_path)
            content = reference.snippet or _source_range(source, reference.start_line, reference.end_line)
            if source is None or not content:
                continue
            key = (reference.file_path, reference.start_line, reference.end_line, reference.symbol)
            if key not in evidence_index:
                evidence = Evidence(id=publication.record_id("evidence", repr(key)),
                    agent_id="functional_adequacy", run_id=identity.run_id, invocation_id=identity.invocation_id,
                    kind="source", source=reference.file_path, content=content,
                    snapshot_hash=snapshot.repository.snapshot_hash, commit=snapshot.repository.commit, file_id=source.id,
                    content_hash=hashlib.sha256(content.encode()).hexdigest(), tool_call_id="functional-exploration",
                    start_line=reference.start_line,
                    end_line=(reference.start_line + len(content.splitlines()) - 1)
                    if reference.start_line is not None else None,
                    details={"fragment_id": reference.fragment_id, "symbol": reference.symbol,
                        "evidence_role": reference.evidence_role})
                board.publish_evidence(evidence)
                evidence_index[key] = evidence.id
            evidence_ids.append(evidence_index[key])
        impact, recommendation = exploratory_details(result, capabilities.get(result.capability_id))
        references = documentary_references(result.document_references, files)
        severity_label, severity = exploratory_severity(result.classification)
        details = common_details("exploratory", subcharacteristics[result.attribute], result.classification,
            severity_label, validation_status(result.classification == "confirmado", evidence_ids), references,
            limitations)
        finding = Finding(id=publication.record_id("finding", result.finding_id), agent_id="functional_adequacy",
            run_id=identity.run_id, invocation_id=identity.invocation_id, local_id=result.finding_id,
            title=f"{result.capability_name}: {result.attribute} ({result.classification})",
            description=result.justification, kind="design_observation", criterion_id=result.attribute,
            criterion={"id": result.attribute, "description": result.criteria, "origin": "inferred",
                "provenance": "Indicador estático exploratorio; no es un requisito suministrado."},
            components=tuple(dict.fromkeys(reference.file_path for reference in result.evidence)) or ("repository",),
            justification=result.justification, modularity_impact=impact, recommendation=recommendation,
            severity=severity, evidence_ids=tuple(evidence_ids),
            details={**details, "functional_finding": result.model_dump(mode="json")})
        board.publish_finding(finding)
        findings.append(finding.id)
    classifications = Counter(item.classification for item in output.findings)
    limitations.append(
        "Clasificaciones estáticas conservadas: "
        f"{classifications.get('confirmado', 0)} confirmadas, "
        f"{classifications.get('probable', 0)} probables y "
        f"{classifications.get('no_verificado', 0)} no verificadas; "
        "las no verificadas no se elevan a hallazgos confirmados."
    )
    incomplete = (not output.capabilities or not evidence_index or truncated
        or bool(prepared.repository_context.analysis_issues))
    status = "partial" if incomplete else "completed"
    board.publish_assessment(Assessment(agent_id="functional_adequacy", run_id=identity.run_id,
        invocation_id=identity.invocation_id, repository_id=snapshot.repository.name,
        snapshot_hash=snapshot.repository.snapshot_hash, commit=snapshot.repository.commit,
        objective="Explorar las capacidades funcionales de la revisión seleccionada sin requisitos explícitos.",
        quality_attribute="functional_adequacy", status=status,
        termination_reason="incomplete_evidence" if incomplete else "capabilities_evaluated",
        summary=f"Auditoría exploratoria: {len(output.capabilities)} capacidades y {len(output.findings)} hallazgos estáticos. "
            "Sin requisitos no se calcula un porcentaje de cumplimiento ni de cobertura.",
        finding_ids=tuple(findings), evidence_ids=tuple(evidence_index.values()), limitations=tuple(limitations),
        consumption=Consumption(model_calls=0, accounted_tokens=tokens.used, estimated_tokens=tokens.estimated),
        details={"quality_attribute": "functional_adequacy", "functional_output": output.model_dump(mode="json")}))
    return SimpleNamespace(status=status)
