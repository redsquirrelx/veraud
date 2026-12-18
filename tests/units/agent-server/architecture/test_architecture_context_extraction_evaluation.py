"""The evaluation must not confuse lexical guesses, category labels and retrieval."""

import hashlib
import importlib.util
import json
import sys
from pathlib import Path

import pytest

from server.agents.architecture_context.schemas import KnowledgeClaim
from server.services.document_indexing import DocumentSection


@pytest.fixture
def evaluator():
    path = Path(__file__).resolve().parents[4] / "scripts/evaluate-architecture-context-extraction.py"
    spec = importlib.util.spec_from_file_location("extraction_evaluation", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture
def sample():
    section = DocumentSection(
        index_id="i", repository_id="r", commit="c", path="flows.md", content_hash="h", line_count=3,
        section_id="s", start_line=1, end_line=3, headings=(),
        content="# Flow\nGateway calls Policy.check.\nUnrelated content.\n",
    )
    manifest = {
        "commit": "c",
        "sections": [{"key": "flow", "path": "flows.md", "start_line": 1,
                      "sha256": hashlib.sha256(section.content.encode()).hexdigest()}],
        "facts": [{"id": "call", "section": "flow", "line": 2, "category": "relationships",
                   "all_of": [["Gateway"], ["Policy"], ["check"]]}],
    }
    claim = KnowledgeClaim(
        category="responsibilities", subject="Gateway", statement="Calls Policy.check.",
        certainty="explicit", reasoning="Documented", section_ids=["s"],
        evidence=[{"section_id": "s", "start_line": 2, "end_line": 2, "quote": "Gateway calls Policy.check.\n"}],
    )
    return manifest, section, claim


def test_score_separates_information_from_classification_and_does_not_double_count(evaluator, sample):
    manifest, section, claim = sample
    score = evaluator.score_sample(manifest, {"flow": section}, [claim, claim], [section], {"s": "completed"})
    assert score["candidate_matches"] == 1
    assert score["category_aligned_matches"] == 0
    assert score["outcomes"] == {"candidate_match_other_category": 1}
    assert score["requires_semantic_review"] is True


@pytest.mark.parametrize("wrong_quote", [False, True])
def test_keywords_without_correct_evidence_do_not_count(evaluator, sample, wrong_quote):
    manifest, section, claim = sample
    evidence = claim.evidence[0].model_copy(update=(
        {"quote": "fabricated"} if wrong_quote else
        {"start_line": 3, "end_line": 3, "quote": "Unrelated content.\n"}
    ))
    claim = claim.model_copy(update={"evidence": [evidence]})
    score = evaluator.score_sample(manifest, {"flow": section}, [claim], [section], {"s": "completed"})
    assert score["candidate_matches"] == 0
    assert score["outcomes"] == {"retrieved_processed_no_lexical_match": 1}


def test_missing_retrieval_is_not_reported_as_extraction_failure(evaluator, sample):
    manifest, section, claim = sample
    score = evaluator.score_sample(manifest, {"flow": section}, [claim], [], {})
    assert score["outcomes"] == {"not_retrieved": 1}


def test_changed_source_is_rejected_before_evaluation(evaluator, sample):
    manifest, section, _ = sample
    source = {"state": {"retrieved_sections": [section.model_dump()]}}
    assert evaluator.load_sample(manifest, source)["flow"] == section
    source["state"]["retrieved_sections"][0]["content"] = "Changed source\n"
    with pytest.raises(ValueError, match="mismatch"):
        evaluator.load_sample(manifest, source)


def test_cli_does_not_construct_models_without_explicit_real_flag(evaluator, sample, tmp_path, monkeypatch):
    manifest, section, claim = sample
    manifest["scoring_note"] = "Lexical candidates only."
    manifest_path, source_path = tmp_path / "manifest.json", tmp_path / "source.json"
    manifest_path.write_text(json.dumps(manifest), encoding="utf-8")
    source_path.write_text(json.dumps({"state": {
        "retrieved_sections": [section.model_dump()], "knowledge": [claim.model_dump()],
        "extraction_section_status": {"s": "completed"},
    }}), encoding="utf-8")

    def forbidden(*args, **kwargs):
        pytest.fail("Offline evaluation must not construct or call a provider")

    monkeypatch.setattr(evaluator, "create_planning_model", forbidden)
    monkeypatch.setattr(sys, "argv", ["evaluate", "--manifest", str(manifest_path),
                                      "--source-result", str(source_path), "--output", str(tmp_path / "results")])
    assert evaluator.main() == 0
    assert (tmp_path / "results/inspections.json").exists()
