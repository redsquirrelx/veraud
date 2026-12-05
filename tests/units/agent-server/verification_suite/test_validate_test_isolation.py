"""Focused tests for the evidence-grounded validation harness."""

import hashlib
import json
import runpy
import sys
from pathlib import Path

import pytest

MODULE = Path(__file__).resolve().parents[4] / "agent-server" / "src/test-agents/validate_test_isolation.py"
sys.path.insert(0, str(MODULE.parent))
v = runpy.run_path(str(MODULE))


def _finding(path="src/harborcold/application/receiving.py", start=5, end=5,
             component="ReceivingService"):
    return {
        "id": "f1", "title": "SQLite created inside the service",
        "description": "SqliteLotLedger construction blocks substitution",
        "justification": "self._ledger = SqliteLotLedger(...) in the constructor",
        "modularity_impact": component, "recommendation": "inject the ledger",
        "components": [path],
        "evidence": [{
            "id": "retrieval:1", "path": path, "commit": "abc123",
            "commit_verification": "exact", "start_line": start, "end_line": end,
            "git_blob_id": "blob", "content_hash": "hash",
        }],
    }


def _case():
    return {
        "id": "HC-TI-01", "component": "ReceivingService",
        "category": "construction-side-effect",
        "code_evidence": {
            "path": "src/harborcold/application/receiving.py",
            "start_line": 5, "end_line": 5,
            "exact_excerpt": 'self._ledger = SqliteLotLedger("runtime/lots.sqlite")',
        },
    }


def test_deterministic_checks_accept_grounded_finding(tmp_path, monkeypatch):
    root = tmp_path / "src/harborcold/application"
    root.mkdir(parents=True)
    source = root / "receiving.py"
    lines = ["", "", "", "", 'self._ledger = SqliteLotLedger("runtime/lots.sqlite")']
    text = "\n".join(lines) + "\n"
    source.write_text(text, encoding="utf-8")
    payload = source.read_bytes()
    blob = hashlib.sha1(b"blob " + str(len(payload)).encode() + b"\x00" + payload).hexdigest()
    finding = _finding()
    finding["evidence"][0]["git_blob_id"] = blob
    finding["evidence"][0]["content_hash"] = hashlib.sha256(payload).hexdigest()

    monkeypatch.setitem(v["deterministic_checks"].__globals__, "_find_source",
                        lambda artifacts_dir, commit, path: source)

    result = {"commit": "abc123"}
    cache = {"src/harborcold/application/receiving.py": lines}
    checks = v["deterministic_checks"](finding, _case(), result, tmp_path, cache)
    assert checks["strict_ok"] is True
    assert all(checks[key] for key in (
        "path_ok", "commit_ok", "blob_ok", "content_ok", "line_ok",
        "mechanism_ok", "component_ok"))


def test_deterministic_checks_reject_wrong_path(tmp_path, monkeypatch):
    monkeypatch.setitem(v["deterministic_checks"].__globals__, "_find_source",
                        lambda artifacts_dir, commit, path: None)
    finding = _finding(path="src/harborcold/application/other.py")
    checks = v["deterministic_checks"](
        finding, _case(), {"commit": "abc123"}, tmp_path, {})
    assert checks["strict_ok"] is False
    assert checks["path_ok"] is False


def test_violates_control_uses_components_and_evidence():
    controls = [{"id": "C1", "path": "src/harborcold/domain/rules.py"}]
    finding = {"components": ["other.py"], "evidence": [{"path": "src/harborcold/domain/rules.py"}]}
    assert v["violates_control"](finding, controls) is True
    assert v["violates_control"]({"components": ["other.py"], "evidence": []}, controls) is False


def test_is_complete_rejects_inconclusive_and_provider_errors():
    result = {
        "termination_reason": "investigations_completed", "deferred_stages": [],
        "plan": {"hypotheses": [{"id": "h1"}, {"id": "h2"}]},
        "investigation_results": [
            {"investigation_id": "h1", "status": "finding_candidate"},
            {"investigation_id": "h2", "status": "inconclusive"},
        ],
        "limitations": [],
    }
    ok, reasons = v["is_complete"](result)
    assert not ok and "inconclusive_investigations" in reasons
    result["investigation_results"][1]["status"] = "no_finding"
    result["limitations"] = ["investigate: provider_request: 503"]
    ok, reasons = v["is_complete"](result)
    assert not ok and "provider_error" in reasons


def test_cohen_kappa_perfect_and_disagreeing():
    assert v["cohen_kappa"](["a", "b"], ["a", "b"]) == pytest.approx(1.0)
    value = v["cohen_kappa"](["a", "b"], ["b", "a"])
    assert value is not None and value < 0


def test_normalize_defects_accepts_list_evidence():
    defects = {"confirmed_cases": [{
        "id": "X", "code_evidence": [{"path": "src/x.py", "line_start": 2,
                                      "line_end": 3, "snippet": "foo()"}],
    }], "negative_controls": [{"id": "C", "code_evidence": {"path": "src/c.py"}}]}
    out = v["normalize_defects"](defects)
    assert out["confirmed_cases"][0]["code_evidence"]["exact_excerpt"] == "foo()"
    assert out["negative_controls"][0]["path"] == "src/c.py"


def pair_response(**overrides):
    return {"substitution_blocked": True, "effect_uncontrollable": False,
            "consumer_identified": True, "not_legitimate_bootstrap": True,
            "evidence_supports_claim": True, "reason": "Concrete dependency has no seam.",
            "quoted_evidence": "SqliteLotLedger()", **overrides}


@pytest.mark.parametrize("override,accepted,error", [
    ({}, True, None),
    ({"substitution_blocked": "false"}, False, "invalid_structured_response"),
    ({"not_legitimate_bootstrap": False}, False, None),
    ({"quoted_evidence": "invented source"}, False, "unverifiable_quote"),
])
def test_judge_pair_enforces_rubric_and_source_quotes(monkeypatch, override, accepted, error):
    fn = v["judge_pair"]
    response = json.dumps(pair_response(**override))
    monkeypatch.setitem(fn.__globals__, "_invoke_with_retry", lambda *args: response)
    verdict = fn(object(), _case(), _finding(), "SqliteLotLedger()")
    assert verdict["confirmed_tp"] is accepted
    assert verdict.get("judge_error") == error


def test_provider_failure_abstains_instead_of_rejecting(monkeypatch):
    fn = v["judge_pair"]
    monkeypatch.setitem(fn.__globals__, "_invoke_with_retry", lambda *args: None)
    verdict = fn(object(), _case(), _finding(), "SqliteLotLedger()")
    assert verdict["judge_error"] == "provider_unavailable"


def test_semantic_aggregate_excludes_unjudged_runs():
    metrics = {"tp": 8, "fp": 0, "fn": 0}
    row = {"repo": "harborcold", "complete": True, "semantic_pending": True,
           "strict": metrics, "textual": metrics}
    strict = v["aggregate"]([row], "strict")
    assert strict["runs"] == 0 and strict["pending_runs"] == 1
    assert strict["precision"] is None
    assert v["aggregate"]([row], "textual")["tp"] == 8


def test_human_review_requires_explicit_opt_in():
    with pytest.raises(SystemExit) as exc:
        v["main"](["--review-queue", "never-written.csv"])
    assert exc.value.code == 2
