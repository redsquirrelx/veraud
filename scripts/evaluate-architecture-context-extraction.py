"""Fixed-corpus extraction evaluation. Models run only with explicit --real."""

import argparse
import asyncio
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from time import monotonic
from types import SimpleNamespace
from typing import get_args
from unittest.mock import patch

from server.agents.architecture_context import extraction
from server.agents.architecture_context.config import ArchitectureContextConfig
from server.agents.architecture_context.schemas import (
    CategoryAssessment,
    KnowledgeClaim,
    RetrievalCategory,
)
from server.infrastructure.llm.resources import close_model_clients
from server.run_architecture_context import create_planning_model
from server.runtimes.investigation.structured import safe_diagnostic
from server.runtimes.repository.budgeted_model import BudgetedModel
from server.runtimes.repository.shared_tokens import SharedTokenBudget
from server.runtimes.repository.timing import ActiveDeadline
from server.services.document_indexing import DocumentRecord, DocumentSection


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def content_hash(section):
    return hashlib.sha256(section.content.encode("utf-8")).hexdigest()


def load_sample(manifest, source):
    state = source["state"]
    sections = [DocumentSection.model_validate(item) for item in state["retrieved_sections"]]
    selected = {}
    if len({item["key"] for item in manifest["sections"]}) != len(manifest["sections"]):
        raise ValueError("Duplicate sample section key")
    for selector in manifest["sections"]:
        matches = [item for item in sections if item.path == selector["path"] and item.start_line == selector["start_line"]]
        if len(matches) != 1:
            raise ValueError(f"Sample section missing or ambiguous: {selector['key']}")
        item = matches[0]
        if item.commit != manifest["commit"] or content_hash(item) != selector["sha256"]:
            raise ValueError(f"Sample content/commit mismatch: {selector['key']}")
        if len(item.content.splitlines(keepends=True)) != item.end_line - item.start_line + 1:
            raise ValueError("Sample original line range mismatch")
        selected[selector["key"]] = item
    if len({fact["id"] for fact in manifest["facts"]}) != len(manifest["facts"]):
        raise ValueError("Duplicate expected fact")
    for fact in manifest["facts"]:
        section = selected[fact["section"]]
        if (fact["category"] not in get_args(RetrievalCategory)
                or not section.start_line <= fact["line"] <= section.end_line
                or not fact["all_of"] or any(
                    not alternatives or any(not isinstance(term, str) or not term.strip() for term in alternatives)
                    for alternatives in fact["all_of"]
                )):
            raise ValueError(f"Invalid expected fact: {fact['id']}")
    return selected


def normalize(text):
    return " " + re.sub(r"[^a-z0-9]+", " ", text.casefold()).strip() + " "


def score_sample(manifest, selected, claims, retrieved, statuses):
    """Candidate lexical matches only: never equate this with semantic recall."""
    sources = {(item.path, item.start_line): item for item in retrieved}
    rows = []
    for fact in manifest["facts"]:
        expected = selected[fact["section"]]
        actual = sources.get((expected.path, expected.start_line))
        if actual is not None and (actual.commit != manifest["commit"] or content_hash(actual) != content_hash(expected)):
            raise ValueError("Inspection source differs from the fixed sample")
        matches = []
        if actual is not None:
            lines = actual.content.splitlines(keepends=True)
            for position, claim in enumerate(claims):
                cited = any(
                    evidence.section_id == actual.section_id
                    and actual.start_line <= evidence.start_line <= fact["line"] <= evidence.end_line <= actual.end_line
                    and evidence.quote == "".join(lines[evidence.start_line - actual.start_line:evidence.end_line - actual.start_line + 1])
                    for evidence in claim.evidence
                )
                text = normalize(claim.subject + " " + claim.statement)
                if cited and all(any(normalize(term) in text for term in group) for group in fact["all_of"]):
                    matches.append(position)
        aligned = [position for position in matches if claims[position].category == fact["category"]]
        outcome = (
            "not_retrieved" if actual is None else
            "candidate_match_expected_category" if aligned else
            "candidate_match_other_category" if matches else
            "retrieved_unprocessed" if statuses.get(actual.section_id) != "completed" else
            "retrieved_processed_no_lexical_match"
        )
        rows.append({**fact, "outcome": outcome, "matching_claims": matches, "category_aligned_claims": aligned})
    return {
        "expected_facts": len(rows),
        "candidate_matches": sum(bool(item["matching_claims"]) for item in rows),
        "category_aligned_matches": sum(bool(item["category_aligned_claims"]) for item in rows),
        "outcomes": dict(Counter(item["outcome"] for item in rows)),
        "by_category": {category: {
            "expected": sum(item["category"] == category for item in rows),
            "candidate_matches": sum(item["category"] == category and bool(item["matching_claims"]) for item in rows),
            "category_aligned": sum(item["category"] == category and bool(item["category_aligned_claims"]) for item in rows),
        } for category in get_args(RetrievalCategory)},
        "facts": rows,
        "requires_semantic_review": True,
    }


class ExtractionOnlyModel:
    """Use the production extractor; coverage judgment is outside this experiment."""

    def __init__(self, managed):
        self.managed = managed
        self.limits = managed.limits
        self.gateway = managed.gateway

    async def call(self, prompt, *, schema):
        if schema is CategoryAssessment:
            category = read_category(prompt)
            return SimpleNamespace(content=CategoryAssessment(
                category=category, sufficient=False,
                rationale="Offline coverage stub: coverage is not measured in this extraction experiment.",
            ).model_dump_json())
        return await self.managed.call(prompt, schema=schema)


def read_category(prompt):
    return json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])["category"]


async def evaluate(args, manifest, source, selected):
    client, settings = create_planning_model(SimpleNamespace(
        agent_config=args.agent_config, provider=None, model=None, max_output_tokens=12000,
    ))
    reports = []
    variants = [("without_reviews", 12, 0), ("current_reviews", 12, 2), ("smaller_batches", 4, 0)]
    documents = [DocumentRecord.model_validate(item) for item in source["state"]["documents"]]
    (args.output / "model.json").write_text(json.dumps({
        "provider": settings.provider, "name": settings.name, "temperature": settings.temperature,
        "max_output_tokens": 12000, "repetitions": args.repetitions,
        "variants": [name for name, _, _ in variants],
        "planned_experiments": args.repetitions * len(variants),
        "coverage_evaluation": "Offline stub only; coverage is not measured by this experiment.",
    }, indent=2), encoding="utf-8")
    try:
        for repeat in range(args.repetitions):
            for name, batch_size, reviews in (variants if repeat % 2 == 0 else list(reversed(variants))):
                limits = ArchitectureContextConfig(max_output_tokens=12000, max_detail_reviews=reviews)
                managed = BudgetedModel(client, limits, SharedTokenBudget(limits.max_total_tokens), ActiveDeadline(limits.timeout_seconds))
                started = monotonic()
                result = None
                report = {"variant": name, "repeat": repeat + 1, "batch_size": batch_size, "review_limit": reviews}
                try:
                    # Test-process override only; no production file or default is changed.
                    with patch.object(extraction, "_MAX_SECTIONS_PER_BATCH", batch_size):
                        result = await extraction.extract_knowledge({
                            "retrieved_sections": list(selected.values()), "documents": documents,
                        }, model=ExtractionOnlyModel(managed))
                    claims = result["knowledge"]
                    report.update(
                        stop_reason=result.get("context_stop_reason"),
                        section_status=result["extraction_section_status"],
                        detail_reviews_used=result.get("detail_reviews_used", 0),
                        claims=len(claims),
                        score=score_sample(manifest, selected, claims, list(selected.values()), result["extraction_section_status"]),
                        successful_extraction=(not result.get("context_stop_reason") and all(
                            value == "completed" for value in result["extraction_section_status"].values()
                        )),
                    )
                except (ValueError, TypeError, KeyError, RuntimeError, OSError) as error:
                    report["error"] = safe_diagnostic(error)
                report.update(seconds=round(monotonic() - started, 3), model_calls=len(managed.gateway.calls),
                              usage=managed.gateway.usage_totals())
                stem = f"{repeat + 1}-{name}"
                if result is not None:
                    (args.output / f"{stem}-claims.json").write_text(json.dumps(
                        [item.model_dump(mode="json") for item in result["knowledge"]], ensure_ascii=False, indent=2,
                    ), encoding="utf-8")
                (args.output / f"{stem}.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
                reports.append(report)
                (args.output / "experiments.json").write_text(json.dumps(reports, ensure_ascii=False, indent=2), encoding="utf-8")
                print(json.dumps({key: report.get(key) for key in ("variant", "repeat", "seconds", "model_calls", "claims", "stop_reason", "error")}
                                 | {"candidate_matches": report.get("score", {}).get("candidate_matches")}), flush=True)
                if managed.gateway.stopped:
                    return False  # Do not keep submitting experiments after exhausted provider recovery.
    finally:
        await close_model_clients([client])
    return all(not item.get("error") and item.get("successful_extraction") for item in reports)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, default=Path(__file__).resolve().parents[1] / "agent-server/tests/fixtures/architecture_context_extraction_sample.json")
    parser.add_argument("--source-result", type=Path, required=True, help="Existing diagnostic result containing the pinned sample sections")
    parser.add_argument("--inspect-result", type=Path, action="append", default=[])
    parser.add_argument("--output", type=Path, required=True, help="New artifact directory; existing paths are not overwritten")
    parser.add_argument("--real", action="store_true", help="Explicitly authorize real extraction calls; no coverage calls")
    parser.add_argument("--repetitions", type=int, default=2, choices=range(1, 6))
    parser.add_argument("--agent-config", default="architecture_context")
    args = parser.parse_args()
    manifest, source = read_json(args.manifest), read_json(args.source_result)
    selected = load_sample(manifest, source)
    args.output.mkdir(parents=True, exist_ok=False)
    (args.output / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    (args.output / "sample.json").write_text(json.dumps(
        {key: item.model_dump(mode="json") for key, item in selected.items()}, ensure_ascii=False, indent=2,
    ), encoding="utf-8")
    inspections = []
    for path in args.inspect_result or [args.source_result]:
        state = read_json(path)["state"]
        claims = [KnowledgeClaim.model_validate(item) for item in state["knowledge"]]
        retrieved = [DocumentSection.model_validate(item) for item in state["retrieved_sections"]]
        score = score_sample(manifest, selected, claims, retrieved, state.get("extraction_section_status", {}))
        inspections.append({"path": str(path), "score": score})
        print(json.dumps({"inspection": str(path), "outcomes": score["outcomes"]}), flush=True)
    (args.output / "inspections.json").write_text(json.dumps(inspections, ensure_ascii=False, indent=2), encoding="utf-8")
    print(manifest["scoring_note"], flush=True)
    return int(not asyncio.run(evaluate(args, manifest, source, selected))) if args.real else 0


if __name__ == "__main__":
    raise SystemExit(main())
