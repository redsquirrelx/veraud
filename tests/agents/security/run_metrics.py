"""Corrida y métricas del módulo de seguridad sobre el benchmark etiquetado.

Uso (desde agent-server/):
    uv run python -m server.agents.security.evaluation.run_metrics --parte 1

No modifica agentes ni el repositorio: trabaja sobre una copia temporal del
benchmark. No invoca modelos (0 tokens).
"""

import argparse
import json
import shutil
import tempfile
import time
from pathlib import Path

from ..sast_scanner.agent import SASTScannerAgent
from ..sca_dependency.agent import SCADependencyAgent
from ..secret_scanner.agent import SecretScannerAgent
from ..security_verifier.agent import (
    NOT_VERIFIED,
    PERSISTS,
    RESOLVED,
    SecurityVerifierAgent,
)

BENCHMARK = Path(__file__).parent / "benchmark"

try:
    from rich import box
    from rich.console import Console
    from rich.panel import Panel
    from rich.table import Table
    console = Console()
except ImportError:  # salida en texto plano si rich no está disponible
    console = None


# ----------------------------------------------------------------- salida
def title(text, subtitle=""):
    if console:
        console.print()
        console.print(Panel(f"[bold]{text}[/bold]" + (f"\n[dim]{subtitle}[/dim]" if subtitle else ""),
                            border_style="cyan", expand=False))
    else:
        print(f"\n=== {text} ===" + (f"\n{subtitle}" if subtitle else ""))


def table(caption, columns, rows):
    if console:
        t = Table(title=caption, box=box.ROUNDED, header_style="bold cyan", show_lines=True, title_justify="left",
                  min_width=len(caption) + 4 if caption else None)
        for name in columns:
            t.add_column(name, overflow="fold")
        for row in rows:
            t.add_row(*[str(cell) for cell in row])
        console.print(t)
    else:
        print(f"\n{caption}")
        print(" | ".join(columns))
        for row in rows:
            print(" | ".join(str(cell) for cell in row))


def status_label(status):
    colors = {PERSISTS: "red", RESOLVED: "green", NOT_VERIFIED: "yellow"}
    return f"[{colors[status]}]{status}[/{colors[status]}]" if console else status


def check(ok):
    return ("[green]✔[/green]" if ok else "[red]✘[/red]") if console else ("OK" if ok else "ERROR")


# ----------------------------------------------------------------- benchmark
def load_cases():
    return json.loads((BENCHMARK / "labels.json").read_text(encoding="utf-8"))["cases"]


def place(root: Path, case: dict, variant: str) -> Path:
    """Copia la variante indicada del caso a la copia de trabajo y devuelve su ruta."""
    target = root / case["id"] / case["file"]
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(BENCHMARK / case["id"] / variant / case["file"], target)
    return target


SCANNERS = [("SAST (código)", SASTScannerAgent, "scan_path"),
            ("Secretos", SecretScannerAgent, "scan_path"),
            ("SCA (dependencias)", SCADependencyAgent, "scan_dependencies")]


def scan(root: Path, cases: list[dict]):
    """Ejecuta los tres escáneres de seguridad sobre cada caso.

    Devuelve ({caso: [Finding]}, {escáner: {"seconds", "findings"}}).
    """
    agents = [(name, cls(), method) for name, cls, method in SCANNERS]
    timing = {name: {"seconds": 0.0, "findings": 0} for name, _, _ in SCANNERS}
    found = {}
    for case in cases:
        folder = root / case["id"]
        findings = []
        for name, agent, method in agents:
            started = time.perf_counter()
            produced = getattr(agent, method)(str(folder))
            timing[name]["seconds"] += time.perf_counter() - started
            timing[name]["findings"] += len(produced)
            findings.extend(produced)
        for finding in findings:
            finding.file_path = Path(finding.file_path).relative_to(root).as_posix()
        found[case["id"]] = findings
    return found, timing


def outcome(case, findings):
    """Clasificación a nivel de caso contra la verdad de base."""
    if case["vulnerable"]:
        return "TP" if findings else "FN"
    return "FP" if findings else "TN"


OUTCOME_STYLE = {"TP": "green", "TN": "green", "FP": "red", "FN": "red"}


def outcome_label(value):
    return f"[{OUTCOME_STYLE[value]}]{value}[/{OUTCOME_STYLE[value]}]" if console else value


# ----------------------------------------------------------------- parte 2
def show_part2(cases, found, timing):
    variants = lambda case: ", ".join(v for v in ("patch_ok", "patch_bad") if (BENCHMARK / case["id"] / v).is_dir()) or "—"
    vulnerable = [c for c in cases if c["vulnerable"]]
    title("Benchmark de evaluación del módulo de seguridad",
          f"{len(cases)} casos etiquetados · {len(vulnerable)} vulnerables · {len(cases) - len(vulnerable)} seguros · "
          "estilo SARD / OWASP Benchmark, construido por el equipo")
    table("Casos y verdad de base", ["Caso", "Lenguaje", "Archivo", "Verdad", "Categoría", "CWE", "OWASP 2021",
                                     "Cubierto por reglas", "Parches"],
          [(c["id"], c["language"], c["file"], "Vulnerable" if c["vulnerable"] else "Seguro", c["category"],
            c.get("cwe", "—"), c.get("owasp", "—"),
            ("Sí" if c.get("in_scanner_scope") else "No") if c["vulnerable"] else "—", variants(c)) for c in cases])

    categories = {}
    for c in vulnerable:
        entry = categories.setdefault(c["category"], {"cwe": c["cwe"], "cases": 0, "scope": 0})
        entry["cases"] += 1
        entry["scope"] += bool(c["in_scanner_scope"])
    languages = sorted({c["language"] for c in cases})
    table("Composición por categoría", ["Categoría", "CWE", "Casos vulnerables", "Cubiertos por reglas"],
          [(name, e["cwe"], e["cases"], e["scope"]) for name, e in categories.items()]
          + [("Seguro (negativos)", "—", len(cases) - len(vulnerable), "—")])
    table("Composición por lenguaje", ["Lenguaje", "Casos"],
          [(language, sum(c["language"] == language for c in cases)) for language in languages])

    title("Corrida del pipeline de seguridad sobre el benchmark",
          "SAST + Secretos + SCA sobre una copia aislada de cada caso · sin modelos (0 tokens)")
    rows = []
    for c in cases:
        findings = found[c["id"]]
        result = outcome(c, findings)
        if findings:
            for f in findings:
                rows.append((c["id"], "Vulnerable" if c["vulnerable"] else "Seguro", f"{f.file_path}:{f.line_number}",
                             f.rule_id, f.severity, f.snippet, outcome_label(result)))
        else:
            rows.append((c["id"], "Vulnerable" if c["vulnerable"] else "Seguro", c["id"] + "/" + c["file"],
                         "—", "—", "(sin hallazgos)", outcome_label(result)))
    table("Hallazgos generados por caso", ["Caso", "Verdad", "Ubicación", "Regla", "Severidad", "Fragmento", "Resultado"],
          rows)

    total = sum(len(v) for v in found.values())
    seconds = sum(t["seconds"] for t in timing.values())
    table("Ejecución por escáner", ["Escáner", "Hallazgos", "Tiempo"],
          [(name, t["findings"], f"{t['seconds'] * 1000:.1f} ms") for name, t in timing.items()]
          + [("Total", total, f"{seconds * 1000:.1f} ms")])
    counts = {key: sum(outcome(c, found[c["id"]]) == key for c in cases) for key in ("TP", "FP", "FN", "TN")}
    table("Resultado de la corrida a nivel de caso", ["TP", "FP", "FN", "TN"], [tuple(counts.values())])
    if console:
        console.print("[dim]TP = vulnerable detectado · FP = seguro marcado · FN = vulnerable no detectado · "
                      "TN = seguro sin hallazgos[/dim]")


# ----------------------------------------------------------------- parte 1
SCENARIOS = [
    ("vulnerable", PERSISTS, "Escenario A · Sin cambios: el código vulnerable sigue igual"),
    ("patch_ok", RESOLVED, "Escenario B · Parche correcto aplicado"),
    ("patch_bad", PERSISTS, "Escenario C · Parche incorrecto aplicado (el defecto sigue)"),
]


def reviewed_cases(cases, found):
    """Casos con hallazgos y con las tres variantes; devuelve (casos, hallazgos en orden, caso de cada hallazgo)."""
    selected = [c for c in cases if found.get(c["id"]) and all(
        (BENCHMARK / c["id"] / v).is_dir() for v, _, _ in SCENARIOS)]
    findings = [f for c in selected for f in found[c["id"]]]
    owners = [c["id"] for c in selected for _ in found[c["id"]]]
    return selected, findings, owners


def run_reviewer(root: Path, cases: list[dict], found: dict, seed_path: Path):
    """Escenario A crea la semilla sobre el código original (genera y ejecuta las pruebas).
    B y C aplican los parches y reverifican partiendo de una copia de esa semilla."""
    reviewer = SecurityVerifierAgent(target_repo_path=str(root))
    selected, findings, owners = reviewed_cases(cases, found)
    results = []
    for variant, expected, label in SCENARIOS:
        for case in selected:
            place(root, case, variant)
        started = time.perf_counter()
        if variant == "vulnerable":
            report = reviewer.create_seed(findings, seed_path)
            baseline = seed_path.read_text(encoding="utf-8")
        else:
            seed_path.write_text(baseline, encoding="utf-8")  # cada escenario parte de la semilla original
            report = reviewer.review_from_seed(seed_path)
        rows = [{"case": owner, "review": review, "expected": expected, "correct": review["status"] == expected}
                for owner, review in zip(owners, report["findings_status"])]
        results.append({"variant": variant, "label": label, "expected": expected, "rows": rows,
                        "seconds": time.perf_counter() - started})
    for case in selected:  # restaurar el código original
        place(root, case, "vulnerable")
    seed_path.write_text(baseline, encoding="utf-8")
    return results


def method_label(review):
    evidence = review["evidence"]
    if evidence.get("method") == "generated_test":
        return f"Prueba pytest ({evidence['test_kind']})"
    if evidence.get("generated_test"):
        return "Reescaneo (respaldo)"
    return {"sandbox_rescan": "Reescaneo SAST", "seed_unchanged": "Semilla (sin cambios)"}.get(
        evidence.get("method"), evidence.get("method", "—"))


def show_part1(results, found):
    total = sum(len(v) for v in found.values())
    title("SecurityVerifierAgent · Reviewer de hallazgos de seguridad",
          "Genera una prueba pytest por hallazgo, la ejecuta en sandbox y decide si PERSISTE o fue RESUELTO · "
          f"{total} hallazgos de partida · 0 llamadas a modelos (0 tokens)")
    for scenario in results:
        rows = []
        for row in scenario["rows"]:
            review = row["review"]
            rows.append((row["case"], f"{review['file_path']}:{review['line_number']}", review["rule_id"],
                         method_label(review), status_label(row["expected"]), status_label(review["status"]),
                         check(row["correct"]), review["justification"]))
        table(scenario["label"], ["Caso", "Ubicación", "Regla", "Verificación", "Esperado", "Reviewer", "",
                                  "Justificación"], rows)

    title("Resumen del Reviewer por escenario")
    rows = []
    for scenario in results:
        statuses = [row["review"]["status"] for row in scenario["rows"]]
        hits = sum(row["correct"] for row in scenario["rows"])
        rows.append((scenario["label"].split(":")[0], len(statuses), statuses.count(PERSISTS), statuses.count(RESOLVED),
                     statuses.count(NOT_VERIFIED), f"{hits}/{len(statuses)}", f"{scenario['seconds'] * 1000:.1f} ms"))
    table("", ["Escenario", "Revisados", "PERSISTS", "RESOLVED", "NOT_VERIFIED", "Aciertos", "Tiempo"], rows)
    errors = [row for scenario in results for row in scenario["rows"] if not row["correct"]]
    if errors:
        title("Desacuerdos del Reviewer con la verdad de base",
              "Casos donde la decisión no coincide con lo esperado; se reportan sin ocultar.")
        table("", ["Escenario", "Caso", "Esperado", "Reviewer", "Justificación"],
              [(s["label"].split(":")[0], r["case"], status_label(r["expected"]), status_label(r["review"]["status"]),
                r["review"]["justification"]) for s in results for r in s["rows"] if not r["correct"]])


# ----------------------------------------------------------------- parte 3
SEED_PATCHED = ("V01", "V05", "V11")  # casos que se corrigen antes de la reverificación con semilla


def readable_test(code: str) -> str:
    """Docstring y cuerpo de la prueba; omite las utilidades comunes de carga del módulo."""
    docstring_end = code.index('"""', 3) + 3
    body_start = code.index("\n\n\n", code.index("def load_target"))
    return (code[:docstring_end] + "\n\n# … utilidades comunes: stub de dependencias ausentes y load_target() …"
            + code[body_start:].rstrip() + "\n")


def run_part3(root: Path, cases: list[dict], found: dict, seed_path: Path, export: Path | None):
    reviewer = SecurityVerifierAgent(target_repo_path=str(root))
    selected, findings, owners = reviewed_cases(cases, found)
    started = time.perf_counter()
    baseline = reviewer.create_seed(findings, seed_path)
    baseline_seconds = time.perf_counter() - started
    seed = json.loads(seed_path.read_text(encoding="utf-8"))

    title("Pruebas generadas por el SecurityVerifierAgent",
          "Plantillas deterministas (sin LLM) → archivos pytest de integración / caja negra que ejercitan el código real")
    shown = set()
    for owner, entry in zip(owners, seed["entries"]):
        test = entry["test"]
        family = entry["finding"]["rule_id"].split("-")[0]  # SQLI, DESER, SEC, CVE: un ejemplo por familia
        if not test or family in shown:
            continue
        shown.add(family)
        caption = f"{owner} · {entry['finding']['rule_id']} · prueba de {test['kind']} · {test['target']}"
        if console:
            from rich.syntax import Syntax
            console.print(Panel(Syntax(readable_test(test["code"]), "python", line_numbers=True, word_wrap=True),
                                title=caption, title_align="left", border_style="green", expand=False))
        else:
            print(f"\n--- {caption}\n{readable_test(test['code'])}")

    title("Ejecución de las pruebas en sandbox (código original)",
          "pytest en subproceso aislado: copia temporal, tiempo límite, entorno sin credenciales · "
          "FALLA = el defecto se reproduce")
    rows = []
    for owner, review in zip(owners, baseline["findings_status"]):
        evidence = review["evidence"]
        if evidence.get("method") == "generated_test":
            rows.append((owner, review["rule_id"], evidence["test_kind"], evidence["command"],
                         evidence["outcome"].upper(), status_label(review["status"]), f"{evidence['seconds']:.2f} s"))
        else:
            rows.append((owner, review["rule_id"], "—", "reescaneo SAST (sin plantilla para el lenguaje)", "—",
                         status_label(review["status"]), "—"))
    table("", ["Caso", "Regla", "Tipo de prueba", "Comando", "Resultado pytest", "Estado", "Duración (prom. lote)"],
          rows)
    sample = next(r for r in baseline["findings_status"] if r["evidence"].get("method") == "generated_test")
    if console:
        console.print(Panel(sample["evidence"]["output"], title=f"Salida de pytest · {sample['finding_id']} "
                            f"({sample['file_path']})", title_align="left", border_style="red"))

    title("Reverificación incremental con semilla",
          f"Se corrigen solo {', '.join(SEED_PATCHED)}; el reviewer parte de la semilla y no vuelve a escanear el repositorio")
    for case in selected:
        if case["id"] in SEED_PATCHED:
            place(root, case, "patch_ok")
    started = time.perf_counter()
    report = reviewer.review_from_seed(seed_path)
    incremental_seconds = time.perf_counter() - started
    rows = []
    for owner, review in zip(owners, report["findings_status"]):
        reused = review["evidence"].get("method") == "seed_unchanged"
        rows.append((owner, review["file_path"], "No" if reused else "Sí",
                     "Reutilizado de la semilla" if reused else "Prueba re-ejecutada", status_label(review["status"]),
                     review["justification"]))
    table("", ["Caso", "Archivo", "¿Cambió?", "Acción", "Estado", "Justificación"], rows)
    summary = report["summary"]
    table("Resumen de la reverificación", ["Hallazgos", "Reutilizados", "Re-ejecutados", "Resueltos", "Persisten",
                                           "Tiempo (completa)", "Tiempo (con semilla)"],
          [(summary["total_findings_reviewed"], summary["reused_from_seed"], summary["re_executed"],
            summary["resolved"], summary["persisting"], f"{baseline_seconds:.2f} s", f"{incremental_seconds:.2f} s")])
    entry = json.loads(seed_path.read_text(encoding="utf-8"))["entries"][0]
    excerpt = {**entry, "test": {**entry["test"], "code": entry["test"]["code"][:160] + " …"}}
    if console:
        from rich.syntax import Syntax
        console.print(Panel(Syntax(json.dumps(excerpt, indent=2, ensure_ascii=False), "json", word_wrap=True),
                            title="Extracto de la semilla (verification-seed.json)", title_align="left",
                            border_style="cyan"))

    if export:
        export.mkdir(parents=True, exist_ok=True)
        (export / "tests").mkdir(exist_ok=True)
        for owner, entry in zip(owners, json.loads(seed_path.read_text(encoding="utf-8"))["entries"]):
            if entry["test"]:
                name = f"test_{owner}_{entry['finding']['rule_id'].lower().replace('-', '_')}.py"
                (export / "tests" / name).write_text(entry["test"]["code"], encoding="utf-8")
        shutil.copyfile(seed_path, export / "verification-seed.json")
        print(f"\nSuite exportada en: {export.resolve()}")


# ----------------------------------------------------------------- main
def main():
    parser = argparse.ArgumentParser(description="Corrida y métricas del módulo de seguridad")
    parser.add_argument("--parte", choices=["1", "2", "3"], default="1",
                        help="1 = Reviewer de hallazgos · 2 = Benchmark y corrida del pipeline · "
                             "3 = Pruebas generadas, sandbox y semilla")
    parser.add_argument("--exportar", type=Path, default=None,
                        help="(parte 3) carpeta donde guardar las pruebas generadas y la semilla")
    args = parser.parse_args()

    cases = load_cases()
    with tempfile.TemporaryDirectory(prefix="veraud-security-benchmark-") as workspace:
        root = Path(workspace)
        for case in cases:
            place(root, case, "vulnerable" if case["vulnerable"] else "safe")
        found, timing = scan(root, cases)
        if args.parte == "1":
            show_part1(run_reviewer(root, cases, found, root / "verification-seed.json"), found)
        elif args.parte == "2":
            show_part2(cases, found, timing)
        else:
            run_part3(root, cases, found, root / "verification-seed.json", args.exportar)


if __name__ == "__main__":
    main()
