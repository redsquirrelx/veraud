"""Evidencia reproducible de cómo se detectó una vulnerabilidad.

Para cada hallazgo de SAST o SCA genera un pytest que vuelve a aplicar, sobre el
archivo real, la misma regla del escáner que produjo el hallazgo. La prueba PASA
cuando la detección se reproduce. Los secretos se fundamentan con su propia prueba de
caja negra (ver test_generation); las líneas mostradas se redactan.
"""

import re
from dataclasses import dataclass

from ..sast_scanner.agent import SAST_RULES
from ..sca_dependency.agent import VULN_DEPS
from ..secret_scanner.agent import SECRET_PATTERNS

_RULES = {rule["id"]: ("SAST", rule["name"], rule["regex"]) for rule in SAST_RULES}
_DEPENDENCIES = {dep["cve"]: dep for dep in VULN_DEPS}


@dataclass
class DetectionEvidence:
    scanner: str
    rule_id: str
    rule_name: str
    pattern: str
    line_number: int | None
    line: str          # línea detectada, con credenciales redactadas
    target: str
    code: str          # pytest que reproduce la detección


def redact(text: str) -> str:
    for pattern in SECRET_PATTERNS:
        text = re.sub(pattern["regex"], "[CREDENCIAL REDACTADA]", text)
    return text


REGEX_TEMPLATE = '''"""Reproducción de la detección {scanner} · regla {rule_id} ({rule_name}).

Hallazgo: {finding_id} · {target}:{line_number}
Línea detectada: {line}
Resultado: PASA = la regla del escáner vuelve a detectar la vulnerabilidad en esa línea.
"""
import re
from pathlib import Path

import pytest

TARGET = Path(__file__).resolve().parent.parent / "target" / {target!r}
RULE_ID = {rule_id!r}
PATTERN = {pattern!r}
LINE = {line_number}


def test_reproduce_deteccion():
    lines = TARGET.read_text(encoding="utf-8", errors="ignore").splitlines()
    if LINE > len(lines):
        pytest.fail(f"La línea {{LINE}} ya no existe en el archivo.")
    # Mismo criterio que el escáner: la línea sin espacios iniciales/finales.
    if re.search(PATTERN, lines[LINE - 1].strip()) is None:
        pytest.fail(f"La regla {{RULE_ID}} ya no coincide en la línea {{LINE}}.")
'''

SCA_TEMPLATE = '''"""Reproducción de la detección SCA · {rule_id} ({rule_name}).

Hallazgo: {finding_id} · {target}
Criterio del escáner: el manifiesto declara la dependencia {package!r}, catalogada con {rule_id}.
Resultado: PASA = el manifiesto sigue declarando la dependencia catalogada.
"""
from pathlib import Path

import pytest

TARGET = Path(__file__).resolve().parent.parent / "target" / {target!r}
PACKAGE = {package!r}


def test_reproduce_deteccion():
    if PACKAGE not in TARGET.read_text(encoding="utf-8"):
        pytest.fail(f"El manifiesto ya no declara {{PACKAGE}}.")
'''


def _locate(pattern: str, lines: list[str], finding) -> int | None:
    """Línea donde la regla coincide hoy: la original, la del mismo fragmento o la más cercana."""
    matches = [number for number, text in enumerate(lines, 1) if re.search(pattern, text.strip())]
    if not matches:
        return None
    if finding.line_number in matches:
        return finding.line_number
    snippet = redact(finding.snippet or "").strip()
    same = [n for n in matches if redact(lines[n - 1].strip()) == snippet]
    return (same or sorted(matches, key=lambda n: abs(n - finding.line_number)))[0]


def build_detection(finding, source_text: str, target: str) -> DetectionEvidence | None:
    """Evidencia de detección del hallazgo, o None si la regla no es de un escáner conocido."""
    if finding.rule_id in _DEPENDENCIES:
        package = _DEPENDENCIES[finding.rule_id]["name"]
        line_number = next((n for n, text in enumerate(source_text.splitlines(), 1) if package in text), None)
        line = source_text.splitlines()[line_number - 1].strip() if line_number else ""
        code = SCA_TEMPLATE.format(rule_id=finding.rule_id, rule_name=finding.rule_name, finding_id=finding.finding_id,
                                   target=target, package=package)
        return DetectionEvidence("SCA", finding.rule_id, finding.rule_name, f"dependencia '{package}' catalogada",
                                 line_number, line, target, code)
    if finding.rule_id not in _RULES:
        return None
    scanner, name, pattern = _RULES[finding.rule_id]
    lines = source_text.splitlines()
    line_number = _locate(pattern, lines, finding)
    if line_number is None:
        return None
    line = redact(lines[line_number - 1].strip())
    code = REGEX_TEMPLATE.format(scanner=scanner, rule_id=finding.rule_id, rule_name=name, finding_id=finding.finding_id,
                                 target=target, line_number=line_number, line=line.replace('"""', "'''"),
                                 pattern=pattern)
    return DetectionEvidence(scanner, finding.rule_id, name, pattern, line_number, line, target, code)
