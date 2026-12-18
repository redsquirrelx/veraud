"""V2 finalization: deterministic integrity checks with every failure isolated.

Differences from V1 (``..finalization``): malformed coverage assessments are
diagnosed instead of aborting the node, limited retrieval is reported as a
non-blocking documentary limitation (only real retrieval errors degrade the
status), and ``evaluated_categories`` is recomputed from the surviving evidence.
"""

from typing import get_args

from pydantic import ValidationError

from server.runtimes.investigation.structured import safe_diagnostic
from server.services.document_indexing import (
    DocumentRecord,
    DocumentSection,
    IndexReference,
)

from ..extraction import _validate_section
from ..observability import architecture_context_event, reason_slug
from ..schemas import (
    ArchitectureContextResult,
    CategoryAssessment,
    FinalizationDiagnostic,
    KnowledgeClaim,
    KnowledgeIssue,
    RetrievalCategory,
    RetrievalRecord,
    SectionKnowledge,
)
from .state import ArchitectureContextV2State


def _revalidate(value, schema):
    # model_copy/update can bypass validation: explicitly validate fresh data.
    return schema.model_validate(value.model_dump() if hasattr(value, "model_dump") else value)


def validate_and_finalize(state: ArchitectureContextV2State) -> ArchitectureContextV2State:
    """Preserve valid items and report each failure independently in the final state."""
    diagnostics = []

    def reject(target, position, reason, section_ids=()):
        diagnostics.append(FinalizationDiagnostic(
            target=target, position=position, reason=reason, section_ids=list(section_ids),
        ))
        # reason may be a raw ValueError string; only the stable slug ever crosses the boundary.
        architecture_context_event(
            "architecture_context.finalization_item_rejected",
            status="rejected",
            error_code=reason_slug(reason),
            message=f"Finalization rejected a {target}",
            details={"target": target, "sections": len(section_ids)},
        )

    if state.get("execution_error"):
        reject("execution", None, state["execution_error"])

    try:
        index = _revalidate(state.get("document_index"), IndexReference)
    except ValidationError as error:
        index = None
        reject("index", None, safe_diagnostic(error, IndexReference))

    documents = {}
    duplicate_paths = set()
    for position, raw in enumerate(state.get("documents", [])):
        try:
            document = _revalidate(raw, DocumentRecord)
            if index is None or any(
                getattr(document, key) != getattr(index, key)
                for key in IndexReference.model_fields
            ):
                raise ValueError("Document provenance does not match the trusted index")
            if document.path in documents:
                duplicate_paths.add(document.path)
                raise ValueError("Duplicate document path in catalog")
            documents[document.path] = document
        except (ValidationError, ValueError) as error:
            reject("document", position, safe_diagnostic(error, DocumentRecord) if isinstance(error, ValidationError) else str(error))
    for path in duplicate_paths:
        documents.pop(path, None)

    sections = {}
    duplicate_ids = set()
    invalid_section_ids = set()
    for position, raw in enumerate(state.get("retrieved_sections", [])):
        try:
            section = _revalidate(raw, DocumentSection)
            document = documents.get(section.path)
            if document is None or any(
                getattr(section, key) != getattr(document, key)
                for key in DocumentRecord.model_fields
            ):
                raise ValueError("Section provenance does not match its catalog document")
            if len(section.content.splitlines(keepends=True)) != section.end_line - section.start_line + 1:
                raise ValueError("Section text does not match its original line range")
            if section.section_id in sections:
                duplicate_ids.add(section.section_id)
                raise ValueError("Duplicate section ID in retrieved sections")
            sections[section.section_id] = section
        except (ValidationError, ValueError) as error:
            section_id = raw.get("section_id") if isinstance(raw, dict) else getattr(raw, "section_id", None)
            if isinstance(section_id, str):
                invalid_section_ids.add(section_id)
            reject("section", position, safe_diagnostic(error, DocumentSection) if isinstance(error, ValidationError) else str(error),
                   [section_id] if isinstance(section_id, str) else [])
    for section_id in duplicate_ids | invalid_section_ids:
        sections.pop(section_id, None)

    claims, issues = [], []
    rejected_categories = set()
    invalid_claim_sections = set()
    sanitized_issues = []
    for position, raw in enumerate(state.get("knowledge", [])):
        claim = None
        try:
            claim = _revalidate(raw, KnowledgeClaim)
            if len(set(claim.section_ids)) != len(claim.section_ids):
                raise ValueError("Claim section IDs must be unique")
            if not set(claim.section_ids) <= sections.keys():
                raise ValueError("Claim references an unavailable or invalid section")
            for evidence in claim.evidence:
                section = sections.get(evidence.section_id)
                if section is None:
                    raise ValueError("Claim evidence references an unavailable section")
                first = evidence.start_line - section.start_line
                last = evidence.end_line - section.start_line
                lines = section.content.splitlines(keepends=True)
                if first < 0 or last < first or last >= len(lines):
                    raise ValueError("Claim evidence range is outside its original section")
                if evidence.quote != "".join(lines[first : last + 1]):
                    raise ValueError("Claim quote does not match its original lines literally")
            _, _, errors = _validate_section(
                SectionKnowledge(section_id=claim.section_ids[0], claims=[claim]),
                sections[claim.section_ids[0]], sections,
            )
            if errors:
                raise ValueError(str(errors[0]))
            claims.append(claim)
        except (ValidationError, ValueError) as error:
            ids = claim.section_ids if claim else []
            if claim:
                rejected_categories.add(claim.category)
                invalid_claim_sections.update(ids)
            else:
                rejected_categories.update(get_args(RetrievalCategory))
            reject("claim", position, safe_diagnostic(error, KnowledgeClaim) if isinstance(error, ValidationError) else str(error), ids)

    for position, raw in enumerate(state.get("knowledge_issues", [])):
        issue = None
        try:
            issue = _revalidate(raw, KnowledgeIssue)
            if len(set(issue.section_ids)) != len(issue.section_ids) or not set(issue.section_ids) <= sections.keys():
                raise ValueError("Issue section IDs must be unique and reference valid sections")
            unknown = [
                reference for reference in issue.document_references
                if reference not in documents
            ]
            if unknown:
                # Keep the documented uncertainty; discard only the invented paths.
                issue = issue.model_copy(update={
                    "document_references": [
                        reference for reference in issue.document_references
                        if reference in documents
                    ]
                })
                sanitized_issues.append({"position": position, "removed": len(unknown)})
            issues.append(issue)
        except (ValidationError, ValueError) as error:
            if issue:
                rejected_categories.add(issue.category)
                invalid_claim_sections.update(issue.section_ids)
            else:
                rejected_categories.update(get_args(RetrievalCategory))
            reject("issue", position, safe_diagnostic(error, KnowledgeIssue) if isinstance(error, ValidationError) else str(error), issue.section_ids if issue else [])

    section_status = dict(state.get("extraction_section_status", {}))
    for section_id in invalid_section_ids | duplicate_ids:
        section_status[section_id] = "failed"
    for section_id in state.get("processed_section_ids", []):
        if section_id not in sections:
            reject("execution", None, "Processed section ID does not reference a valid section", [section_id])
        else:
            section_status.setdefault(section_id, "completed")
    for section_id in sections:
        if section_id in invalid_claim_sections:
            section_status[section_id] = "partial"
        else:
            section_status.setdefault(section_id, "failed")
    processed_ids = [
        section_id for section_id in dict.fromkeys(state.get("processed_section_ids", []))
        if section_id in sections and section_status.get(section_id) == "completed"
    ]

    # Assessments are output-contract objects: validate each one independently.
    valid_assessments = []
    for position, raw in enumerate(state.get("coverage_assessments", [])):
        try:
            valid_assessments.append(_revalidate(raw, CategoryAssessment))
        except (ValidationError, ValueError) as error:
            reject(
                "execution",
                position,
                "Invalid coverage assessment: "
                + (safe_diagnostic(error, CategoryAssessment) if isinstance(error, ValidationError) else str(error)),
            )
    partial_assessments = (
        valid_assessments if state.get("coverage_assessment_status") == "failed" else []
    )
    confirmed_partial = {
        item.category for item in partial_assessments if item.sufficient
        and sum(other.category == item.category for other in partial_assessments) == 1
    }
    categories = list(get_args(RetrievalCategory))
    covered = [
        category for category in categories
        if (state.get("coverage_assessment_status") == "completed" or category in confirmed_partial)
        and category in state.get("covered_categories", [])
        and category not in state.get("pending_categories", [])
        and category not in rejected_categories
        and any(claim.category == category for claim in claims)
    ]
    incomplete_sections = {
        section_id for section_id, status in section_status.items()
        if status != "completed"
    }
    incomplete = bool(incomplete_sections)
    covered = [
        category for category in covered
        if all(
            evidence.section_id not in incomplete_sections
            for claim in claims if claim.category == category
            for evidence in claim.evidence
        )
    ]
    if any(item.target in {"index", "document", "section", "execution"} for item in diagnostics):
        covered = []

    discovery_failed = state.get("document_discovery_status") == "error"
    retrieval_errors = [
        record for record in state.get("retrieval_history", [])
        if isinstance(record, RetrievalRecord) and record.status == "error"
    ]
    retrieval_limited = [
        record for record in state.get("retrieval_history", [])
        if isinstance(record, RetrievalRecord) and record.status == "limited"
    ]
    stop_reason = state.get("context_stop_reason") or (
        "retrieval_incomplete" if retrieval_errors else None
    )
    coverage_status = state.get("coverage_assessment_status") or "not_run"
    if coverage_status == "deferred":
        coverage_status = "not_run"
        covered = []
    pending = [category for category in categories if category not in covered]
    assessment_by_category = {item.category: item for item in valid_assessments}

    def _pending_reason(category) -> str:
        """Why a category did not end covered; the model's rationale when it exists."""
        assessment = assessment_by_category.get(category)
        if assessment is not None and not assessment.sufficient:
            return assessment.rationale
        reasons = []
        if assessment is None:
            reasons.append(
                f"no category assessment was retained (coverage {coverage_status})"
            )
        else:
            reasons.append(
                "the model judged it sufficient, but the result did not confirm that"
            )
            if coverage_status != "completed":
                reasons.append(f"coverage assessment ended as {coverage_status}")
        if category in rejected_categories:
            reasons.append("claims or issues were rejected during finalization")
        if any(
            evidence.section_id in incomplete_sections
            for claim in claims if claim.category == category
            for evidence in claim.evidence
        ):
            reasons.append("its evidence comes from sections with partial or failed extraction")
        if not any(claim.category == category for claim in claims):
            reasons.append("no accepted claim remained for it")
        return "; ".join(reasons)

    if (not incomplete and not diagnostics and not stop_reason and not discovery_failed
            and state.get("coverage_assessment_status") == "completed"):
        # Documentary gaps describe the repository, not a failed exploration.
        status = "complete"
        reason = "exploration_complete" if pending else "coverage_complete"
    elif (discovery_failed or diagnostics or stop_reason) and not claims and not issues:
        status = "failed"
        reason = stop_reason or ("document_discovery_failed" if discovery_failed else "validation_failed")
    else:
        status = "partial"
        reason = stop_reason or ("validation_failed" if diagnostics else "incomplete_coverage")

    limitations = []
    for record in retrieval_limited:
        limitations.append(
            f"retrieval limited ({record.error or 'allowance'}): "
            f"{record.task.operation} "
            f"{getattr(record.task, 'path', None) or getattr(record.task, 'query', '')}"
        )
    skipped = list(state.get("skipped_sections", []))
    if skipped:
        limitations.append(
            f"{len(skipped)} source section(s) exceeded the read allowance and were not inspected"
        )
    if sanitized_issues:
        limitations.append(
            f"{len(sanitized_issues)} issue(s) had "
            f"{sum(item['removed'] for item in sanitized_issues)} document reference(s) "
            "absent from the catalog; those references were discarded"
        )
    failures = list(state.get("extraction_failures", []))
    if failures:
        limitations.append(
            f"{len(failures)} extraction batch(es) did not complete: "
            + ", ".join(sorted({item.get('reason', 'unknown') for item in failures}))
        )
    if state.get("planning_stopped"):
        limitations.append(
            "planning stopped after an invalid corrected plan; exploration ended at its last valid state"
        )
    comments = [
        f"{category}: {_pending_reason(category)}"
        for category in pending
        if _pending_reason(category)
    ]
    comments.extend(dict.fromkeys(limitations))

    architecture_context_event(
        "architecture_context.finalization",
        status={"complete": "ok", "partial": "warning", "failed": "error"}[status],
        error_code=reason,
        message=f"Architecture context finalized as {status}",
        details={
            "execution_status": status,
            "reason": reason,
            "covered": len(covered),
            "pending": len(pending),
            "claims": len(claims),
            "issues": len(issues),
            "validation_errors": len(diagnostics),
        },
    )
    consulted_paths = {section.path for section in sections.values()}
    consulted_documents = [document for path, document in documents.items() if path in consulted_paths]
    evaluated = [
        category for category in categories
        if any(item.category == category and item.sufficient for item in valid_assessments)
        and any(claim.category == category for claim in claims)
        and category not in rejected_categories
    ]
    result = ArchitectureContextResult(
        document_index=index,
        knowledge=claims,
        knowledge_issues=issues,
        covered_categories=covered,
        pending_categories=pending,
        coverage_assessment_status=coverage_status,
        coverage_assessments=valid_assessments,
        comments=comments,
        evaluated_categories=evaluated,
        consulted_documents=consulted_documents,
        section_paths={section_id: section.path for section_id, section in sections.items()},
        validation_errors=diagnostics,
        execution_status=status,
        finalization_reason=reason,
        execution_error=state.get("execution_error") or state.get("document_discovery_error"),
    )
    return {
        "result": result,
        "knowledge": claims,
        "knowledge_issues": issues,
        "covered_categories": covered,
        "pending_categories": pending,
        "coverage_assessment_status": coverage_status,
        "evaluated_categories": evaluated,
        "processed_section_ids": processed_ids,
        "extraction_section_status": section_status,
        "consulted_documents": consulted_documents,
        "validation_errors": diagnostics,
        "execution_status": status,
        "finalization_reason": reason,
    }
