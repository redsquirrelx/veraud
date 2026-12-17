"""Auditoría conjunta: Seguridad + Adecuación Funcional en el mismo pipeline.

Seguridad es el único otro agente que puede ejecutarse sin red ni LLM (usa
escáneres estáticos). Mantenibilidad necesita un LLM en todas sus etapas, por
lo que queda fuera de estas pruebas (ver README.md).
"""

from __future__ import annotations

import base64

from conftest import functional_output, run_quality_audit


def test_security_and_functional_adequacy_share_one_consolidated_report(audit_workspace):
    """Con los atributos security y functional_adequacy, el orquestador ejecuta ambos agentes sobre la misma revisión, publica una evaluación por agente y genera un único informe que valida contra SoftwareAuditReport; ningún agente invoca el LLM."""
    from server.reporting.schemas import SoftwareAuditReport

    payload = run_quality_audit(audit_workspace, ["security", "functional_adequacy"])

    assert payload["attributes"] == ["security", "functional_adequacy"]
    assert payload["error_detail"] is None
    audit_workspace.model.ainvoke.assert_not_awaited()
    assessments = {item["agent_id"]: item for item in payload["blackboard"]["assessments"]}
    assert set(assessments) == {"security", "functional_adequacy"}
    assert assessments["security"]["status"] == "completed"
    assert {item["quality_attribute"] for item in assessments.values()} == {"security", "functional_adequacy"}
    snapshots = {item["snapshot_hash"] for item in assessments.values()}
    assert len(snapshots) == 1, "Ambos agentes deben auditar la misma revisión"

    SoftwareAuditReport.model_validate(payload["report"])
    assert any(item["quality_attribute"] == "functional_adequacy"
               for item in payload["report"]["quality_results"]["findings"])
    assert payload["report"]["identification"]["revisions"][0]["commit"] == audit_workspace.commit
    assert base64.b64decode(payload["docx_base64"]).startswith(b"PK")


def test_functional_result_does_not_depend_on_the_other_agents(audit_workspace):
    """La salida de FunctionalAdequacyAgent es idéntica cuando se ejecuta solo y cuando comparte la auditoría con Seguridad."""
    alone = run_quality_audit(audit_workspace, ["functional_adequacy"])
    joint = run_quality_audit(audit_workspace, ["security", "functional_adequacy"])

    assert functional_output(alone) == functional_output(joint)
