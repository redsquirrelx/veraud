"""Métricas reproducibles de una ejecución de Adecuación Funcional.

Todas las razones se redondean a 4 decimales; una razón sin denominador es null.
"""

from __future__ import annotations

from collections import Counter
from typing import Any

DECIMALS = 4

# Estado del agente -> categoría de cobertura.
STATUS_TO_COVERAGE = {
    "cumple": "implementado",
    "evidencia_insuficiente": "parcial",
    "no_cumple": "no_implementado",
}
COVERAGE_CLASSES = ("implementado", "parcial", "no_implementado")

# Un requisito no cumplido es un hallazgo; los hallazgos exploratorios ya
# vienen clasificados por el agente.
REQUIREMENT_SEVERITY = {"no_cumple": "alta", "evidencia_insuficiente": "media"}
EXPLORATORY_SEVERITY = {"no_verificado": "media", "probable": "baja", "confirmado": "informativa"}
SEVERITIES = ("alta", "media", "baja", "informativa")


def _ratio(numerator: int, denominator: int) -> float | None:
    return round(numerator / denominator, DECIMALS) if denominator else None


def _f1(precision: float | None, recall: float | None) -> float | None:
    if precision is None or recall is None:
        return None
    if precision + recall == 0:
        return 0.0
    return round(2 * precision * recall / (precision + recall), DECIMALS)


def _traceable(evidence: list[dict[str, Any]]) -> bool:
    """Evidencia archivo:línea: al menos una ubicación con ruta y línea inicial."""
    return any(item.get("file_path") and item.get("start_line") for item in evidence)


def _coverage(results: list[dict[str, Any]]) -> dict[str, Any]:
    counts = Counter(STATUS_TO_COVERAGE[item["status"]] for item in results)
    total = len(results)
    return {
        "total": total,
        **{name: counts.get(name, 0) for name in COVERAGE_CLASSES},
        "ratios": {name: _ratio(counts.get(name, 0), total) for name in COVERAGE_CLASSES},
    }


def _findings(result: dict[str, Any]) -> list[dict[str, Any]]:
    findings = []
    for item in result.get("requirements_based", {}).get("results", []):
        if item["status"] in REQUIREMENT_SEVERITY:
            findings.append({
                "source": "requirements_based",
                "severity": REQUIREMENT_SEVERITY[item["status"]],
                "traceable": _traceable(item.get("evidence", [])),
            })
    for item in (result.get("exploratory") or {}).get("findings", []):
        findings.append({
            "source": "exploratory",
            "severity": EXPLORATORY_SEVERITY[item["classification"]],
            "traceable": _traceable(item.get("evidence", [])),
        })
    return findings


def _findings_summary(findings: list[dict[str, Any]]) -> dict[str, Any]:
    severities = Counter(item["severity"] for item in findings)
    return {
        "total": len(findings),
        "by_severity": {name: severities.get(name, 0) for name in SEVERITIES},
    }


def _traceability(findings: list[dict[str, Any]], results: list[dict[str, Any]]) -> dict[str, Any]:
    traced = sum(item["traceable"] for item in findings)
    evaluated_traced = sum(_traceable(item.get("evidence", [])) for item in results)
    return {
        "findings_with_file_line_evidence": traced,
        "findings_total": len(findings),
        "ratio": _ratio(traced, len(findings)),
        "requirement_results_with_file_line_evidence": evaluated_traced,
        "requirement_results_total": len(results),
        "requirement_results_ratio": _ratio(evaluated_traced, len(results)),
    }


def confusion_scores(confusion: dict[str, dict[str, int]]) -> dict[str, Any]:
    """Accuracy, P/R/F1 por clase, macro y de la clase positiva a partir de una matriz real x predicho."""
    per_class = {}
    for name in COVERAGE_CLASSES:
        tp = confusion[name][name]
        predicted_count = sum(confusion[truth][name] for truth in COVERAGE_CLASSES)
        actual_count = sum(confusion[name].values())
        precision = _ratio(tp, predicted_count)
        recall = _ratio(tp, actual_count)
        per_class[name] = {
            "precision": precision, "recall": recall, "f1": _f1(precision, recall),
            "support": actual_count,
        }
    present = [name for name in COVERAGE_CLASSES if per_class[name]["support"]]

    def macro(key: str) -> float | None:
        # Una clase real sin predicciones tiene precisión indefinida; cuenta como 0.
        values = [per_class[name][key] or 0.0 for name in present]
        return round(sum(values) / len(values), DECIMALS) if values else None

    total = sum(sum(row.values()) for row in confusion.values())
    correct = sum(confusion[name][name] for name in COVERAGE_CLASSES)
    return {
        "accuracy": _ratio(correct, total),
        # Clase positiva "implementado": precisión/recall/F1 binarios.
        "positive_class": "implementado",
        "precision": per_class["implementado"]["precision"],
        "recall": per_class["implementado"]["recall"],
        "f1": per_class["implementado"]["f1"],
        "macro_precision": macro("precision"),
        "macro_recall": macro("recall"),
        "macro_f1": macro("f1"),
        "per_class": per_class,
    }


def _ground_truth_metrics(results: list[dict[str, Any]], labels: dict[str, Any]) -> dict[str, Any]:
    predicted = {item["requirement_id"]: STATUS_TO_COVERAGE[item["status"]] for item in results}
    expected = {key: value["label"] for key, value in labels.items()}
    common = sorted(set(predicted) & set(expected))
    confusion = {
        truth: {guess: sum(1 for key in common if expected[key] == truth and predicted[key] == guess)
                for guess in COVERAGE_CLASSES}
        for truth in COVERAGE_CLASSES
    }
    return {
        "evaluated_requirements": len(common),
        "missing_predictions": sorted(set(expected) - set(predicted)),
        "unlabeled_predictions": sorted(set(predicted) - set(expected)),
        **confusion_scores(confusion),
        "confusion_matrix": {"rows": "real", "columns": "predicho", "values": confusion},
        "per_requirement": {
            key: {"expected": expected[key], "predicted": predicted[key], "match": expected[key] == predicted[key]}
            for key in common
        },
    }


def compute_metrics(result: dict[str, Any], ground_truth: dict[str, Any] | None) -> dict[str, Any]:
    results = result.get("requirements_based", {}).get("results", [])
    findings = _findings(result)
    return {
        "case_id": result["case_id"],
        "input_sha256": result["input_sha256"]["combined"],
        "requirements_coverage": _coverage(results),
        "findings": {
            **_findings_summary(findings),
            "by_source": {
                source: _findings_summary([item for item in findings if item["source"] == source])
                for source in ("requirements_based", "exploratory")
            },
        },
        "traceability": _traceability(findings, results),
        "ground_truth": (
            _ground_truth_metrics(results, ground_truth["labels"]) if ground_truth else None
        ),
        "definitions": {
            "coverage": STATUS_TO_COVERAGE,
            "requirement_finding_severity": REQUIREMENT_SEVERITY,
            "exploratory_finding_severity": EXPLORATORY_SEVERITY,
            "traceable": "al menos una evidencia con file_path y start_line",
            "rounding_decimals": DECIMALS,
        },
    }
