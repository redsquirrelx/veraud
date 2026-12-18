"""Resume las métricas de varios casos en results/summary_metrics.json.

Uso (desde la raíz del repositorio, después de ejecutar los casos):

    uv run --project agent-server python scripts/functional_adequacy/summarize_cases.py

Lee results/<caso>_metrics.json de cada caso (por defecto, todos los de
datasets/functional_adequacy/) y no recalcula nada a partir del agente.

Agregados:
- micro: P/R/F1 sobre la matriz de confusión combinada de todos los requisitos.
  En clasificación multiclase con una etiqueta por requisito, micro-P = micro-R
  = micro-F1 = accuracy.
- macro_by_class: media de P/R/F1 por clase sobre la matriz combinada.
- positive_class: P/R/F1 binarios de "implementado" sobre la matriz combinada.
- mean_over_cases: media aritmética de las métricas de cada caso.
- traceability: hallazgos trazables / total de hallazgos, sumando todos los casos.
"""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Any

from fa_common import (
    ROOT,
    available_cases,
    read_json,
    result_paths,
    sha256_file,
    write_canonical,
)
from fa_metrics import COVERAGE_CLASSES, DECIMALS, SEVERITIES, _ratio, confusion_scores

CASE_KEYS = ("accuracy", "precision", "recall", "f1", "macro_precision", "macro_recall", "macro_f1")


def _mean(values: list[float | None]) -> float | None:
    present = [value for value in values if value is not None]
    return round(sum(present) / len(present), DECIMALS) if present else None


def summarize(cases: list[str], results_dir: Path) -> dict[str, Any]:
    per_case: dict[str, Any] = {}
    confusion = {truth: dict.fromkeys(COVERAGE_CLASSES, 0) for truth in COVERAGE_CLASSES}
    severities = dict.fromkeys(SEVERITIES, 0)
    coverage = {"total": 0, **dict.fromkeys(COVERAGE_CLASSES, 0)}
    traced = findings = 0

    for case_id in cases:
        paths = result_paths(results_dir, case_id)
        metrics = read_json(paths["metrics"])
        gt = metrics["ground_truth"]
        per_case[case_id] = {
            "input_sha256": metrics["input_sha256"],
            "result_sha256": sha256_file(paths["result"]),
            "metrics_sha256": sha256_file(paths["metrics"]),
            "requirements_coverage": metrics["requirements_coverage"],
            "findings_by_severity": metrics["findings"]["by_severity"],
            "traceability_ratio": metrics["traceability"]["ratio"],
            "ground_truth": (
                {"evaluated_requirements": gt["evaluated_requirements"], **{key: gt[key] for key in CASE_KEYS}}
                if gt else None
            ),
        }
        if gt:
            for truth, row in gt["confusion_matrix"]["values"].items():
                for guess, count in row.items():
                    confusion[truth][guess] += count
        for name in SEVERITIES:
            severities[name] += metrics["findings"]["by_severity"][name]
        for key in coverage:
            coverage[key] += metrics["requirements_coverage"][key]
        traced += metrics["traceability"]["findings_with_file_line_evidence"]
        findings += metrics["traceability"]["findings_total"]

    pooled = confusion_scores(confusion)
    evaluated = sum(sum(row.values()) for row in confusion.values())
    labelled = [case["ground_truth"] for case in per_case.values() if case["ground_truth"]]
    return {
        "cases": sorted(per_case),
        "per_case": per_case,
        "aggregate": {
            "evaluated_requirements": evaluated,
            "accuracy": pooled["accuracy"],
            "micro": {"precision": pooled["accuracy"], "recall": pooled["accuracy"], "f1": pooled["accuracy"]},
            "macro_by_class": {
                "precision": pooled["macro_precision"],
                "recall": pooled["macro_recall"],
                "f1": pooled["macro_f1"],
            },
            "positive_class": {
                "class": pooled["positive_class"],
                "precision": pooled["precision"],
                "recall": pooled["recall"],
                "f1": pooled["f1"],
            },
            "per_class": pooled["per_class"],
            "confusion_matrix": {"rows": "real", "columns": "predicho", "values": confusion},
            "mean_over_cases": {key: _mean([case[key] for case in labelled]) for key in CASE_KEYS},
            "requirements_coverage": {
                **coverage,
                "ratios": {name: _ratio(coverage[name], coverage["total"]) for name in COVERAGE_CLASSES},
            },
            "findings_by_severity": severities,
            "findings_total": findings,
            "traceability": {
                "findings_with_file_line_evidence": traced,
                "findings_total": findings,
                "ratio": _ratio(traced, findings),
            },
        },
        "definitions": {
            "micro": "P/R/F1 sobre la matriz combinada; con una etiqueta por requisito equivalen a la accuracy",
            "macro_by_class": "media de P/R/F1 por clase (clases con soporte) sobre la matriz combinada",
            "positive_class": "P/R/F1 binarios de 'implementado' sobre la matriz combinada",
            "mean_over_cases": "media aritmética de las métricas de cada caso",
            "rounding_decimals": DECIMALS,
        },
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--cases", nargs="*", help="Casos a resumir (por defecto, todos).")
    parser.add_argument("--results-dir", type=Path, default=ROOT,
                        help="Directorio que contiene results/ (por defecto, la raíz del repositorio).")
    args = parser.parse_args(argv)
    cases = sorted(args.cases or available_cases())
    results_dir = args.results_dir.resolve()
    missing = [case for case in cases if not result_paths(results_dir, case)["metrics"].is_file()]
    if missing:
        print(f"Faltan métricas de: {', '.join(missing)}. Ejecute antes esos casos.")
        return 2
    summary = summarize(cases, results_dir)
    target = results_dir / "results" / "summary_metrics.json"
    digest = write_canonical(target, summary)
    aggregate = summary["aggregate"]
    print(f"Casos: {', '.join(cases)} ({aggregate['evaluated_requirements']} requisitos)")
    print(f"Accuracy / micro-F1: {aggregate['accuracy']} | macro-F1: {aggregate['macro_by_class']['f1']} | "
          f"F1 'implementado': {aggregate['positive_class']['f1']} | trazabilidad: {aggregate['traceability']['ratio']}")
    print(f"Resumen: {target.relative_to(results_dir).as_posix()} sha256={digest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
