"""Utilidades comunes de las pruebas de caja blanca del agent-server."""

from server.agents.security.schemas import Finding


def security_finding(rule_id: str, line: int = 1, file_path: str = "app.py") -> Finding:
    """Hallazgo mínimo del contrato de seguridad (dataclass Finding)."""
    return Finding(finding_id="WB-0001", file_path=file_path, line_number=line, rule_id=rule_id,
                   rule_name=rule_id, severity="HIGH", category="test", owasp_category="test",
                   snippet="", matched_text="")
