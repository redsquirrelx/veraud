"""Evidence-validated incremental extraction of architectural context."""

import asyncio
import json
import logging
import random
import re
from importlib.resources import files
from typing import get_args

from server.infrastructure.tracing_sink import trace_event
from server.runtimes.investigation.structured import parse_structured
from server.runtimes.repository.telemetry import measured_prompt

from .diversity import assertion_key
from .observability import architecture_context_event, reason_slug
from .schemas import (
    CategoryAssessment,
    KnowledgeExtraction,
    RetrievalCategory,
)
from .state import ArchitectureContextState

logger = logging.getLogger(__name__)
_MAX_SECTIONS_PER_BATCH = 12
_MAX_EXTRACTION_ATTEMPTS = 3
_QUOTE_SAMPLE_LIMIT = 160


def _metadata_only(section):
    """Recognize navigation-only sections, never infer a decision from its title."""
    lines = [line.strip() for line in section.content.splitlines() if line.strip()]
    return any(line.casefold().startswith("**status:**") for line in lines) and all(
        re.fullmatch(r"#{1,6}(?:\s+.*)?|(?:=+|-+)", line)
        or re.fullmatch(r"\*\*Status:\*\*\s*(?:Accepted|Proposed|Deprecated|Superseded)", line, re.IGNORECASE)
        for line in lines
    )


def _section_payload(section):
    return {
        "section_id": section.section_id,
        "path": section.path,
        "start_line": section.start_line,
        "end_line": section.end_line,
        "headings": [heading.title for heading in section.headings],
        "lines": [
            {"line_number": number, "text": text}
            for number, text in enumerate(
                section.content.splitlines(keepends=True), start=section.start_line
            )
        ],
    }


def _prompt(instructions, schema, label, payload, stage, max_output_tokens=None):
    prompted = measured_prompt(
        [
            (instructions + "\n", "instructions"),
            ("Response schema:\n", "framing"),
            (json.dumps(schema.model_json_schema(), ensure_ascii=False), "contracts"),
            (f"\n{label}:\n", "framing"),
            (json.dumps(payload, ensure_ascii=False), "source"),
        ],
        stage=stage,
    )
    if max_output_tokens is not None:
        prompted.max_output_tokens = max_output_tokens
    return prompted


def _validate_section(item, section, sections_by_id):
    if item.section_id != section.section_id:
        raise ValueError("Extraction result section ID does not match its source")
    accepted_claims = []
    errors = []
    for claim in item.claims:
        try:
            evidence_ids = {evidence.section_id for evidence in claim.evidence}
            if evidence_ids != set(claim.section_ids) or section.section_id not in evidence_ids:
                raise ValueError("Claim evidence and section IDs must agree")
            if not evidence_ids <= sections_by_id.keys():
                raise ValueError("Claim evidence references a section outside its batch")
            reconstructed = []
            for evidence in claim.evidence:
                source_section = sections_by_id[evidence.section_id]
                lines = source_section.content.splitlines(keepends=True)
                first = evidence.start_line - source_section.start_line
                last = evidence.end_line - source_section.start_line
                if (
                    evidence.start_line < source_section.start_line
                    or evidence.end_line > source_section.end_line
                    or first < 0
                    or last < first
                    or last >= len(lines)
                ):
                    logger.warning(
                        "knowledge claim rejected section_id=%s reason=invalid_line_range lines=%s-%s quote_sample=%r",
                        section.section_id,
                        evidence.start_line,
                        evidence.end_line,
                        source_section.content[:_QUOTE_SAMPLE_LIMIT],
                    )
                    raise ValueError("Evidence line range is outside its original section")
                quote = "".join(lines[first : last + 1])
                if not quote.strip():
                    raise ValueError("Evidence line range reconstructed empty text")
                nonblank = [line.strip() for line in lines[first : last + 1] if line.strip()]
                if all(
                    re.fullmatch(r"#{1,6}(?:\s+.*)?|(?:=+|-+)", line)
                    for line in nonblank
                ) or (
                    len(nonblank) == 2
                    and re.fullmatch(r"=+|-+", nonblank[1])
                ):
                    raise ValueError("Evidence contains only a heading without supporting content")
                reconstructed.append(evidence.model_copy(update={"quote": quote}))
            accepted_claims.append(
                claim.model_copy(update={"evidence": reconstructed})
            )
        except (ValueError, KeyError) as error:
            errors.append(error)
            if "non_literal_quote" not in str(error):
                evidence = claim.evidence[0] if claim.evidence else None
                evidence_section = (
                    sections_by_id.get(evidence.section_id) if evidence else None
                )
                logger.warning(
                    "knowledge claim rejected section_id=%s reason=%s lines=%s-%s source_sample=%r",
                    section.section_id,
                    str(error),
                    evidence.start_line if evidence else None,
                    evidence.end_line if evidence else None,
                    evidence_section.content[:_QUOTE_SAMPLE_LIMIT] if evidence_section else "",
                )
    accepted_issues = []
    for issue in item.issues:
        try:
            if section.section_id not in issue.section_ids or not set(issue.section_ids) <= sections_by_id.keys():
                raise ValueError("Issue references must belong to its extraction batch")
            accepted_issues.append(issue)
        except (ValueError, KeyError) as error:
            errors.append(error)
            logger.warning("knowledge extraction issue rejected (%s): %s", type(error).__name__, error)
    return accepted_claims, accepted_issues, errors


def _validate_batch(result: KnowledgeExtraction, sections):
    by_id = {section.section_id: section for section in sections}
    outputs = {}
    invalid_ids = set()
    for item in result.sections:
        if item.section_id not in by_id:
            logger.warning("knowledge extraction returned unknown section %s", item.section_id)
        elif item.section_id in outputs:
            invalid_ids.add(item.section_id)
            logger.error("knowledge extraction duplicated section %s", item.section_id)
        else:
            outputs[item.section_id] = item
    return outputs, invalid_ids


def _unique(existing, additions):
    values = list(existing)
    seen = {item.model_dump_json() for item in values}
    for item in additions:
        key = item.model_dump_json()
        if key not in seen:
            values.append(item)
            seen.add(key)
    return values


def _documentary_sources(state, section_status):
    """Expose retrieval provenance, never inferred contents or filename relevance."""
    by_path = {}
    for section in state.get("retrieved_sections", []):
        by_path.setdefault(section.path, []).append({
            "section_id": section.section_id,
            "start_line": section.start_line,
            "end_line": section.end_line,
            "processing_status": section_status.get(section.section_id, "pending"),
        })
    return {
        "catalog_available": "documents" in state,
        "documents": [
            {
                "path": document.path,
                "line_count": document.line_count,
                "retrieved_sections": by_path.get(document.path, []),
            }
            for document in state.get("documents", [])
        ],
        "unretrieved_document_paths": [
            document.path for document in state.get("documents", [])
            if document.path not in by_path
        ],
    }


def _coverage_claim(claim):
    """Lossless claim selection; full evidence and rationale remain in state."""
    return {
        "category": claim.category,
        "subject": claim.subject,
        "statement": claim.statement,
        "certainty": claim.certainty,
        "constraint": claim.constraint,
        "references": [
            [evidence.section_id, evidence.start_line, evidence.end_line]
            for evidence in claim.evidence
        ],
    }


def _relationship_support(claims, section_status):
    """Expose accepted context without recategorizing it or manufacturing edges."""
    return [
        {**_coverage_claim(claim), "related_subjects": list(claim.related_subjects)}
        for claim in claims
        if claim.category != "relationships"
        and all(section_status.get(item.section_id) == "completed" for item in claim.evidence)
    ]


def _relationship_sources(documentary_sources, section_status):
    """Lossless source metadata without duplicated paths, keys or status maps."""
    indexed = {
        section["section_id"]
        for item in documentary_sources["documents"]
        for section in item["retrieved_sections"]
    }
    return {
        "catalog_available": documentary_sources["catalog_available"],
        "documents": [
            [item["path"], item["line_count"], [
                [section["section_id"], section["start_line"], section["end_line"], section["processing_status"]]
                for section in item["retrieved_sections"]
            ]]
            for item in documentary_sources["documents"]
        ],
        "other_section_processing": {
            key: value for key, value in section_status.items() if key not in indexed
        },
    }


def _structured_units(section):
    """A navigation hint for dense sources, never proof of missing claims."""
    lines = section.content.splitlines()
    numbered = sum(bool(re.match(r"\s*\d+[.)]\s+", line)) for line in lines)
    table_rows = [line for line in lines if re.fullmatch(r"\s*\|.*\|\s*", line)]
    substantive_rows = [
        row for row in table_rows
        if not all(re.fullmatch(r":?-+:?", cell.strip()) for cell in row.strip().strip("|").split("|"))
    ]
    return max(numbered, max(0, len(substantive_rows) - 1))


async def extract_knowledge(
    state: ArchitectureContextState, *, model
) -> ArchitectureContextState:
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
    for section_id in processed_ids:
        section_status.setdefault(section_id, "completed")
    substantive_sections = []
    for section in pending_sections:
        if _metadata_only(section):
            processed_ids.append(section.section_id)
            section_status[section.section_id] = "completed"
        else:
            substantive_sections.append(section)
    pending_sections = substantive_sections
    stop_reason = None
    package = files(__package__).joinpath("prompts")
    extraction_instructions = package.joinpath("extract_knowledge.md").read_text(encoding="utf-8")
    limit = model.limits.max_context_characters

    batches = []
    batch = []
    for section in pending_sections:
        candidate = [*batch, section]
        prompt = _prompt(
            extraction_instructions,
            KnowledgeExtraction,
            "Retrieved sections",
            [_section_payload(item) for item in candidate],
            "initial_extraction",
        )
        if len(prompt) <= limit and len(candidate) <= _MAX_SECTIONS_PER_BATCH:
            batch = candidate
        elif batch:
            batches.append(batch)
            batch = []
            single_prompt = _prompt(
                extraction_instructions, KnowledgeExtraction, "Retrieved sections",
                [_section_payload(section)], "initial_extraction",
            )
            if len(single_prompt) <= limit:
                batch = [section]
            else:
                stop_reason = "extraction_context_exhausted"
                section_status[section.section_id] = "failed"
        else:
            stop_reason = "extraction_context_exhausted"
            section_status[section.section_id] = "failed"
    if batch:
        batches.append(batch)

    recovery_attempted = set()
    detail_review_sections = set()
    detail_reviews_used = state.get("detail_reviews_used", 0)
    scheduled_detail_reviews = detail_reviews_used
    detail_reviews_started = set()
    detail_limit = (
        getattr(model.limits, "max_detail_reviews", 0)
        if getattr(model.limits, "maximize_claim_diversity", False) else 0
    )
    for batch in batches:
        is_detail_review = all(item.section_id in detail_review_sections for item in batch)
        before_review = {assertion_key(item) for item in claims} if is_detail_review else set()
        instructions = extraction_instructions
        payload = [_section_payload(item) for item in batch]
        if is_detail_review:
            instructions += "\n" + package.joinpath("review_details.md").read_text(encoding="utf-8")
            for item, source in zip(payload, batch, strict=True):
                item["accepted_claims"] = [
                    _coverage_claim(claim) for claim in claims if source.section_id in claim.section_ids
                ]
        prompt = _prompt(
            instructions, KnowledgeExtraction, "Retrieved sections",
            payload, "section_reexamination" if is_detail_review else "initial_extraction",
        )
        if len(prompt) > limit:
            stop_reason = "extraction_context_exhausted"
            for item in batch:
                section_status[item.section_id] = "partial" if is_detail_review else "failed"
            continue
        result = None
        for attempt in range(1, _MAX_EXTRACTION_ATTEMPTS + 1):
            try:
                if (is_detail_review and batch[0].section_id not in detail_reviews_started
                        and not getattr(getattr(model, "gateway", None), "stopped", False)):
                    detail_reviews_started.add(batch[0].section_id)
                    detail_reviews_used += 1
                response = await model.call(prompt, schema=KnowledgeExtraction)
                result = parse_structured(response, KnowledgeExtraction, native=False)
                break
            except Exception as error:  # transient provider/parse failures are retried
                if attempt < _MAX_EXTRACTION_ATTEMPTS and not getattr(getattr(model, "gateway", None), "stopped", False):
                    logger.warning(
                        "knowledge extraction attempt %s/%s failed for sections=%s: %s",
                        attempt,
                        _MAX_EXTRACTION_ATTEMPTS,
                        [s.section_id for s in batch],
                        type(error).__name__,
                    )
                    await asyncio.sleep((2 * attempt) + random.uniform(0, 0.5))
                    continue
                trace_event("architecture_context.provider_failed", status="error",
                            error_code=f"http_{getattr(error, 'code', type(error).__name__)}" if getattr(error, 'code', None) is not None else type(error).__name__,
                            message=f"Knowledge extraction failed for {len(batch)} section(s)",
                            details={"sections": len(batch), "sectionIds": [section.section_id for section in batch]})
                architecture_context_event(
                    "architecture_context.section_extraction_failed",
                    status="error",
                    error_code="provider_failed",
                    message="Batch failed at provider/parse stage",
                    details={"sections": len(batch)},
                )
                logger.exception("knowledge extraction failed for sections=%s", [s.section_id for s in batch])
                stop_reason = "extraction_failed"
                section_status.update({section.section_id: "failed" for section in batch})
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
            stop_reason = "extraction_failed"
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
                section_status[section.section_id] = "failed"
                if section.section_id not in recovery_attempted:
                    recovery_attempted.add(section.section_id)
                    batches.append([section])
                else:
                    stop_reason = "extraction_failed"
                continue
            if section.section_id in invalid_ids:
                architecture_context_event(
                    "architecture_context.section_extraction_failed",
                    status="error",
                    error_code="invalid_claims",
                    message="Batch claims failed validation for a section",
                    details={"section_id": section.section_id},
                )
                stop_reason = "extraction_failed"
                section_status[section.section_id] = "failed"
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
                if valid_claims or valid_issues:
                    section_status[section.section_id] = "partial"
                else:
                    section_status[section.section_id] = "failed"
                if section.section_id not in recovery_attempted:
                    # Retry only this section; retain accepted evidence and batch peers.
                    recovery_attempted.add(section.section_id)
                    batches.append([section])
            else:
                processed_ids.append(section.section_id)
                section_status[section.section_id] = "completed"
                units = _structured_units(section)
                accepted_count = sum(section.section_id in item.section_ids for item in claims)
                if (not is_detail_review and scheduled_detail_reviews < detail_limit
                        and section.section_id not in detail_review_sections
                        and units >= 2 and accepted_count < units):
                    scheduled_detail_reviews += 1
                    detail_review_sections.add(section.section_id)
                    batches.append([section])
        if is_detail_review:
            architecture_context_event(
                "architecture_context.detail_review_completed",
                status="ok" if all(section_status.get(item.section_id) == "completed" for item in batch) else "warning",
                details={"sections": len(batch), "new_assertions": len({assertion_key(item) for item in claims} - before_review),
                         "prompt_characters": len(prompt)},
            )

    processed_ids = [key for key in dict.fromkeys(processed_ids) if section_status.get(key) == "completed"]
    categories = list(get_args(RetrievalCategory))
    previous_assertions = {assertion_key(item) for item in state.get("knowledge", [])}
    added_assertions = {assertion_key(item) for item in claims} - previous_assertions
    novelty = {category: sum(key[0] == category for key in added_assertions) for category in categories}
    if not claims:
        architecture_context_event(
            "architecture_context.coverage_not_run",
            status="error",
            error_code="empty_knowledge",
            message="No claims were produced; coverage assessment was not run",
            details={"issues": len(issues)},
        )
        categories = list(get_args(RetrievalCategory))
        return {
            "knowledge": claims,
            "new_assertions_by_category": novelty,
            "detail_reviews_used": detail_reviews_used,
            "knowledge_issues": issues,
            "processed_section_ids": list(dict.fromkeys(processed_ids)),
            "extraction_section_status": section_status,
            "covered_categories": [],
            "pending_categories": categories,
            "coverage_assessment_status": "not_run",
            "coverage_assessments": [],
            "evaluated_categories": [],
            **({"context_stop_reason": stop_reason} if stop_reason else {}),
        }

    category_instructions = files(__package__).joinpath(
        "prompts", "assess_coverage_category.md"
    ).read_text(encoding="utf-8")
    issues_payload = [issue.model_dump(mode="json") for issue in issues]
    section_payload = dict(section_status)
    documentary_sources = _documentary_sources(state, section_status)
    previous_assessments = {item.category: item for item in state.get("coverage_assessments", [])}
    assessments = {}
    coverage_exhausted_prompt = None
    coverage_status = "completed"
    for category in categories:
        try:
            payload = {
                "category": category,
                "claims": [
                    _coverage_claim(claim)
                    for claim in claims
                    if claim.category == category
                ],
                "issues": issues_payload,
                "section_processing": section_payload,
                "documentary_sources": documentary_sources,
            }
            instructions = category_instructions
            if category == "relationships":
                support_fields = ("category", "subject", "statement", "certainty", "constraint", "references", "related_subjects")
                payload["supporting_claim_fields"] = support_fields
                payload["supporting_claims"] = [
                    [item[key] for key in support_fields]
                    for item in _relationship_support(claims, section_status)
                ]
                payload["documentary_sources"] = _relationship_sources(documentary_sources, section_status)
                payload["section_processing"] = "Processing statuses are retained in documentary_sources.documents section entries."
                for item, claim in zip(payload["claims"], (c for c in claims if c.category == category), strict=True):
                    item["related_subjects"] = list(claim.related_subjects)
                instructions += "\n" + package.joinpath("assess_relationships.md").read_text(encoding="utf-8")
            category_prompt = _prompt(
                instructions, CategoryAssessment, "Accumulated knowledge", payload, "coverage_assessment",
                max_output_tokens=2000,
            )
            architecture_context_event(
                "architecture_context.category_coverage_started",
                details={"category": category, "claims": len(payload["claims"]),
                         "prompt_characters": len(category_prompt), "limit": limit},
            )
            if len(category_prompt) > limit:
                coverage_exhausted_prompt = len(category_prompt)
                raise ValueError("coverage_context_exhausted")
            response = await model.call(category_prompt, schema=CategoryAssessment)
            assessment = parse_structured(response, CategoryAssessment, native=False)
            if assessment.category != category:
                raise ValueError("category_assessment_mismatch")
            previous = previous_assessments.get(category)
            if previous is not None and previous.sufficient != assessment.sufficient:
                architecture_context_event(
                    "architecture_context.category_coverage_changed",
                    details={"category": category, "previous_sufficient": previous.sufficient,
                             "sufficient": assessment.sufficient,
                             "previous_claims": sum(claim.category == category for claim in state.get("knowledge", [])),
                             "claims": len(payload["claims"])},
                )
            assessments[category] = assessment
            architecture_context_event(
                "architecture_context.category_coverage_completed", status="ok",
                details={"category": category, "sufficient": assessment.sufficient,
                         "claims": len(payload["claims"]), "prompt_characters": len(category_prompt)},
            )
        except Exception as error:  # isolate a category failure, never invent its assessment
            is_exhausted = str(error) == "coverage_context_exhausted"
            if is_exhausted and coverage_exhausted_prompt is not None:
                logger.warning(
                    "compact coverage context exceeds limit: prompt_characters=%s max_context_characters=%s "
                    "claims=%s issues=%s; coverage not run, no claims omitted",
                    coverage_exhausted_prompt, limit, len(claims), len(issues),
                )
            architecture_context_event(
                "architecture_context.coverage_not_run" if is_exhausted else "architecture_context.coverage_failed",
                status="error",
                error_code="coverage_context_exhausted" if is_exhausted else str(getattr(error, "code", type(error).__name__)),
                message="Knowledge coverage assessment failed" if not is_exhausted else "Coverage prompt exceeded the context budget",
                details={
                    "errorType": type(error).__name__,
                    "category": category,
                    "prompt_characters": len(category_prompt),
                    "limit": limit,
                    "claims": len(payload["claims"]),
                    "issues": len(issues),
                },
            )
            logger.exception("knowledge coverage assessment failed category=%s", category)
            stop_reason = stop_reason or ("coverage_context_exhausted" if is_exhausted else "coverage_assessment_failed")
            coverage_status = "not_run" if is_exhausted and not assessments else "failed"
            if not isinstance(error, ValueError) or getattr(getattr(model, "gateway", None), "stopped", False):
                break  # Shared runtime exhausted recovery; do not submit doomed calls.
    if coverage_status == "completed":
        architecture_context_event(
            "architecture_context.coverage_completed", status="ok",
            details={"claims": len(claims), "issues": len(issues)},
        )

    evaluated = [
        category for category in categories
        if assessments and assessments.get(category)
        and assessments[category].sufficient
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
        "knowledge": claims,
        "new_assertions_by_category": novelty,
        "detail_reviews_used": detail_reviews_used,
        "knowledge_issues": issues,
        "processed_section_ids": list(dict.fromkeys(processed_ids)),
        "extraction_section_status": section_status,
        "coverage_assessment_status": coverage_status,
        "coverage_assessments": list(assessments.values()),
        "evaluated_categories": evaluated,
        "covered_categories": covered,
        "pending_categories": [category for category in categories if category not in covered],
        **({"context_stop_reason": stop_reason} if stop_reason else {}),
    }
