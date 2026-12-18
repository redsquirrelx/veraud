"""V2 extraction: same evidence validation, broader and cheaper coverage.

Differences from V1 (``..extraction``):
- Coverage requests carry compact catalog metadata (retrieved documents keep
  their exact section ranges; unretrieved paths are a bounded sample plus a
  count) instead of the whole catalog serialized seven times.
- A category assessment is reused when its claims, issues and section states did
  not change, so a round without new documentary input costs fewer calls.
- A coverage request that is still oversized degrades progressively (drop
  optional metadata, then note omitted claims) instead of aborting the category.
- Batch purpose is explicit, so a recovery of a reviewed section is not
  misclassified as a detail review.
- Extraction failures are recorded and exploration continues; only a stopped
  provider sets a terminal stop reason.
"""

import asyncio
import hashlib
import json
import logging
import random
from collections import Counter
from importlib.resources import files
from typing import get_args

from server.infrastructure.tracing_sink import trace_event
from server.runtimes.investigation.provider import lean_schema
from server.runtimes.investigation.structured import parse_structured
from server.runtimes.repository.telemetry import measured_prompt

from ..diversity import assertion_key
from ..extraction import (
    _MAX_EXTRACTION_ATTEMPTS,
    _MAX_SECTIONS_PER_BATCH,
    _coverage_claim,
    _metadata_only,
    _structured_units,
    _unique,
    _validate_batch,
    _validate_section,
)
from ..observability import architecture_context_event, reason_slug
from ..schemas import (
    CategoryAssessment,
    KnowledgeExtraction,
    RetrievalCategory,
)
from .state import ArchitectureContextV2State

logger = logging.getLogger(__name__)

_BUDGET_ERRORS = frozenset(
    {
        "output_token_limit_reached",
        "provider_content_filter",
        "context_budget_exhausted",
        "model_call_budget_exhausted",
        "local_token_budget_exhausted",
        "shared_token_budget_exhausted",
    }
)
_SKIPPED_VIEW_LIMIT = 50


def _section_payload_v2(section):
    """Original lines as [line_number, text]: same text, far less JSON overhead."""
    return {
        "section_id": section.section_id,
        "path": section.path,
        "start_line": section.start_line,
        "end_line": section.end_line,
        "headings": [heading.title for heading in section.headings],
        "lines": [
            [number, text]
            for number, text in enumerate(
                section.content.splitlines(keepends=True), start=section.start_line
            )
        ],
    }


def _sections_per_batch(output_limit):
    """Size a batch from the output allowance instead of truncating later.

    Conservative on purpose: smaller batches were measured to retain more
    per-operation detail, and recall is the primary objective.
    """
    return max(2, min(_MAX_SECTIONS_PER_BATCH, (max(256, output_limit) - 600) // 500))


def _native_structured(model):
    """True when the runtime can enforce the response schema at the provider."""
    return callable(getattr(getattr(model, "model", None), "with_structured_output", None))


def _prompt_v2(
    instructions, schema, label, payload, stage, max_output_tokens=None,
    include_schema=True,
):
    parts = [(instructions + "\n", "instructions")]
    if include_schema:
        parts += [
            ("Response schema:\n", "framing"),
            (json.dumps(lean_schema(schema), ensure_ascii=False), "contracts"),
        ]
    parts += [
        (f"\n{label}:\n", "framing"),
        (json.dumps(payload, ensure_ascii=False), "source"),
    ]
    prompted = measured_prompt(parts, stage=stage)
    if max_output_tokens is not None:
        prompted.max_output_tokens = max_output_tokens
    return prompted


def _compact_sources(state, section_status, referenced, allowance=16_000):
    """Compact provenance: merged read intervals and aliases only for cited sections.

    ``documents`` entries are ``[path, line_count, [[start_line, end_line, status], ...]]``
    with contiguous sections of the same status merged. ``referenced_sections`` maps
    a short alias (``s1``...) to ``[path, start_line, end_line]`` for every section
    cited by this request, so claim references stay interpretable without hashes.
    """
    sections_by_id = {
        section.section_id: section for section in state.get("retrieved_sections", [])
    }
    by_path = {}
    for section in sections_by_id.values():
        by_path.setdefault(section.path, []).append(section)
    documents, unretrieved = [], []
    for document in state.get("documents", []):
        retrieved = sorted(by_path.get(document.path, []), key=lambda item: item.start_line)
        if not retrieved:
            unretrieved.append(document.path)
            continue
        intervals = []
        for section in retrieved:
            status = section_status.get(section.section_id, "pending")
            if (
                intervals
                and intervals[-1][2] == status
                and section.start_line <= intervals[-1][1] + 1
            ):
                intervals[-1][1] = max(intervals[-1][1], section.end_line)
            else:
                intervals.append([section.start_line, section.end_line, status])
        documents.append([document.path, document.line_count, intervals])
    aliases = {
        section_id: f"s{position}"
        for position, section_id in enumerate(sorted(referenced), 1)
    }
    skipped = list(state.get("skipped_sections", []))
    payload = {
        "catalog_available": "documents" in state,
        "documents": documents,
        "referenced_sections": {
            aliases[section_id]: [
                sections_by_id[section_id].path,
                sections_by_id[section_id].start_line,
                sections_by_id[section_id].end_line,
            ]
            for section_id in sorted(referenced)
            if section_id in sections_by_id
        },
        "section_status_counts": dict(
            Counter(
                section_status.get(section_id, "pending")
                for section_id in sections_by_id
            )
        ),
        "unretrieved_document_count": len(unretrieved),
        "unretrieved_document_paths": [],
        "unretrieved_paths_omitted": 0,
        "skipped_sections": [],
        "skipped_sections_omitted": 0,
    }
    size = len(json.dumps(payload, ensure_ascii=False))

    def admit(key, values, limit):
        nonlocal size
        kept = []
        for value in values[:limit]:
            length = len(json.dumps(value, ensure_ascii=False)) + 2
            if size + length > allowance:
                break
            kept.append(value)
            size += length
        payload[key] = kept
        return len(values) - len(kept)

    payload["unretrieved_paths_omitted"] = admit(
        "unretrieved_document_paths", unretrieved, len(unretrieved)
    )
    payload["skipped_sections_omitted"] = admit(
        "skipped_sections", skipped, _SKIPPED_VIEW_LIMIT
    )
    return payload, aliases


def _coverage_claim_v2(claim, aliases):
    view = _coverage_claim(claim)
    view["references"] = [
        [
            aliases.get(evidence.section_id, evidence.section_id),
            evidence.start_line,
            evidence.end_line,
        ]
        for evidence in claim.evidence
    ]
    return view


def _issue_view_v2(issue, aliases):
    view = issue.model_dump(mode="json")
    view["section_ids"] = [aliases.get(value, value) for value in issue.section_ids]
    return view


_CERTAINTY_RANK = {"explicit": 0, "derived": 1, "unknown": 2}


def _claim_rank(claim, section_paths, section_status):
    """Stable generic ordering: complete evidence, explicit certainty, document, line."""
    first = claim.evidence[0]
    complete = all(
        section_status.get(item.section_id, "completed") == "completed"
        for item in claim.evidence
    )
    return (
        not complete,
        _CERTAINTY_RANK.get(claim.certainty, 3),
        section_paths.get(first.section_id, ""),
        first.start_line,
        assertion_key(claim),
    )


def _select_claims(claims, maximum, section_paths, section_status):
    """Deterministic stratified view: one per document, then one per subject, then fill.

    Only the coverage request is bounded; retained knowledge always keeps every
    claim. The criteria are provenance-based, so nothing depends on a repository.
    """
    def order(claim):
        return _claim_rank(claim, section_paths, section_status)

    ordered = sorted(claims, key=order)
    selected, seen = [], set()

    def take(claim):
        key = assertion_key(claim)
        if key in seen:
            return False
        seen.add(key)
        selected.append(claim)
        return True

    buckets = {}
    for claim in ordered:
        buckets.setdefault(section_paths.get(claim.evidence[0].section_id, ""), []).append(claim)
    while len(selected) < maximum and any(buckets.values()):
        for path in sorted(buckets):
            bucket = buckets[path]
            while bucket and not take(bucket.pop(0)):
                pass
            if len(selected) >= maximum:
                break

    subjects = set()
    for claim in ordered:
        if len(selected) >= maximum:
            break
        subject = claim.subject.casefold()
        if subject in subjects:
            continue
        if take(claim):
            subjects.add(subject)

    for claim in ordered:
        if len(selected) >= maximum:
            break
        take(claim)
    return sorted(selected, key=order), len(claims) - len(selected)


def _relationship_support_v2(claims, section_status, aliases):
    return [
        {
            **_coverage_claim_v2(claim, aliases),
            "related_subjects": list(claim.related_subjects),
        }
        for claim in claims
        if claim.category != "relationships"
        and all(
            section_status.get(item.section_id) == "completed"
            for item in claim.evidence
        )
    ]


def _coverage_fingerprint(category, claims, issues, section_status):
    """Identity of one category's inputs, insensitive to unrelated sections.

    Only unresolved sections cited by this category (plus whether any unresolved
    section exists at all) are included, so a new completed section elsewhere does
    not force a new model call while a real extraction gap still does.
    """
    relevant = [
        item.model_dump(mode="json") for item in claims if item.category == category
    ]
    referenced = {
        evidence.section_id
        for item in claims if item.category == category
        for evidence in item.evidence
    }
    unresolved = sorted(
        (key, value)
        for key, value in section_status.items()
        if value != "completed" and key in referenced
    )
    return hashlib.sha256(
        json.dumps(
            [
                relevant,
                [
                    item.model_dump(mode="json")
                    for item in issues
                    if item.category == category
                ],
                unresolved,
                any(value != "completed" for value in section_status.values()),
            ],
            sort_keys=True,
            ensure_ascii=False,
        ).encode()
    ).hexdigest()


def _bounded_issue_payload(issues, maximum):
    kept = list(issues[:maximum]) if maximum else []
    return kept, len(issues) - len(kept)


def _relationship_payload(payload, claims, section_status, sources, aliases, selected):
    support_fields = (
        "category",
        "subject",
        "statement",
        "certainty",
        "constraint",
        "references",
        "related_subjects",
    )
    payload["supporting_claim_fields"] = support_fields
    payload["supporting_claims"] = [
        [item[key] for key in support_fields]
        for item in _relationship_support_v2(claims, section_status, aliases)
    ]
    payload["documentary_sources"] = sources
    for item, claim in zip(payload["claims"], selected, strict=True):
        item["related_subjects"] = list(claim.related_subjects)
    return payload


def _fit_prompt(instructions, payload, limit, include_schema=True):
    """Shrink optional context until it fits; returns None only if claims cannot.

    Order: unretrieved path sample, skipped-section details, issue list,
    relationship support, then a noted prefix of claims. The category's claims
    are never silently dropped: an explicit omitted count and a caution note
    travel with any truncation.
    """
    prompt = _prompt_v2(
        instructions, CategoryAssessment, "Accumulated knowledge", payload,
        "coverage_assessment", max_output_tokens=2000, include_schema=include_schema,
    )
    if len(prompt) <= limit:
        return prompt

    sources = payload.get("documentary_sources")
    if isinstance(sources, dict) and sources.get("unretrieved_document_paths"):
        sources["unretrieved_paths_omitted"] = (
            sources.get("unretrieved_paths_omitted", 0)
            + len(sources["unretrieved_document_paths"])
        )
        sources["unretrieved_document_paths"] = []
        prompt = _render(instructions, payload, include_schema=include_schema)
        if len(prompt) <= limit:
            return prompt

    if isinstance(sources, dict) and sources.get("skipped_sections"):
        sources["skipped_sections_omitted"] = (
            sources.get("skipped_sections_omitted", 0)
            + len(sources["skipped_sections"])
        )
        sources["skipped_sections"] = []
        prompt = _render(instructions, payload, include_schema=include_schema)
        if len(prompt) <= limit:
            return prompt

    if payload.get("issues"):
        payload["issues_omitted"] = payload.get("issues_omitted", 0) + len(payload["issues"])
        payload["issues"] = []
        prompt = _render(instructions, payload, include_schema=include_schema)
        if len(prompt) <= limit:
            return prompt

    if payload.get("supporting_claims"):
        payload["supporting_claims_omitted"] = len(payload["supporting_claims"])
        payload["supporting_claims"] = []
        prompt = _render(instructions, payload, include_schema=include_schema)
        if len(prompt) <= limit:
            return prompt

    claims = payload.get("claims") or []
    original_claims = len(claims)
    while len(claims) > 1:
        claims = claims[: max(1, len(claims) // 2)]
        payload["claims"] = claims
        payload["claims_omitted"] = original_claims - len(claims)
        prompt = _render(
            instructions, payload, trimmed=True, include_schema=include_schema
        )
        if len(prompt) <= limit:
            return prompt
    return None


def _render(instructions, payload, trimmed=False, include_schema=True):
    if trimmed:
        payload.setdefault(
            "claim_selection_note",
            "Claims were reduced to fit the request budget; omitted claims are unknown "
            "and must be treated as potential gaps, not as absent evidence.",
        )
    return _prompt_v2(
        instructions, CategoryAssessment, "Accumulated knowledge", payload,
        "coverage_assessment", max_output_tokens=2000, include_schema=include_schema,
    )


async def extract_knowledge(
    state: ArchitectureContextV2State, *, model
) -> ArchitectureContextV2State:
    """Extract supported claims, then assess accumulated knowledge per category."""
    pending_sections = []
    processed = set(state.get("processed_section_ids", []))
    seen = set()
    for section in state.get("retrieved_sections", []):
        if section.section_id not in processed and section.section_id not in seen:
            pending_sections.append(section)
            seen.add(section.section_id)

    if model is None:
        categories = list(get_args(RetrievalCategory))
        return {
            "knowledge": list(state.get("knowledge", [])),
            "knowledge_issues": list(state.get("knowledge_issues", [])),
            "processed_section_ids": list(state.get("processed_section_ids", [])),
            "covered_categories": list(state.get("covered_categories", [])),
            "pending_categories": list(state.get("pending_categories", categories)),
            "extraction_section_status": dict(state.get("extraction_section_status", {})),
            "coverage_assessment_status": state.get("coverage_assessment_status", "not_run"),
            "coverage_assessments": list(state.get("coverage_assessments", [])),
            "evaluated_categories": list(state.get("evaluated_categories", [])),
        }

    claims = list(state.get("knowledge", []))
    issues = list(state.get("knowledge_issues", []))
    processed_ids = list(state.get("processed_section_ids", []))
    section_status = dict(state.get("extraction_section_status", {}))
    failures = list(state.get("extraction_failures", []))
    attempts = dict(state.get("extraction_attempts", {}))
    for section_id in processed_ids:
        section_status.setdefault(section_id, "completed")

    def fail(section_ids, reason):
        failures.append({"section_ids": list(section_ids), "reason": reason})
        for section_id in section_ids:
            section_status.setdefault(section_id, "failed")
            attempts[section_id] = attempts.get(section_id, 0) + 1

    substantive_sections = []
    attempt_cap = getattr(model.limits, "max_section_attempts", 3)
    for section in pending_sections:
        if attempts.get(section.section_id, 0) >= attempt_cap:
            # Two failed attempts are enough; keep the gap explicit instead of
            # paying for the same batch every round.
            section_status.setdefault(section.section_id, "failed")
        elif _metadata_only(section):
            processed_ids.append(section.section_id)
            section_status[section.section_id] = "completed"
        else:
            substantive_sections.append(section)
    pending_sections = substantive_sections
    package = files(__package__).joinpath("prompts")
    extraction_instructions = package.joinpath("extract_knowledge.md").read_text(encoding="utf-8")
    limit = model.limits.max_context_characters
    batch_cap = _sections_per_batch(model.output_limit)
    native = _native_structured(model)

    batches = []
    batch = []
    for section in pending_sections:
        candidate = [*batch, section]
        prompt = _prompt_v2(
            extraction_instructions,
            KnowledgeExtraction,
            "Retrieved sections",
            [_section_payload_v2(item) for item in candidate],
            "initial_extraction",
            include_schema=not native,
        )
        if len(prompt) <= limit and len(candidate) <= batch_cap:
            batch = candidate
        elif batch:
            batches.append((batch, "initial"))
            batch = []
            single_prompt = _prompt_v2(
                extraction_instructions, KnowledgeExtraction, "Retrieved sections",
                [_section_payload_v2(section)], "initial_extraction",
                include_schema=not native,
            )
            if len(single_prompt) <= limit:
                batch = [section]
            else:
                fail([section.section_id], "extraction_context_exhausted")
        else:
            fail([section.section_id], "extraction_context_exhausted")
    if batch:
        batches.append((batch, "initial"))

    recovery_attempted = set()
    review_sections = set()
    detail_reviews_used = state.get("detail_reviews_used", 0)
    scheduled_detail_reviews = detail_reviews_used
    review_started = set()
    detail_limit = (
        getattr(model.limits, "max_detail_reviews", 0)
        if getattr(model.limits, "maximize_claim_diversity", False)
        else 0
    )
    position = 0
    while position < len(batches):
        batch, purpose = batches[position]
        position += 1
        is_review = purpose == "review"
        before_review = {assertion_key(item) for item in claims} if is_review else set()
        instructions = extraction_instructions
        payload = [_section_payload_v2(item) for item in batch]
        if is_review:
            instructions += "\n" + package.joinpath("review_details.md").read_text(encoding="utf-8")
            for item, source in zip(payload, batch, strict=True):
                item["accepted_claims"] = [
                    _coverage_claim(claim)
                    for claim in claims
                    if source.section_id in claim.section_ids
                ]
        prompt = _prompt_v2(
            instructions, KnowledgeExtraction, "Retrieved sections",
            payload, "section_reexamination" if is_review else "initial_extraction",
            include_schema=not native,
        )
        if len(prompt) > limit:
            fail([item.section_id for item in batch], "extraction_context_exhausted")
            continue
        result = None
        for attempt in range(1, _MAX_EXTRACTION_ATTEMPTS + 1):
            try:
                if (
                    is_review
                    and batch[0].section_id not in review_started
                    and not getattr(getattr(model, "gateway", None), "stopped", False)
                ):
                    review_started.add(batch[0].section_id)
                    detail_reviews_used += 1
                response = await model.call(prompt, schema=KnowledgeExtraction)
                result = parse_structured(response, KnowledgeExtraction, native=False)
                break
            except Exception as error:  # transient provider/parse failures are retried
                stopped = bool(getattr(getattr(model, "gateway", None), "stopped", False))
                retryable = not (type(error) is ValueError and str(error) in _BUDGET_ERRORS)
                if attempt < _MAX_EXTRACTION_ATTEMPTS and retryable and not stopped:
                    logger.warning(
                        "knowledge extraction attempt %s/%s failed for sections=%s: %s",
                        attempt,
                        _MAX_EXTRACTION_ATTEMPTS,
                        [s.section_id for s in batch],
                        type(error).__name__,
                    )
                    await asyncio.sleep((2 * attempt) + random.uniform(0, 0.5))
                    continue
                trace_event(
                    "architecture_context.provider_failed",
                    status="error",
                    error_code=(
                        f"http_{getattr(error, 'code', type(error).__name__)}"
                        if getattr(error, "code", None) is not None
                        else type(error).__name__
                    ),
                    message=f"Knowledge extraction failed for {len(batch)} section(s)",
                    details={
                        "sections": len(batch),
                        "sectionIds": [section.section_id for section in batch],
                    },
                )
                architecture_context_event(
                    "architecture_context.section_extraction_failed",
                    status="error",
                    error_code="provider_failed",
                    message="Batch failed at provider/parse stage",
                    details={"sections": len(batch)},
                )
                logger.exception("knowledge extraction failed for sections=%s", [s.section_id for s in batch])
                if str(error) == "output_token_limit_reached" and len(batch) > 1:
                    # A truncated response is an output allowance, not a section
                    # defect: split the batch and let each half finish.
                    half = len(batch) // 2
                    batches.append((batch[:half], purpose))
                    batches.append((batch[half:], purpose))
                else:
                    fail([s.section_id for s in batch], f"extraction_failed:{type(error).__name__}")
                break
        if result is None:
            continue
        try:
            outputs, invalid_ids = _validate_batch(result, batch)
        except (TypeError, ValueError):
            architecture_context_event(
                "architecture_context.section_extraction_failed",
                status="error",
                error_code="invalid_batch",
                message="Batch response failed strict validation",
                details={"sections": len(batch)},
            )
            logger.exception("knowledge extraction response invalid")
            fail([item.section_id for item in batch], "invalid_batch")
            continue
        sections_by_id = {section.section_id: section for section in batch}
        for section in batch:
            output = outputs.get(section.section_id)
            if output is None:
                architecture_context_event(
                    "architecture_context.section_extraction_failed",
                    status="error",
                    error_code="section_omitted",
                    message="The model omitted a section from the batch",
                    details={"section_id": section.section_id},
                )
                logger.error("knowledge extraction omitted section %s", section.section_id)
                fail([section.section_id], "section_omitted")
                if section.section_id not in recovery_attempted:
                    recovery_attempted.add(section.section_id)
                    batches.append(([section], "recovery"))
                continue
            if section.section_id in invalid_ids:
                architecture_context_event(
                    "architecture_context.section_extraction_failed",
                    status="error",
                    error_code="invalid_claims",
                    message="Batch claims failed validation for a section",
                    details={"section_id": section.section_id},
                )
                fail([section.section_id], "invalid_claims")
                continue
            valid_claims, valid_issues, errors = _validate_section(
                output, section, sections_by_id
            )
            claims = _unique(claims, valid_claims)
            issues = _unique(issues, valid_issues)
            if errors:
                for error in errors[:3]:
                    architecture_context_event(
                        "architecture_context.claim_rejected",
                        status="rejected",
                        error_code=reason_slug(error),
                        message="Extraction-time claim rejected",
                        details={"section_id": section.section_id},
                    )
                section_status[section.section_id] = (
                    "partial" if valid_claims or valid_issues else "failed"
                )
                if section.section_id not in recovery_attempted:
                    # Retry only this section; retain accepted evidence and batch peers.
                    recovery_attempted.add(section.section_id)
                    batches.append(([section], "recovery"))
            else:
                processed_ids.append(section.section_id)
                section_status[section.section_id] = "completed"
                units = _structured_units(section)
                accepted_count = sum(section.section_id in item.section_ids for item in claims)
                issue_count = sum(section.section_id in item.section_ids for item in issues)
                dense_gap = units >= 2 and accepted_count < units
                # A substantive prose section that produced nothing is a recall
                # gap too, even without tables or numbered steps.
                prose_gap = (
                    units == 0
                    and accepted_count == 0
                    and issue_count == 0
                    and sum(1 for line in section.content.splitlines() if line.strip()) >= 5
                )
                if (
                    not is_review
                    and scheduled_detail_reviews < detail_limit
                    and section.section_id not in review_sections
                    and (dense_gap or prose_gap)
                ):
                    scheduled_detail_reviews += 1
                    review_sections.add(section.section_id)
                    batches.append(([section], "review"))
        if is_review:
            architecture_context_event(
                "architecture_context.detail_review_completed",
                status=(
                    "ok"
                    if all(section_status.get(item.section_id) == "completed" for item in batch)
                    else "warning"
                ),
                details={
                    "sections": len(batch),
                    "new_assertions": len({assertion_key(item) for item in claims} - before_review),
                    "prompt_characters": len(prompt),
                },
            )

    processed_ids = [
        key for key in dict.fromkeys(processed_ids)
        if section_status.get(key) == "completed"
    ]
    round_new_sections = len(set(processed_ids) - set(state.get("processed_section_ids", [])))
    categories = list(get_args(RetrievalCategory))
    previous_assertions = {assertion_key(item) for item in state.get("knowledge", [])}
    added_assertions = {assertion_key(item) for item in claims} - previous_assertions
    novelty = {category: sum(key[0] == category for key in added_assertions) for category in categories}
    base = {
        "knowledge": claims,
        "new_assertions_by_category": novelty,
        "detail_reviews_used": detail_reviews_used,
        "knowledge_issues": issues,
        "processed_section_ids": list(dict.fromkeys(processed_ids)),
        "extraction_section_status": section_status,
        "round_new_sections": round_new_sections,
        "extraction_failures": failures,
        "extraction_attempts": attempts,
    }
    if not claims:
        architecture_context_event(
            "architecture_context.coverage_not_run",
            status="error",
            error_code="empty_knowledge",
            message="No claims were produced; coverage assessment was not run",
            details={"issues": len(issues)},
        )
        return {
            **base,
            "covered_categories": [],
            "pending_categories": categories,
            "coverage_assessment_status": "not_run",
            "coverage_assessments": [],
            "evaluated_categories": [],
        }

    category_instructions = package.joinpath("assess_coverage_category.md").read_text(encoding="utf-8")
    relationships_instructions = package.joinpath("assess_relationships.md").read_text(encoding="utf-8")
    issues_payload, issues_omitted = _bounded_issue_payload(
        issues, getattr(model.limits, "max_coverage_issues", 200)
    )
    previous_assessments = {item.category: item for item in state.get("coverage_assessments", [])}
    fingerprints = dict(state.get("coverage_fingerprints", {}))
    assessments = {}
    reused = []
    coverage_status = "completed"
    ordered = [category for category in categories if category in state.get("pending_categories", categories)]
    ordered += [category for category in categories if category not in ordered]
    section_paths = {
        section.section_id: section.path for section in state.get("retrieved_sections", [])
    }
    refresh_targets = set(state.get("coverage_refresh_targets", []))
    for category in ordered:
        fingerprint = _coverage_fingerprint(category, claims, issues, section_status)
        previous = previous_assessments.get(category)
        if (
            getattr(model.limits, "reuse_unchanged_assessments", True)
            and category not in refresh_targets
            and previous is not None
            and fingerprints.get(category) == fingerprint
        ):
            assessments[category] = previous
            reused.append(category)
            continue
        try:
            category_claims = [
                claim for claim in claims if claim.category == category
            ]
            total_category_claims = len(category_claims)
            claims_omitted = 0
            cap = getattr(model.limits, "max_claims_per_category", None)
            if cap is not None and len(category_claims) > cap:
                category_claims, claims_omitted = _select_claims(
                    category_claims, cap, section_paths, section_status
                )
            # Only sections cited by this request need an alias; everything else
            # is summarized as merged read intervals.
            referenced = {
                evidence.section_id
                for claim in category_claims
                for evidence in claim.evidence
            } | {section_id for issue in issues for section_id in issue.section_ids}
            sources, aliases = _compact_sources(
                state,
                section_status,
                referenced,
                getattr(model.limits, "max_coverage_catalog_characters", 16_000),
            )
            payload = {
                "category": category,
                "claims": [
                    _coverage_claim_v2(claim, aliases)
                    for claim in category_claims
                ],
                "claims_total": total_category_claims,
                "issues": [
                    _issue_view_v2(issue, aliases)
                    for issue in issues_payload if issue.category == category
                ],
                "other_issues_by_category": dict(sorted(
                    Counter(
                        issue.category for issue in issues_payload
                        if issue.category != category
                    ).items()
                )),
                "issues_omitted": issues_omitted,
                "documentary_sources": sources,
            }
            if claims_omitted:
                payload["claims_omitted"] = claims_omitted
                payload["claim_selection_note"] = (
                    "Claims were capped for this request. Omitted claims are unknown "
                    "potential gaps, not absent evidence; do not treat the visible list "
                    "as exhaustive."
                )
            instructions = category_instructions
            if category == "relationships":
                payload = _relationship_payload(
                    payload, claims, section_status, sources, aliases, category_claims
                )
                instructions += "\n" + relationships_instructions
            prompt = _fit_prompt(
                instructions, payload, limit, include_schema=not native
            )
            if prompt is None:
                raise ValueError("coverage_context_exhausted")
            architecture_context_event(
                "architecture_context.category_coverage_started",
                details={
                    "category": category,
                    "claims": len(payload["claims"]),
                    "claims_total": payload.get("claims_total"),
                    "claims_omitted": payload.get("claims_omitted", 0),
                    "prompt_characters": len(prompt),
                    "limit": limit,
                },
            )
            response = await model.call(prompt, schema=CategoryAssessment)
            assessment = parse_structured(response, CategoryAssessment, native=False)
            if assessment.category != category:
                raise ValueError("category_assessment_mismatch")
            if previous is not None and previous.sufficient != assessment.sufficient:
                architecture_context_event(
                    "architecture_context.category_coverage_changed",
                    details={
                        "category": category,
                        "previous_sufficient": previous.sufficient,
                        "sufficient": assessment.sufficient,
                        "claims": len(payload["claims"]),
                    },
                )
            assessments[category] = assessment
            fingerprints[category] = fingerprint
            architecture_context_event(
                "architecture_context.category_coverage_completed",
                status="ok",
                details={
                    "category": category,
                    "sufficient": assessment.sufficient,
                    "claims": len(payload["claims"]),
                    "prompt_characters": len(prompt),
                },
            )
        except Exception as error:  # isolate a category failure, never invent its assessment
            is_exhausted = str(error) == "coverage_context_exhausted"
            architecture_context_event(
                "architecture_context.coverage_not_run" if is_exhausted else "architecture_context.coverage_failed",
                status="error",
                error_code=(
                    "coverage_context_exhausted"
                    if is_exhausted
                    else str(getattr(error, "code", type(error).__name__))
                ),
                message=(
                    "Coverage prompt exceeded the context budget"
                    if is_exhausted
                    else "Knowledge coverage assessment failed"
                ),
                details={
                    "errorType": type(error).__name__,
                    "category": category,
                    "limit": limit,
                    "claims": len(claims),
                    "issues": len(issues),
                },
            )
            logger.exception("knowledge coverage assessment failed category=%s", category)
            coverage_status = "not_run" if is_exhausted and not assessments else "failed"
            if not isinstance(error, ValueError) or getattr(
                getattr(model, "gateway", None), "stopped", False
            ):
                break  # Shared runtime exhausted recovery; do not submit doomed calls.
    if coverage_status == "completed":
        architecture_context_event(
            "architecture_context.coverage_completed",
            status="ok",
            details={"claims": len(claims), "issues": len(issues), "reused": len(reused)},
        )

    # A failed pass must not discard earlier valid judgments: retain the last
    # assessment per category while its fingerprint still matches current inputs.
    effective = dict(assessments)
    for category in categories:
        if category in effective:
            continue
        previous = previous_assessments.get(category)
        if previous is None or fingerprints.get(category) is None:
            continue
        if fingerprints[category] == _coverage_fingerprint(
            category, claims, issues, section_status
        ):
            effective[category] = previous
            if category not in reused:
                reused.append(category)

    evaluated = [
        category for category in categories
        if effective.get(category)
        and effective[category].sufficient
        and any(claim.category == category for claim in claims)
    ]
    covered = [
        category for category in evaluated
        if all(
            section_status.get(evidence.section_id, "completed") == "completed"
            for claim in claims if claim.category == category
            for evidence in claim.evidence
        )
    ]
    return {
        **base,
        "coverage_assessment_status": coverage_status,
        "coverage_assessments": list(effective.values()),
        "coverage_fingerprints": fingerprints,
        "coverage_reused": reused,
        "evaluated_categories": evaluated,
        "covered_categories": covered,
        "pending_categories": [category for category in categories if category not in covered],
    }
