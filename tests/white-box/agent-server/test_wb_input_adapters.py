"""Caja blanca · Adaptadores de entrada de FindingTestGeneration y TestabilityProbe.

Funciones:
- finding_test_generation.input_adapter.parse_audit_payload  (V(G) = 11)
- testability_probe.input_adapter.parse_probe_payload          (V(G) = 9)
"""

import copy
from pathlib import Path

import pytest

from server.agents.finding_test_generation.input_adapter import parse_audit_payload
from server.agents.testability_probe.input_adapter import parse_probe_payload

COMMIT = "a" * 40


def audit_finding(identifier="F1", technical="T1", **extra):
    finding = {"id": identifier, "title": "Hallazgo", "criterion": {"id": "C1"}, "components": ["src/app.py"],
               "evidence_ids": ["E1"], "justification": "Motivo",
               "technical_details": {"id": technical, "documentary_references": []}}
    finding.update(extra)
    return finding


def audit(*findings, commit=COMMIT):
    return {"auditId": 1, "commitHash": commit, "findings": list(findings) or [audit_finding()]}


# ============================================================== parse_audit_payload

class TestParseAuditPayload:
    def test_c1_no_es_objeto(self):
        """C1: entrada que no es dict → error y documento None."""
        document, diagnostics = parse_audit_payload(["no", "dict"])
        assert document is None and "JSON object" in diagnostics.errors[0]

    def test_c2_esquema_invalido(self):
        """C2: falta commitHash → ValidationError traducido a un único error legible."""
        document, diagnostics = parse_audit_payload({"auditId": 1})
        assert document is None and diagnostics.errors[0].startswith("Invalid audit export")

    @pytest.mark.parametrize("commit", ["abc123", "g" * 40, "a" * 41], ids=["corto", "no_hex", "largo"])
    def test_c3_commit_invalido(self, commit):
        """C3: commit que no es hexadecimal de 40 caracteres (valores límite 39/41 y no hex)."""
        document, diagnostics = parse_audit_payload(audit(commit=commit))
        assert document is None and "40-character" in diagnostics.errors[0]

    def test_c4_documento_valido_sin_avisos(self):
        """C4: camino feliz; solo la limitación informativa de evidencias no embebidas."""
        document, diagnostics = parse_audit_payload(audit())
        assert document is not None and diagnostics.ok and not diagnostics.warnings
        assert len(diagnostics.limitations) == 1

    def test_c5_identificadores_duplicados(self):
        """C5: id repetido → error; technical_details.id repetido → aviso."""
        _, diagnostics = parse_audit_payload(audit(audit_finding("F1", "T1"), audit_finding("F1", "T1")))
        assert any("Duplicate finding id" in e for e in diagnostics.errors)
        assert any("Duplicate technical_details id" in w for w in diagnostics.warnings)

    def test_c6_estado_de_verificacion_inesperado(self):
        """C6: verification_status fuera del conjunto conocido → aviso, se conserva tal cual."""
        document, diagnostics = parse_audit_payload(audit(audit_finding(verification_status="raro")))
        assert document.findings[0].verification_status == "raro"
        assert any("unexpected verification_status" in w for w in diagnostics.warnings)

    @pytest.mark.parametrize(("reference_commit", "warned"), [
        ("b" * 40, True), (COMMIT.upper(), False), (None, False),
    ], ids=["otro_commit", "mismo_commit_mayusculas", "sin_commit"])
    def test_c7_referencia_documental_fijada(self, reference_commit, warned):
        """C7: referencia fijada a otro commit → aviso; comparación sin distinguir mayúsculas."""
        finding = audit_finding()
        finding["technical_details"]["documentary_references"] = [
            {"document_claim_id": "D1", "commit": reference_commit}]
        _, diagnostics = parse_audit_payload(audit(finding))
        assert any("pinned to commit" in w for w in diagnostics.warnings) is warned

    def test_c8_reporte_de_hallazgo_incompleto(self):
        """C8: _finding_report: sin componentes → error; sin evidencias/justificación → avisos."""
        _, diagnostics = parse_audit_payload(audit(audit_finding(components=[], evidence_ids=[], justification=" ")))
        assert any("'components' is empty" in e for e in diagnostics.errors)
        assert any("no evidence_ids" in w for w in diagnostics.warnings)
        assert any("empty justification" in w for w in diagnostics.warnings)


# ============================================================== parse_probe_payload

PROBE = {"repository_id": "repo", "commit": COMMIT,
         "findings": [{"id": "P1", "components": ["src/a.py"], "evidence_ids": ["E1"],
                       "justification": "Motivo", "recommendation": "Aislar"}]}


def probe(**changes):
    payload = copy.deepcopy(PROBE)
    payload.update(changes)
    return payload


class TestParseProbePayload:
    def test_c1_no_es_objeto(self):
        """C1: entrada que no es dict."""
        assert parse_probe_payload("texto")[0] is None

    def test_c2_sin_lista_de_hallazgos(self):
        """C2: falta la clave 'findings'."""
        document, diagnostics = parse_probe_payload({"repository_id": "repo"})
        assert document is None and "no 'findings' list" in diagnostics.errors[0]

    def test_c3_export_de_auditoria_equivocado(self):
        """C3: tiene auditId y no repository_id → se reconoce como export de auditoría."""
        document, diagnostics = parse_probe_payload({"auditId": 1, "findings": []})
        assert document is None and "audit-export" in diagnostics.errors[0]

    def test_c4_esquema_invalido(self):
        """C4: findings no es una lista de objetos → ValidationError."""
        document, diagnostics = parse_probe_payload(probe(findings="x"))
        assert document is None and diagnostics.errors[0].startswith("Invalid findings document")

    @pytest.mark.parametrize(("commit", "message"), [
        ("", "No commit"), ("123", "not a 40-character"), (COMMIT, None),
    ], ids=["c5_sin_commit", "c6_commit_invalido", "c7_commit_valido"])
    def test_c5_c7_commit(self, commit, message):
        """C5–C7: las tres ramas de validación del commit (avisos, no errores)."""
        document, diagnostics = parse_probe_payload(probe(commit=commit))
        assert document is not None and diagnostics.ok
        commit_warnings = [w for w in diagnostics.warnings if "commit" in w]
        assert (message in commit_warnings[0]) if message else not commit_warnings

    def test_c9_hallazgo_sin_componentes(self):
        """C9: _finding_report: componentes vacíos → error; sin evidencias → limitación."""
        finding = {"id": "P2", "components": []}
        _, diagnostics = parse_probe_payload(probe(findings=[finding]))
        assert any("'components' is empty" in e for e in diagnostics.errors)
        assert any("no embedded evidence" in item for item in diagnostics.limitations)

    def test_c8_duplicados_y_ruta_absoluta(self):
        """C8: id duplicado → error; componente con ruta absoluta → aviso."""
        finding = {**PROBE["findings"][0], "components": [str(Path.cwd() / "etc" / "app.py")]}
        _, diagnostics = parse_probe_payload(probe(findings=[finding, finding]))
        assert any("Duplicate finding id" in e for e in diagnostics.errors)
        assert any("absolute component path" in w for w in diagnostics.warnings)
