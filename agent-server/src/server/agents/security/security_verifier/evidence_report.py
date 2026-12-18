"""Informe de evidencias de seguridad (Word) para acompañar la auditoría.

Lee el repositorio en modo solo lectura: los escáneres solo leen archivos y las
pruebas se ejecutan sobre copias temporales. El documento fundamenta cada
vulnerabilidad confirmada con el código de la prueba que la encontró:

- SAST y SCA: prueba que reproduce la detección y, si existe plantilla, la prueba
  dinámica (integración o caja negra) que confirma la vulnerabilidad.
- Secretos: prueba de caja negra que importa el módulo con un entorno controlado; la
  credencial nunca se imprime.

Los hallazgos no confirmados se listan sin código.

Uso (desde agent-server/):
    uv run python -m server.agents.security.security_verifier.evidence_report <repositorio> \\
        --salida informe-evidencias-seguridad.docx [--json evidencias.json] [--semilla semilla.json]
"""

import argparse
import json
import sys
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor

from ..sast_scanner.agent import SASTScannerAgent
from ..sca_dependency.agent import SCADependencyAgent
from ..secret_scanner.agent import SecretScannerAgent
from .agent import NOT_VERIFIED, PERSISTS, RESOLVED, SecurityVerifierAgent

EXCLUDED_DIRS = {".git", ".hg", ".svn", "node_modules", ".venv", "venv", "env", "__pycache__", ".mypy_cache",
                 ".pytest_cache", ".ruff_cache", "dist", "build", ".next", ".tox", "site-packages"}
MAX_FILE_BYTES = 1_000_000
MANIFESTS = {"requirements.txt", "package.json"}
STATUS_LABEL = {PERSISTS: "Vulnerabilidad confirmada", RESOLVED: "Resuelto", NOT_VERIFIED: "No verificado"}


# ----------------------------------------------------------------- escaneo (solo lectura)
def repository_files(root: Path):
    for path in sorted(root.rglob("*")):
        if any(part in EXCLUDED_DIRS for part in path.relative_to(root).parts[:-1]):
            continue
        if path.is_file() and not path.is_symlink() and path.stat().st_size <= MAX_FILE_BYTES:
            yield path


def scan_repository(root: Path):
    """Ejecuta SAST, secretos y SCA archivo por archivo; devuelve hallazgos con rutas relativas."""
    sast, secret, sca = SASTScannerAgent(), SecretScannerAgent(), SCADependencyAgent()
    findings = []
    for path in repository_files(root):
        produced = [*sast.scan_path(str(path)), *secret.scan_path(str(path))]
        if path.name in MANIFESTS:
            produced += [f for f in sca.scan_dependencies(str(path.parent)) if Path(f.file_path) == path]
        for finding in produced:
            finding.file_path = path.relative_to(root).as_posix()
        findings.extend(produced)
    for number, finding in enumerate(findings, 1):  # identificadores únicos en todo el repositorio
        finding.finding_id = f"SEC-{number:04d}"
    return findings


# ----------------------------------------------------------------- documento
def _code(doc, text: str):
    paragraph = doc.add_paragraph()
    run = paragraph.add_run(text.rstrip("\n"))
    run.font.name = "Consolas"
    run.font.size = Pt(8)
    run._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), "Consolas")
    properties = paragraph._p.get_or_add_pPr()
    shade = OxmlElement("w:shd")
    shade.set(qn("w:val"), "clear")
    shade.set(qn("w:fill"), "F2F4F8")
    properties.append(shade)
    paragraph.paragraph_format.space_after = Pt(6)


def _fields(doc, rows):
    rows = [(key, value) for key, value in rows if value not in (None, "")]
    table = doc.add_table(rows=0, cols=2)
    table.style = "Table Grid"
    for key, value in rows:
        cells = table.add_row().cells
        cells[0].text, cells[1].text = key, str(value)
        cells[0].paragraphs[0].runs[0].bold = True
    doc.add_paragraph()


def _table(doc, header, rows):
    table = doc.add_table(rows=1, cols=len(header))
    table.style = "Table Grid"
    for cell, name in zip(table.rows[0].cells, header):
        cell.text = name
        cell.paragraphs[0].runs[0].bold = True
    for row in rows:
        for cell, value in zip(table.add_row().cells, row):
            cell.text = str(value)
    doc.add_paragraph()


def _location(review):
    folder, _, name = review["file_path"].rpartition("/")
    return folder or ".", name


def _basis_label(review):
    evidence = review["evidence"]
    test = evidence if evidence.get("method") == "generated_test" else evidence.get("previous") or {}
    labels = []
    if review.get("detection"):
        labels.append(f"Reproducción {review['detection']['scanner']}")
    if test.get("method") == "generated_test":
        labels.append(f"Prueba de {test['test_kind']}")
    return " + ".join(labels) or "Reescaneo del analizador"


def build_document(repository: str, reviews: list[dict], findings_by_id: dict, generated_at: str) -> Document:
    doc = Document()
    doc.styles["Normal"].font.name = "Calibri"
    doc.styles["Normal"].font.size = Pt(10)
    heading = doc.add_heading("Informe de evidencias de seguridad", 0)
    heading.alignment = WD_ALIGN_PARAGRAPH.LEFT
    confirmed = [r for r in reviews if r["status"] == PERSISTS]
    others = [r for r in reviews if r["status"] != PERSISTS]

    _fields(doc, [("Repositorio", repository), ("Generado", generated_at), ("Agente", "SecurityVerifierAgent"),
                  ("Hallazgos analizados", len(reviews)), ("Vulnerabilidades confirmadas", len(confirmed)),
                  ("Resueltos", sum(r["status"] == RESOLVED for r in reviews)),
                  ("No verificados", sum(r["status"] == NOT_VERIFIED for r in reviews))])

    doc.add_heading("1. Metodología", 1)
    for text in (
        ("Detección: SAST por reglas (inyección SQL, deserialización insegura), detección de secretos y SCA de "
         "manifiestos (requirements.txt, package.json)."),
        ("Fundamento: cada vulnerabilidad confirmada se acompaña del código pytest con el que se reprodujo la "
         "detección y, cuando existe plantilla, de la prueba dinámica (integración o caja negra) que ejecuta el "
         "código real y confirma el defecto. Las pruebas se generan con plantillas deterministas, sin modelos."),
        ("Secretos: prueba de caja negra que importa el módulo con un entorno controlado y comprueba si la "
         "credencial proviene del entorno; el valor nunca se imprime ni se publica."),
        ("Solo lectura: el repositorio no se modifica. Los archivos se copian a un directorio temporal y las "
         "pruebas se ejecutan allí en un subproceso con tiempo límite y sin credenciales del servidor."),
        ("Alcance dinámico: las pruebas dinámicas operan a nivel de función (Python) y de manifiesto. No se "
         "ejecuta DAST por HTTP contra la aplicación desplegada."),
    ):
        doc.add_paragraph(text, style="List Bullet")

    doc.add_heading("2. Vulnerabilidades confirmadas", 1)
    if not confirmed:
        doc.add_paragraph("No se confirmaron vulnerabilidades.")
    else:
        _table(doc, ("Ref.", "Severidad", "Regla", "Carpeta", "Archivo:línea", "Fundamento"),
               [(f"V-{n:02d}", r["severity"], r["rule_id"], *_location(r)[:1],
                 f"{_location(r)[1]}:{(r.get('detection') or {}).get('line_number') or r['line_number']}",
                 _basis_label(r)) for n, r in enumerate(confirmed, 1)])

    for number, review in enumerate(confirmed, 1):
        finding = findings_by_id.get(review["finding_id"])
        folder, name = _location(review)
        doc.add_heading(f"V-{number:02d} · {review['rule_id']} · {name}", 2)
        _fields(doc, [("Regla", f"{review['rule_id']} — {getattr(finding, 'rule_name', '')}"),
                      ("Severidad", review["severity"]), ("Categoría", getattr(finding, "category", "")),
                      ("OWASP", getattr(finding, "owasp_category", "")), ("Carpeta", folder), ("Archivo", name),
                      ("Línea", (review.get("detection") or {}).get("line_number")
                       or review["line_number"]),
                      ("Justificación", review["justification"])])
        detection = review.get("detection")
        if detection:
            doc.add_paragraph(f"Cómo se detectó ({detection['scanner']})", style="Heading 4")
            _fields(doc, [("Criterio del analizador", detection["pattern"]),
                          ("Línea detectada", f"{detection['line_number']}: {detection['line']}"),
                          ("Ejecución", f"{detection.get('command') or '—'} → {(detection.get('outcome') or '—').upper()}")])
            _code(doc, detection["code"])
        evidence = review["evidence"]
        test = evidence if evidence.get("method") == "generated_test" else evidence.get("previous") or {}
        if test.get("method") == "generated_test" and test.get("test_code"):
            doc.add_paragraph(f"Prueba de {test['test_kind']} que confirma la vulnerabilidad", style="Heading 4")
            _fields(doc, [("Técnica", test["technique"]), ("Comando", test["command"]),
                          ("Resultado", f"{test['outcome'].upper()} (la prueba falla porque el defecto se reproduce)")])
            _code(doc, test.get("report_excerpt") or test["test_code"])
            if test.get("output"):
                doc.add_paragraph("Salida de pytest:")
                _code(doc, test["output"])
        elif not detection:
            doc.add_paragraph("Fundamento: el analizador volvió a detectar el patrón en la copia aislada del archivo "
                              "(no hay plantilla de prueba para este lenguaje).")

    doc.add_heading("3. Otros hallazgos (no confirmados como vulnerabilidad)", 1)
    if not others:
        doc.add_paragraph("Ninguno.")
    else:
        _table(doc, ("Regla", "Carpeta", "Archivo:línea", "Estado", "Justificación"),
               [(r["rule_id"], _location(r)[0], f"{_location(r)[1]}:{r['line_number']}",
                 STATUS_LABEL[r["status"]], r["justification"]) for r in others])
    for paragraph in doc.paragraphs:
        for run in paragraph.runs:
            if paragraph.style.name.startswith("Heading"):
                run.font.color.rgb = RGBColor(0x17, 0x36, 0x5D)
    return doc


# ----------------------------------------------------------------- ejecución
def generate(repository: Path, output: Path, json_path: Path | None = None, seed_path: Path | None = None) -> dict:
    repository = repository.resolve()
    for path in filter(None, (output, json_path, seed_path)):
        if path.resolve().is_relative_to(repository):
            raise ValueError(f"{path} está dentro del repositorio auditado; el repositorio es de solo lectura.")
    reviewer = SecurityVerifierAgent(target_repo_path=str(repository))
    findings = []
    if seed_path and seed_path.exists():
        report = reviewer.review_from_seed(seed_path)  # parte del contexto: no vuelve a escanear
        findings = [SimpleNamespace(**entry["finding"])
                    for entry in json.loads(seed_path.read_text(encoding="utf-8"))["entries"]]
    else:
        findings = scan_repository(repository)
        report = (reviewer.create_seed(findings, seed_path) if seed_path else reviewer.review_all_findings(findings))
    generated_at = datetime.now(UTC).isoformat(timespec="seconds")
    build_document(repository.name, report["findings_status"], {f.finding_id: f for f in findings},
                   generated_at).save(output)
    if json_path:
        json_path.write_text(json.dumps({"repository": repository.name, "generated_at": generated_at, **report},
                                        indent=2, ensure_ascii=False), encoding="utf-8")
    return report


def main(argv=None):
    parser = argparse.ArgumentParser(description="Informe de evidencias de seguridad (solo lectura)")
    parser.add_argument("repositorio", type=Path)
    parser.add_argument("--salida", type=Path, default=Path("informe-evidencias-seguridad.docx"))
    parser.add_argument("--json", type=Path, default=None, help="también guarda las evidencias en JSON")
    parser.add_argument("--semilla", type=Path, default=None,
                        help="si existe, reverifica partiendo de ella; si no, la crea")
    args = parser.parse_args(argv)
    if not args.repositorio.is_dir():
        parser.error(f"No existe el directorio {args.repositorio}")
    try:
        report = generate(args.repositorio, args.salida, args.json, args.semilla)
    except ValueError as error:
        parser.error(str(error))
    summary = report["summary"]
    print(f"Informe: {args.salida.resolve()}")
    print(f"Hallazgos: {summary['total_findings_reviewed']} · confirmadas: {summary['persisting']} · "
          f"resueltos: {summary['resolved']} · no verificados: {summary['not_verified']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
