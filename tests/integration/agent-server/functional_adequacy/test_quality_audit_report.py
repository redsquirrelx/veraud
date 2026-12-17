"""Orquestador ``quality-audit`` -> FunctionalAdequacyAgent (verificador determinista) -> reporte consolidado.

Es el flujo que usa la aplicación: el pipeline analiza el checkout, ejecuta el
agente con los requisitos, publica en el blackboard y genera el informe
``SoftwareAuditReport`` y su DOCX.
"""

from __future__ import annotations

import base64
import re

from conftest import functional_output as agent_output
from conftest import load_ground_truth, load_requirements, run_quality_audit

STATUS_TO_LABEL = {"cumple": "implementado", "evidencia_insuficiente": "parcial", "no_cumple": "no_implementado"}

# Campos que identifican la ejecución (UUID aleatorio o reloj), no su contenido.
VOLATILE_KEYS = {
    "run_id", "invocation_id", "audit_id", "created_at", "executed_at", "issued_at", "generated_at",
    "last_progress_at", "active_seconds_remaining", "wall_seconds_remaining", "view_url",
    "execution_started_at", "manager_invocation_id",
}


def _functional_findings(payload: dict) -> list[dict]:
    return [item for item in payload["report"]["quality_results"]["findings"]
            if item["quality_attribute"] == "functional_adequacy"]


def test_orchestrator_runs_the_agent_and_consolidates_its_results_in_the_report(audit_workspace):
    """El pipeline quality-audit ejecuta FunctionalAdequacyAgent con verificador determinista, sin llamar al LLM, y el informe consolidado contiene un hallazgo por requisito con la clasificación esperada por el ground truth del fixture."""
    payload = run_quality_audit(audit_workspace, ["functional_adequacy"])

    assert payload["attributes"] == ["functional_adequacy"]
    assert payload["error_detail"] is None
    audit_workspace.model.ainvoke.assert_not_awaited()

    output = agent_output(payload)
    assert output["audit_mode"] == "requirements_based"
    predicted = {item["requirement_id"]: STATUS_TO_LABEL[item["status"]] for item in output["results"]}
    assert predicted == load_ground_truth()

    findings = _functional_findings(payload)
    assert sorted(item["criterion"]["id"] for item in findings) == sorted(r["requirement_id"] for r in load_requirements())
    for item in findings:
        status = next(r["status"] for r in output["results"] if r["requirement_id"] == item["criterion"]["id"])
        assert item["title"] == f"{item['criterion']['id']}: {status}"
        assert item["verification_status"] != "verified"
    assert payload["report"]["identification"]["revisions"][0]["commit"] == audit_workspace.commit
    assert base64.b64decode(payload["docx_base64"]).startswith(b"PK")


def test_report_and_blackboard_conform_to_the_shared_schemas(audit_workspace):
    """El informe valida contra SoftwareAuditReport y cada hallazgo, evidencia y evaluación del blackboard valida contra los modelos compartidos (todos con extra='forbid')."""
    from server.agents.functional_adequacy.schemas import FunctionalAdequacyOutput
    from server.blackboard.models import Assessment, Evidence, Finding
    from server.reporting.schemas import SoftwareAuditReport

    payload = run_quality_audit(audit_workspace, ["functional_adequacy"])

    SoftwareAuditReport.model_validate(payload["report"])
    for key, contract in (("findings", Finding), ("evidence", Evidence), ("assessments", Assessment)):
        assert payload["blackboard"][key]
        for item in payload["blackboard"][key]:
            contract.model_validate(item)
    FunctionalAdequacyOutput.model_validate(agent_output(payload))


def test_every_functional_finding_has_file_and_line_evidence(audit_workspace):
    """Cada hallazgo funcional del informe referencia evidencias del blackboard con archivo, línea inicial y final; el contenido de la evidencia es exactamente ese rango del archivo en el commit auditado y nunca proviene de pruebas."""
    payload = run_quality_audit(audit_workspace, ["functional_adequacy"])
    evidence = {item["id"]: item for item in payload["blackboard"]["evidence"]}

    findings = _functional_findings(payload)
    assert findings
    for finding in findings:
        assert finding["evidence_ids"], finding["title"]
        for evidence_id in finding["evidence_ids"]:
            item = evidence[evidence_id]
            assert item["agent_id"] == "functional_adequacy"
            assert item["source"] and item["start_line"] and item["end_line"]
            assert not item["source"].startswith("tests/")
            lines = (audit_workspace.root / item["source"]).read_text(encoding="utf-8").splitlines()
            assert 1 <= item["start_line"] <= item["end_line"] <= len(lines)
            assert item["content"] == "\n".join(lines[item["start_line"] - 1:item["end_line"]])


UUID = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")


def _normalized(value):
    """Quita campos volátiles y renombra los UUID de la ejecución en orden de aparición.

    Los IDs de hallazgos y evidencias se derivan del run_id; renombrarlos de
    forma canónica conserva las referencias cruzadas (evidence_ids, finding_ids).
    """
    names: dict[str, str] = {}

    def rename(text: str) -> str:
        return UUID.sub(lambda match: names.setdefault(match.group(0), f"<id-{len(names)}>"), text)

    def walk(item):
        if isinstance(item, dict):
            return {rename(key): walk(item[key]) for key in sorted(item) if key not in VOLATILE_KEYS}
        if isinstance(item, list):
            return [walk(element) for element in item]
        return rename(item) if isinstance(item, str) else item

    return walk(value)


def test_two_orchestrator_runs_produce_the_same_report(audit_workspace):
    """Dos ejecuciones del pipeline sobre el mismo commit producen la misma salida del agente (idéntica) y los mismos hallazgos, evidencias y resultados de calidad del informe, una vez quitadas las marcas de tiempo y renombrados de forma canónica los IDs derivados de cada ejecución."""
    first = run_quality_audit(audit_workspace, ["functional_adequacy"])
    second = run_quality_audit(audit_workspace, ["functional_adequacy"])

    assert agent_output(first) == agent_output(second)

    def comparable(payload):
        return _normalized({
            "findings": payload["blackboard"]["findings"],
            "evidence": payload["blackboard"]["evidence"],
            "quality_results": payload["report"]["quality_results"],
        })

    assert comparable(first) == comparable(second)
