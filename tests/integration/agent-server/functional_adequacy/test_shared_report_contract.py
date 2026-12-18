"""Salida de Adecuación Funcional homogénea para el sistema compartido de reportes.

Los dos modos (con requisitos y exploratorio) publican severidad, estado de
validación y las mismas claves comunes en ``Finding.details``.
"""

from __future__ import annotations

from conftest import functional_output, run_quality_audit

COMMON_KEYS = {"quality_attribute", "subcharacteristic", "audit_mode", "functional_status", "severity_basis",
               "validation_status", "documentary_references", "limitations"}
SHARED_SEVERITY = {"alta": "high", "media": "medium", "baja": "low", "informativa": "info"}
REQUIREMENT_SEVERITY = {"no_cumple": "alta", "evidencia_insuficiente": "media", "cumple": "informativa"}
EXPLORATORY_SEVERITY = {"no_verificado": "media", "probable": "baja", "confirmado": "informativa"}


def _published(payload: dict) -> list[dict]:
    return [item for item in payload["blackboard"]["findings"] if item["agent_id"] == "functional_adequacy"]


def test_requirement_findings_carry_severity_and_real_validation_status(audit_workspace):
    """Con requisitos, cada hallazgo publica la severidad de su estado (no_cumple→high, evidencia_insuficiente→medium, cumple→info) y solo un 'cumple' con evidencia queda como source_backed; el informe ya no los muestra como severidad indeterminada."""
    payload = run_quality_audit(audit_workspace, ["functional_adequacy"])
    published = _published(payload)
    assert published

    for finding in published:
        status = finding["details"]["functional_requirement"]["status"]
        assert set(finding["details"]) >= COMMON_KEYS | {"functional_requirement"}
        assert finding["details"]["audit_mode"] == "requirements_based"
        assert finding["details"]["functional_status"] == status
        assert finding["details"]["severity_basis"] == REQUIREMENT_SEVERITY[status]
        assert finding["severity"] == SHARED_SEVERITY[REQUIREMENT_SEVERITY[status]]
        expected = "source_backed" if status == "cumple" and finding["evidence_ids"] else "insufficient_evidence"
        assert finding["details"]["validation_status"] == expected
    statuses = {item["details"]["functional_status"] for item in published}
    assert statuses == {"cumple", "no_cumple", "evidencia_insuficiente"}

    report = [item for item in payload["report"]["quality_results"]["findings"]
              if item["quality_attribute"] == "functional_adequacy"]
    assert all(item["severity"] in {"high", "medium", "info"} for item in report)


def test_exploratory_findings_share_the_same_detail_keys_and_severity_scale(audit_workspace):
    """Sin requisitos, los hallazgos exploratorios publican las mismas claves comunes, su severidad (no_verificado→medium, probable→low, confirmado→info) y source_backed solo para 'confirmado' con evidencia."""
    payload = run_quality_audit(audit_workspace, ["functional_adequacy"], with_requirements=False)
    assert functional_output(payload)["audit_mode"] == "exploratory"
    published = _published(payload)
    assert published

    for finding in published:
        classification = finding["details"]["functional_finding"]["classification"]
        assert set(finding["details"]) >= COMMON_KEYS | {"functional_finding"}
        assert finding["details"]["audit_mode"] == "exploratory"
        assert finding["details"]["functional_status"] == classification
        assert finding["details"]["severity_basis"] == EXPLORATORY_SEVERITY[classification]
        assert finding["severity"] == SHARED_SEVERITY[EXPLORATORY_SEVERITY[classification]]
        expected = "source_backed" if classification == "confirmado" and finding["evidence_ids"] else "insufficient_evidence"
        assert finding["details"]["validation_status"] == expected


def test_every_exploratory_finding_publishes_file_and_line_evidence(audit_workspace):
    """Sin requisitos, todos los hallazgos exploratorios (también los de puntos de entrada de paquete) publican evidencia con archivo y líneas, y su contenido es exactamente ese rango del commit auditado."""
    payload = run_quality_audit(audit_workspace, ["functional_adequacy"], with_requirements=False)
    evidence = {item["id"]: item for item in payload["blackboard"]["evidence"]}
    published = _published(payload)
    assert any(item["local_id"].startswith("entrypoint:") for item in published)

    for finding in published:
        assert finding["evidence_ids"], finding["local_id"]
        for evidence_id in finding["evidence_ids"]:
            item = evidence[evidence_id]
            assert item["start_line"] and item["end_line"]
            lines = (audit_workspace.root / item["source"]).read_text(encoding="utf-8").splitlines()
            assert item["content"] == "\n".join(lines[item["start_line"] - 1:item["end_line"]])


def test_published_evidence_declares_its_role(audit_workspace):
    """Cada evidencia publicada declara su papel (implementation / test / documentation) según la ruta: el código del paquete es implementación y las pruebas del fixture nunca sostienen un requisito; el mismo papel aparece en la salida del agente."""
    payload = run_quality_audit(audit_workspace, ["functional_adequacy"])
    evidence = [item for item in payload["blackboard"]["evidence"] if item["agent_id"] == "functional_adequacy"]
    assert evidence

    for item in evidence:
        expected = "test" if item["source"].startswith("tests/") else "implementation"
        assert item["details"]["evidence_role"] == expected, item["source"]
    assert all(item["details"]["evidence_role"] != "test" for item in evidence)

    roles = {item["details"]["fragment_id"]: item["details"]["evidence_role"] for item in evidence}
    for result in functional_output(payload)["results"]:
        for reference in result["evidence"]:
            assert reference["evidence_role"] == roles[reference["fragment_id"]]


def test_fragment_limit_is_configurable_in_the_shared_audit(audit_workspace):
    """functional_config.max_fragments llega al agente en la auditoría compartida: con un límite menor que el código disponible, el agente recibe ese número de fragmentos y la auditoría declara la limitación y queda parcial."""
    payload = run_quality_audit(audit_workspace, ["functional_adequacy"], functional_config={"max_fragments": 2})

    assessment = next(item for item in payload["blackboard"]["assessments"] if item["agent_id"] == "functional_adequacy")
    assert assessment["status"] == "partial"
    assert any("límite de fragmentos" in item for item in assessment["limitations"])
    cited = {evidence["fragment_id"] for result in functional_output(payload)["results"] for evidence in result["evidence"]}
    assert 0 < len(cited) <= 2
