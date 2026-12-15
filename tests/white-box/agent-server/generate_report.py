"""Genera el reporte de pruebas de caja blanca del agent-server (REPORTE.md y reporte.json).

Ejecuta las pruebas con cobertura de sentencias y ramas, mide la complejidad ciclomática V(G)
con Ruff (McCabe) y cruza los tres datos por función. Uso, desde agent-server/:

    uv run --with pytest-cov python ../tests/white-box/agent-server/generate_report.py
"""

import json
import os
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from collections import defaultdict
from datetime import UTC, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
AGENT_SERVER = HERE.parents[2] / "agent-server"
SOURCE = AGENT_SERVER / "src" / "server"

# (módulo, archivo bajo src/server, función calificada, archivo de pruebas, clase de pruebas)
TARGETS = [
    ("Seguridad · SAST", "agents/security/sast_scanner/agent.py", "SASTScannerAgent.scan_path",
     "test_wb_security.py", "TestSASTScanPath"),
    ("Seguridad · Secretos", "agents/security/secret_scanner/agent.py", "SecretScannerAgent.scan_path",
     "test_wb_security.py", "TestSecretScanPath"),
    ("Seguridad · SCA", "agents/security/sca_dependency/agent.py", "SCADependencyAgent.scan_dependencies",
     "test_wb_security.py", "TestSCAScanDependencies"),
    ("Seguridad · SecurityVerifier", "agents/security/security_verifier/test_generation.py", "generate_test",
     "test_wb_security.py", "TestGenerateTest"),
    ("FindingTestGeneration", "agents/finding_test_generation/input_adapter.py", "parse_audit_payload",
     "test_wb_input_adapters.py", "TestParseAuditPayload"),
    ("TestabilityProbe", "agents/testability_probe/input_adapter.py", "parse_probe_payload",
     "test_wb_input_adapters.py", "TestParseProbePayload"),
    ("FunctionalAdequacy", "agents/functional_adequacy/exploratory.py", "_looks_like_stub",
     "test_wb_agents_core.py", "TestLooksLikeStub"),
    ("FindingResolution", "agents/finding_resolution/diagnostics.py", "error_details",
     "test_wb_agents_core.py", "TestErrorDetails"),
    ("ArchitectureContext", "agents/architecture_context/routing.py", "route_after_extraction",
     "test_wb_agents_core.py", "TestRouteAfterExtraction"),
    ("Maintainability", "agents/maintainability/v2/modularity/responsibility_doc_driven/planning.py", "_domain_match",
     "test_wb_agents_core.py", "TestDomainMatch"),
    ("Contratos", "contracts/public_errors.py", "public_error_fields",
     "test_wb_platform.py", "TestPublicErrorFields"),
    ("Infraestructura · LLM", "infrastructure/llm/retry.py", "retry_hints",
     "test_wb_platform.py", "TestRetryHints"),
    ("Runtimes", "runtimes/repository/responses.py", "normalize_record_arrays",
     "test_wb_platform.py", "TestNormalizeRecordArrays"),
    ("Runtimes", "runtimes/repository/responses.py", "parse_json_value",
     "test_wb_platform.py", "TestParseJsonValue"),
    ("Servicios · Indexación", "services/document_indexing/splitting.py", "split_sections",
     "test_wb_platform.py", "TestSplitSections"),
    ("AgentServices · Presupuesto", "agent_services/budgeting/telemetry.py", "source_in_tool_message",
     "test_wb_platform.py", "TestSourceInToolMessage"),
    ("App · Configuración", "app/model_configuration.py", "resolve_model_settings",
     "test_wb_platform.py", "TestResolveModelSettings"),
]

# Líneas no alcanzables con entradas válidas (se documentan, no se fuerzan).
INFEASIBLE = {
    "split_sections": "Líneas 33, 37 y 57: comprobaciones defensivas que solo se activan si la librería "
                      "MarkdownHeaderTextSplitter cambia su forma de dividir el texto (fail-closed).",
}


def run_tests(workdir: Path):
    junit, coverage = workdir / "junit.xml", workdir / "coverage.json"
    command = [sys.executable, "-m", "pytest", str(HERE), "-q", "-p", "no:cacheprovider",
               f"--junitxml={junit}", "--cov=server", "--cov-branch", f"--cov-report=json:{coverage}",
               "--cov-report="]
    process = subprocess.run(command, cwd=AGENT_SERVER, capture_output=True, text=True, check=False,
                             env={**os.environ, "COVERAGE_FILE": str(workdir / ".coverage")})
    if not junit.exists() or not coverage.exists():
        sys.exit(process.stdout + process.stderr)
    return ET.parse(junit).getroot(), json.loads(coverage.read_text(encoding="utf-8"))


def cyclomatic_complexity():
    output = subprocess.run([sys.executable, "-m", "ruff", "check", str(SOURCE), "--select", "C901",
                             "--config", "lint.mccabe.max-complexity=0", "--output-format", "json"],
                            cwd=AGENT_SERVER, capture_output=True, text=True, check=False).stdout
    values = {}
    for item in json.loads(output or "[]"):
        name, value = item["message"].split("`")[1], int(item["message"].split("(")[1].split(" ")[0])
        values[(Path(item["filename"]).resolve(), name)] = value
    return values


def short_message(element):
    if element is None:
        return ""
    text = (element.get("message") or element.text or "").strip()
    return " ".join(text.split())[:500]


def collect_cases(junit):
    cases = defaultdict(list)
    for case in junit.iter("testcase"):
        classname = case.get("classname", "")
        module, _, klass = classname.rpartition(".")
        failure = case.find("failure")
        error = case.find("error")
        status = "falla" if failure is not None or error is not None else (
            "omitida" if case.find("skipped") is not None else "pasa")
        cases[(module.rsplit(".", 1)[-1] + ".py", klass)].append(
            {"prueba": case.get("name"), "estado": status, "segundos": float(case.get("time", 0)),
             "mensaje": short_message(failure if failure is not None else error)})
    return cases


def coverage_of(coverage, relative, function):
    for filename, info in coverage["files"].items():
        if filename.replace("\\", "/").endswith(relative):
            parts = [s for name, s in info["functions"].items() if name == function or name.startswith(function + ".")]
            if parts:
                def total(key, parts=parts):
                    return sum(p["summary"][key] for p in parts)

                missing = sorted({line for p in parts for line in p["missing_lines"]})
                return {"sentencias": [total("covered_lines"), total("num_statements")],
                        "ramas": [total("covered_branches"), total("num_branches")], "lineas_sin_cubrir": missing}
    return None


def pct(pair):
    return round(100 * pair[0] / pair[1], 1) if pair[1] else 100.0


def build():
    with tempfile.TemporaryDirectory(prefix="veraud-white-box-") as workdir:
        junit, coverage = run_tests(Path(workdir))
    complexity, cases = cyclomatic_complexity(), collect_cases(junit)
    functions = []
    for module, relative, function, test_file, test_class in TARGETS:
        tests = cases.get((test_file, test_class), [])
        measured = coverage_of(coverage, relative, function)
        functions.append({
            "modulo": module, "archivo": f"agent-server/src/server/{relative}", "funcion": function,
            "complejidad_ciclomatica": complexity.get(((SOURCE / relative).resolve(), function.split(".")[-1])),
            "pruebas": len(tests),
            "cubre_caminos_basicos": len(tests) >= (complexity.get(((SOURCE / relative).resolve(),
                                                                    function.split(".")[-1])) or 0),
            "pasan": sum(t["estado"] == "pasa" for t in tests),
            "fallan": sum(t["estado"] == "falla" for t in tests),
            "omitidas": sum(t["estado"] == "omitida" for t in tests),
            "cobertura_sentencias_pct": pct(measured["sentencias"]), "cobertura_ramas_pct": pct(measured["ramas"]),
            "sentencias": measured["sentencias"], "ramas": measured["ramas"],
            "lineas_sin_cubrir": measured["lineas_sin_cubrir"], "caminos_no_factibles": INFEASIBLE.get(function),
            "archivo_pruebas": f"tests/white-box/agent-server/{test_file}::{test_class}", "detalle": tests,
        })
    totals = {key: sum(f[key] for f in functions) for key in ("pruebas", "pasan", "fallan", "omitidas")}
    statements = [sum(f["sentencias"][i] for f in functions) for i in (0, 1)]
    branches = [sum(f["ramas"][i] for f in functions) for i in (0, 1)]
    return {
        "proyecto": "veraud", "capa": "agent-server (Python)", "tipo": "Pruebas de caja blanca",
        "generado": datetime.now(UTC).isoformat(timespec="seconds"),
        "tecnicas": ["Caminos básicos (complejidad ciclomática de McCabe)", "Cobertura de sentencias",
                     "Cobertura de ramas", "Valores límite"],
        "herramientas": {"pruebas": "pytest", "cobertura": f"coverage.py {coverage['meta']['version']} (modo ramas)",
                         "complejidad": "Ruff C901 (McCabe)"},
        "comando": "cd agent-server && uv run --with pytest-cov python ../tests/white-box/agent-server/generate_report.py",
        "resumen": {**totals, "funciones": len(functions),
                    "cobertura_sentencias_pct": pct(statements), "cobertura_ramas_pct": pct(branches)},
        "funciones": functions,
    }


def markdown(report):
    summary = report["resumen"]
    lines = [
        "# Reporte de pruebas de caja blanca · agent-server",
        "",
        (f"Generado: {report['generado']} · Herramientas: pytest, {report['herramientas']['cobertura']}, "
        f"{report['herramientas']['complejidad']}."),
        "",
        "## Metodología",
        "",
        ("- **Selección:** en cada agente y módulo se eligió la función determinista (sin llamadas a modelos "
        "ni a la red) de mayor complejidad ciclomática V(G), medida con Ruff (McCabe)."),
        ("- **Caminos básicos:** V(G) es el número de caminos independientes de la función; para cada una se "
        "escribieron al menos V(G) casos de prueba (columna *Pruebas ≥ V(G)*). El docstring de cada prueba "
        "indica el camino que recorre (C1, C2, …)."),
        "- **Cobertura:** se mide la cobertura de sentencias y de ramas con coverage.py en modo `--cov-branch`.",
        ("- **Valores límite:** se prueban los bordes de las condiciones (longitudes mínimas, timeouts 0/negativos, "
        "límites exactos, commits de 39/41 caracteres)."),
        "- **Solo lectura:** las pruebas importan el código del proyecto sin modificarlo.",
        "",
        "## Resumen",
        "",
        "| Funciones | Pruebas | Pasan | Fallan | Omitidas | Cobertura de sentencias | Cobertura de ramas |",
        "|---|---|---|---|---|---|---|",
        (f"| {summary['funciones']} | {summary['pruebas']} | {summary['pasan']} | {summary['fallan']} | "
        f"{summary['omitidas']} | {summary['cobertura_sentencias_pct']} % | {summary['cobertura_ramas_pct']} % |"),
        "",
        "## Pruebas por función",
        "",
        "| Módulo | Función | V(G) | Pruebas | Pruebas ≥ V(G) | Resultado | Sentencias | Ramas | Archivo de pruebas |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    for f in report["funciones"]:
        result = "✅ pasan" if not f["fallan"] else f"❌ {f['fallan']} fallan"
        lines.append(
            f"| {f['modulo']} | `{f['funcion']}` | {f['complejidad_ciclomatica']} | {f['pruebas']} | "
            f"{'✅' if f['pruebas'] >= (f['complejidad_ciclomatica'] or 0) else '⚠️'} | {result} | "
            f"{f['sentencias'][0]}/{f['sentencias'][1]} ({f['cobertura_sentencias_pct']} %) | "
            f"{f['ramas'][0]}/{f['ramas'][1]} ({f['cobertura_ramas_pct']} %) | `{f['archivo_pruebas']}` |")
    notes = [f for f in report["funciones"] if f["caminos_no_factibles"]]
    if notes:
        lines += ["", "## Caminos no factibles", ""]
        lines += [f"- `{f['funcion']}`: {f['caminos_no_factibles']}" for f in notes]
    lines += [
        "", "## Observaciones", "",
        ("- **SCA (`scan_dependencies`)** compara el nombre del paquete por subcadena: `requests-oauthlib` se "
        "reporta como `requests` vulnerable (posible falso positivo). La prueba "
        "`TestSCAScanDependencies::test_c4_coincidencia_por_subcadena` documenta el comportamiento actual; "
        "no se modificó el código."),
        "", "## Cómo ejecutar", "",
        "```bash",
        "cd agent-server",
        "uv run pytest ../tests/white-box/agent-server -q                       # solo las pruebas",
        "uv run --with pytest-cov python ../tests/white-box/agent-server/generate_report.py   # pruebas + reporte",
        "```",
        "",
        "El detalle de cada prueba (nombre, estado y tiempo) está en `reporte.json`.",
        "",
    ]
    return "\n".join(lines)


def main():
    report = build()
    (HERE / "reporte.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (HERE / "REPORTE.md").write_text(markdown(report), encoding="utf-8")
    summary = report["resumen"]
    print(f"{summary['pasan']}/{summary['pruebas']} pruebas pasan · ramas {summary['cobertura_ramas_pct']} % · "
          f"reportes en {HERE}")
    sys.exit(1 if summary["fallan"] else 0)


if __name__ == "__main__":
    main()
