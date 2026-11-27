"""Development harness: score an agent result against an evaluator-only fixture.

The *-defects.json files are measurement oracles, never agent inputs. They
are not exposed to the agent and are not imported by any runtime code; this
script only compares outputs after a run.

Matching (documented, deterministic):
- Component match: the expected code_evidence.path appears in a finding's
  components, or the expected component class name appears in the finding
  text (title/description/justification/modularity_impact/recommendation),
  case-insensitively.
- Mechanism match: any identifier token (len >= 4) from the expected
  code_evidence.exact_excerpt, or any meaningful token of the expected
  category, appears in the finding text (case-insensitive).
- A case counts as detected when both match in the same finding.
- A negative control counts as respected when no finding component-matches
  the control's path/evidence path; a finding there is a control false positive.

Metrics:
- tp: distinct confirmed cases matched by at least one finding.
- fn: confirmed cases with no matching finding.
- fp_controls: findings on negative-control paths (policy A).
- fp_extra: findings that match no confirmed case and no control (policy B).
  Under closed-world policy B, fp = fp_controls + fp_extra.
- precision/recall/f1 are reported for both policies; `--fp-policy` selects
  which policy drives the headline `fp/precision/f1` and the exit code.

Usage:
  uv run python src/test-agents/evaluate_test_isolation.py --result out.json --defects examples/harborcold-01/harborcold-01-defects.json
  uv run python src/test-agents/evaluate_test_isolation.py --case out.json defects.json --case out2.json defects2.json --many
"""

import argparse
import json
import re
import sys
from pathlib import Path

_CATEGORY_STOPWORDS = frozenset({
    "the", "and", "for", "with", "that", "this", "from", "into", "onto", "sobre",
    "para", "con", "una", "unos", "como", "porque", "where", "when",
})


def _tokens(text):
    return {token.lower() for token in re.findall(r"[A-Za-z0-9_.]+", text or "")
        if len(token) >= 4}


def _identifier_tokens(excerpt):
    raw = re.findall(r"[A-Za-z_][A-Za-z0-9_]{2,}", excerpt or "")
    tokens = {token.lower() for token in raw if len(token) >= 4}
    dotted = re.findall(r"[A-Za-z_][A-Za-z0-9_]*\.[A-Za-z_][A-Za-z0-9_]*", excerpt or "")
    return tokens | {token.lower() for token in dotted}


def _finding_text(finding):
    parts = [finding.get(field, "") for field in (
        "title", "description", "justification", "modularity_impact", "recommendation")]
    return " ".join(parts)


def _component_match(finding, case):
    path = (case.get("code_evidence") or {}).get("path", "")
    if path and path in (finding.get("components") or []):
        return True
    component = case.get("component", "")
    return bool(component and component.lower() in _finding_text(finding).lower())


def _control_match(finding, control):
    """A control is violated only if the finding points at the control itself."""
    path = control.get("path", "")
    if not path:
        return False
    if path in (finding.get("components") or []):
        return True
    evidence_paths = [item.get("path", "") for item in finding.get("evidence") or []]
    return path in evidence_paths


def _mechanism_match(finding, case):
    text = _finding_text(finding).lower()
    excerpt_tokens = _identifier_tokens((case.get("code_evidence") or {}).get("exact_excerpt", ""))
    if any(token in text for token in excerpt_tokens):
        return True
    category_tokens = {token for token in re.split(r"[-_]", case.get("category", "").lower())
        if len(token) >= 4 and token not in _CATEGORY_STOPWORDS}
    return any(token in text for token in category_tokens)


def _prf(tp, fp, fn):
    precision = tp / (tp + fp) if tp + fp else None
    recall = tp / (tp + fn) if tp + fn else None
    f1 = (2 * precision * recall / (precision + recall)) if precision is not None and recall is not None and precision + recall else None
    return {"precision": precision, "recall": recall, "f1": f1}


def evaluate(result, defects, fp_policy="controls"):
    """Return (human lines, summary). `fp_policy` selects headline FP semantics."""
    findings = result.get("findings") or []
    cases = defects.get("confirmed_cases", [])
    controls = defects.get("negative_controls", [])
    lines = []
    detected = []
    matched_findings = set()
    for case in cases:
        matches = [finding for finding in findings
            if _component_match(finding, case) and _mechanism_match(finding, case)]
        lines.append(f"{case['id']}: {'DETECTED by ' + ', '.join(item.get('id', '') for item in matches) if matches else 'MISSED'}")
        if matches:
            detected.append(case["id"])
            matched_findings.update(item.get("id", "") for item in matches)
    false_positives = []
    control_findings = set()
    for control in controls:
        hits = [finding.get("id") for finding in findings if _control_match(finding, control)]
        lines.append(f"{control['id']}: {'RESPECTED' if not hits else 'FALSE POSITIVE by ' + ', '.join(hits)}")
        if hits:
            false_positives.append(control["id"])
            control_findings.update(hits)
    extra_findings = [finding.get("id") for finding in findings
        if finding.get("id") not in matched_findings and finding.get("id") not in control_findings]
    missed = [case["id"] for case in cases if case["id"] not in detected]
    tp, fn = len(detected), len(missed)
    fp_controls, fp_extra = len(false_positives), len(extra_findings)
    fp = fp_controls if fp_policy == "controls" else fp_controls + fp_extra
    summary = {
        "fixture": defects.get("fixture"),
        "expected_findings": len(cases),
        "detected": tp,
        "missed": missed,
        "negative_controls": len(controls),
        "false_positives": false_positives,  # control FPs (policy A)
        "total_findings": len(findings),
        "findings_ids": [finding.get("id") for finding in findings],
        "tp": tp, "fn": fn,
        "fp_controls": fp_controls, "fp_extra": fp_extra,
        "fp_policy": fp_policy, "fp": fp,
        "metrics_controls": _prf(tp, fp_controls, fn),
        "metrics_closed": _prf(tp, fp_controls + fp_extra, fn),
        "precision": _prf(tp, fp, fn)["precision"],
        "recall": _prf(tp, fp, fn)["recall"],
        "f1": _prf(tp, fp, fn)["f1"],
        "matched_finding_ids": sorted(matched_findings),
        "extra_finding_ids": extra_findings,
        "clean": fn == 0 and fp == 0,
    }
    return lines, summary


def _print_summary(summary):
    m = summary["metrics_controls"]
    c = summary["metrics_closed"]
    print(f"fixture: {summary['fixture']}  TP={summary['tp']} FN={summary['fn']} "
          f"FP(controls)={summary['fp_controls']} FP(extra)={summary['fp_extra']} "
          f"| policy={summary['fp_policy']} FP={summary['fp']} "
          f"P={summary['precision']} R={summary['recall']} F1={summary['f1']}")
    print(f"  A(controls): P={m['precision']} R={m['recall']} F1={m['f1']}")
    print(f"  B(closed):   P={c['precision']} R={c['recall']} F1={c['f1']}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--result", type=Path)
    parser.add_argument("--defects", type=Path)
    parser.add_argument("--case", nargs=2, action="append", metavar=("RESULT", "DEFECTS"),
        help="Repeatable (result, defects) pair for --many aggregation.")
    parser.add_argument("--many", action="store_true", help="Aggregate --case pairs; print per-fixture metrics and a micro/macro summary.")
    parser.add_argument("--fp-policy", choices=("controls", "closed"), default="controls",
        help="Policy for headline FP/precision/f1 and exit code (default: controls).")
    parser.add_argument("--json", action="store_true", help="Print only JSON summary.")
    args = parser.parse_args()

    pairs = []
    if args.many:
        if not args.case:
            parser.error("--many requires at least one --case RESULT DEFECTS pair")
        pairs = [(Path(result), Path(defects)) for result, defects in args.case]
    else:
        if not args.result or not args.defects:
            parser.error("--result and --defects are required without --many")
        pairs = [(args.result, args.defects)]

    summaries = []
    for result_path, defects_path in pairs:
        result = json.loads(result_path.read_text(encoding="utf-8"))
        defects = json.loads(defects_path.read_text(encoding="utf-8"))
        lines, summary = evaluate(result, defects, fp_policy=args.fp_policy)
        summaries.append((lines, summary))

    if args.many:
        tps = [item["tp"] for _, item in summaries]
        fns = [item["fn"] for _, item in summaries]
        fps = [item["fp"] for _, item in summaries]
        expected = sum(item["expected_findings"] for _, item in summaries)
        totals = {
            "fixtures": len(summaries),
            "tp": sum(tps), "fn": sum(fns), "fp": sum(fps),
            "expected_findings": expected,
            "micro": _prf(sum(tps), sum(fps), sum(fns)),
            "macro": {
                "precision": sum(item["precision"] or 0 for _, item in summaries) / len(summaries),
                "recall": sum(item["recall"] or 0 for _, item in summaries) / len(summaries),
                "f1": sum(item["f1"] or 0 for _, item in summaries) / len(summaries),
            },
            "per_fixture": [item for _, item in summaries],
            "clean": all(item["clean"] for _, item in summaries),
        }
        if args.json:
            print(json.dumps(totals, ensure_ascii=False, indent=2))
            return 0 if totals["clean"] else 1
        for _, summary in summaries:
            _print_summary(summary)
            if summary["missed"]:
                print(f"  missed: {', '.join(summary['missed'])}")
            if summary["extra_finding_ids"]:
                print(f"  extra findings (no confirmed case / control): {', '.join(summary['extra_finding_ids'])}")
        print(f"TOTAL fixtures={totals['fixtures']} TP={totals['tp']} FN={totals['fn']} FP={totals['fp']} "
              f"micro={totals['micro']} macro={totals['macro']}")
        return 0 if totals["clean"] else 1

    lines, summary = summaries[0]
    if args.json:
        print(json.dumps(summary, ensure_ascii=False, indent=2))
        return 0 if summary["clean"] else 1
    _print_summary(summary)
    for line in lines:
        print(f"  {line}")
    if summary["missed"]:
        print(f"missed: {', '.join(summary['missed'])}")
    if summary["extra_finding_ids"]:
        print(f"extra findings (no confirmed case / control): {', '.join(summary['extra_finding_ids'])}")
    return 0 if summary["clean"] else 1


if __name__ == "__main__":
    sys.exit(main())
