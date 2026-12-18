"""Genera integration-tests-report.html a partir del JUnit de pytest.

Uso (lo invoca `make test-integration`):
    python tests/integration/agent-server/functional_adequacy/generate_report.py <junit.xml>

Solo usa la biblioteca estándar. El informe no incluye el nombre del equipo,
el usuario ni rutas absolutas.
"""

from __future__ import annotations

import datetime
import html
import platform
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[3]
OUTPUT = HERE / "integration-tests-report.html"

# Qué comprueba cada archivo, en el orden en que se presenta.
SCOPE = {
    "test_cli_pipeline": "CLI → orquestador (pipeline functional-adequacy) → FunctionalAdequacyAgent → JSON de salida",
    "test_quality_audit_report": "Orquestador quality-audit → FunctionalAdequacyAgent (verificador determinista) → reporte consolidado",
    "test_multi_agent": "Auditoría conjunta Seguridad + Adecuación Funcional",
    "test_shared_report_contract": "Salida homogénea para el sistema compartido de reportes (ambos modos)",
}
REQUIREMENTS = [
    ("Flujo CLI → orquestador → agente → reporte",
     ["test_cli_routes_through_the_orchestrator_to_the_agent",
      "test_orchestrator_runs_the_agent_and_consolidates_its_results_in_the_report"]),
    ("La salida cumple el esquema compartido",
     ["test_cli_output_conforms_to_the_agent_output_schema",
      "test_report_and_blackboard_conform_to_the_shared_schemas"]),
    ("Los hallazgos tienen evidencia archivo:línea",
     ["test_cli_findings_cite_existing_file_and_line_evidence",
      "test_every_functional_finding_has_file_and_line_evidence"]),
    ("Dos ejecuciones dan la misma salida",
     ["test_two_cli_runs_produce_byte_identical_output",
      "test_two_orchestrator_runs_produce_the_same_report"]),
    ("Integración con otro agente (multi-agente)",
     ["test_security_and_functional_adequacy_share_one_consolidated_report",
      "test_functional_result_does_not_depend_on_the_other_agents"]),
    ("Salida estandarizada: severidad, validación y claves comunes en ambos modos",
     ["test_requirement_findings_carry_severity_and_real_validation_status",
      "test_exploratory_findings_share_the_same_detail_keys_and_severity_scale",
      "test_every_exploratory_finding_publishes_file_and_line_evidence",
      "test_published_evidence_declares_its_role",
      "test_fragment_limit_is_configurable_in_the_shared_audit"]),
]


def _git(*args: str) -> str:
    done = subprocess.run(["git", "-C", str(REPO_ROOT), *args], capture_output=True, text=True, check=False)
    return done.stdout.strip()


def _cases(junit: Path) -> list[dict]:
    cases = []
    for case in ET.parse(junit).getroot().iter("testcase"):
        outcome, detail = "passed", ""
        for tag in ("failure", "error", "skipped"):
            node = case.find(tag)
            if node is not None:
                outcome = {"failure": "failed", "error": "error", "skipped": "skipped"}[tag]
                detail = (node.get("message") or "") + "\n" + (node.text or "")
                break
        properties = {prop.get("name"): prop.get("value") for prop in case.iter("property")}
        cases.append({
            "module": case.get("classname", "").rsplit(".", 1)[-1],
            "name": case.get("name", ""),
            "time": float(case.get("time") or 0),
            "outcome": outcome,
            "detail": detail.strip(),
            "description": properties.get("descripcion", ""),
        })
    return cases


def render(cases: list[dict]) -> str:
    totals = {key: sum(1 for case in cases if case["outcome"] == key)
              for key in ("passed", "failed", "error", "skipped")}
    status = "APROBADO" if not totals["failed"] and not totals["error"] and cases else "CON FALLOS"
    commit = _git("rev-parse", "HEAD")
    dirty = " (con cambios sin commit)" if _git("status", "--porcelain", "--untracked-files=no") else ""
    generated = datetime.datetime.now(datetime.UTC).strftime("%Y-%m-%d %H:%M UTC")
    by_name = {case["name"]: case for case in cases}
    label = {"passed": "Aprobada", "failed": "Fallida", "error": "Error", "skipped": "Omitida"}
    esc = html.escape

    rows = []
    for module, scope in SCOPE.items():
        rows.append(f'<tr class="group"><td colspan="4"><code>{esc(module)}.py</code> — {esc(scope)}</td></tr>')
        for case in (case for case in cases if case["module"] == module):
            detail = f'<pre>{esc(case["detail"][-3000:])}</pre>' if case["detail"] else ""
            rows.append(
                f'<tr><td><code>{esc(case["name"])}</code></td><td>{esc(case["description"])}{detail}</td>'
                f'<td class="{case["outcome"]}">{label[case["outcome"]]}</td><td class="num">{case["time"]:.2f}</td></tr>')

    requirement_rows = []
    for requirement, names in REQUIREMENTS:
        outcomes = [by_name[name]["outcome"] if name in by_name else "missing" for name in names]
        ok = all(outcome == "passed" for outcome in outcomes)
        tests = "<br>".join(f"<code>{esc(name)}</code>" for name in names)
        requirement_rows.append(
            f'<tr><td>{esc(requirement)}</td><td>{tests}</td>'
            f'<td class="{"passed" if ok else "failed"}">{"Cumplido" if ok else "No cumplido"}</td></tr>')

    return f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Informe de pruebas de integración — Adecuación Funcional</title>
<style>
body {{ font-family: system-ui, -apple-system, "Segoe UI", sans-serif; margin: 2rem auto; max-width: 70rem;
       color: #1f2328; line-height: 1.45; padding: 0 1rem; }}
h1 {{ font-size: 1.5rem; margin-bottom: .25rem; }}
h2 {{ font-size: 1.15rem; margin-top: 2rem; border-bottom: 1px solid #d0d7de; padding-bottom: .25rem; }}
table {{ border-collapse: collapse; width: 100%; font-size: .9rem; }}
th, td {{ border: 1px solid #d0d7de; padding: .4rem .6rem; text-align: left; vertical-align: top; }}
th {{ background: #f6f8fa; }}
tr.group td {{ background: #f6f8fa; font-weight: 600; }}
td.num {{ text-align: right; white-space: nowrap; }}
.passed {{ color: #1a7f37; font-weight: 600; }}
.failed, .error {{ color: #cf222e; font-weight: 600; }}
.skipped {{ color: #9a6700; font-weight: 600; }}
.status {{ display: inline-block; padding: .15rem .6rem; border-radius: 1rem; font-weight: 700;
          background: {"#dafbe1" if status == "APROBADO" else "#ffebe9"}; }}
pre {{ white-space: pre-wrap; font-size: .8rem; background: #f6f8fa; padding: .5rem; }}
dl {{ display: grid; grid-template-columns: max-content 1fr; gap: .2rem 1rem; }}
dt {{ font-weight: 600; }} dd {{ margin: 0; }}
</style>
</head>
<body>
<h1>Informe de pruebas de integración — Adecuación Funcional</h1>
<p><span class="status">{status}</span> {totals["passed"]} aprobadas · {totals["failed"]} fallidas ·
{totals["error"]} con error · {totals["skipped"]} omitidas · {sum(case["time"] for case in cases):.1f} s</p>

<h2>Contexto</h2>
<dl>
<dt>Commit de Veraud</dt><dd><code>{esc(commit)}</code>{esc(dirty)}</dd>
<dt>Generado</dt><dd>{generated}</dd>
<dt>Python</dt><dd>{esc(platform.python_version())} ({esc(platform.system())} {esc(platform.machine())})</dd>
<dt>Comando</dt><dd><code>make test-integration</code></dd>
<dt>Repositorio auditado</dt><dd>Fixture local <code>fixtures/shelf/repo</code> (5 requisitos con ground truth), copiado a un checkout git temporal</dd>
<dt>Red / LLM</dt><dd>No se usan: SBERT se sustituye por un codificador léxico determinista y el modelo de chat es un doble que falla si se invoca</dd>
</dl>

<h2>Requisitos de integración cubiertos</h2>
<table>
<tr><th>Requisito</th><th>Pruebas</th><th>Resultado</th></tr>
{"".join(requirement_rows)}
</table>

<h2>Detalle de las pruebas</h2>
<table>
<tr><th>Prueba</th><th>Qué verifica</th><th>Resultado</th><th>Tiempo (s)</th></tr>
{"".join(rows)}
</table>

<h2>Fuera de alcance</h2>
<p>Mantenibilidad no participa en la prueba multi-agente: su manager es un agente LLM y probarlo sin red
exigiría sustituir la clase del agente por un doble, lo que ya no sería una prueba de integración del
componente real. Seguridad sí se ejecuta tal cual (escáneres estáticos, sin LLM).</p>
</body>
</html>
"""


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__)
        return 2
    junit = Path(argv[1])
    if not junit.is_file():
        print(f"No existe el JUnit {junit}: ejecute antes las pruebas.")
        return 2
    cases = _cases(junit)
    OUTPUT.write_text(render(cases), encoding="utf-8")
    print(f"Informe: {OUTPUT.relative_to(REPO_ROOT)} ({len(cases)} pruebas)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
