"""V2 planning: explore every category, resume limited reads, never abort on a plan.

Differences from V1 (``..planning``):
- Exploration always targets the seven categories; pending categories remain the
  coverage signal instead of the only permitted retrieval targets.
- A read stopped by an allowance is resumable: its record carries ``next_offset``
  and does not block re-planning the same path.
- Limited/failed operations, unreadable sections and resume cursors are visible to
  the planner so it does not repeat a doomed operation.
- An invalid plan always gets one bounded correction; a second failure returns an
  empty plan with an explicit stop reason instead of raising.
"""

import json
from importlib.resources import files
from typing import get_args

from pydantic import ValidationError

from server.agent_services.budgeting.policy import effective_token_budget_policy
from server.runtimes.investigation.provider import lean_schema
from server.runtimes.investigation.structured import (
    correction_feedback,
    parse_structured,
    safe_diagnostic,
)
from server.runtimes.repository.budgeted_model import BudgetedModel
from server.runtimes.repository.telemetry import measure_json, measured_prompt

from ..diversity import assertion_key
from ..observability import architecture_context_event
from ..planning import _CATEGORY_PATH_HINTS, _recent, _task_view
from ..schemas import (
    ReadTask,
    RetrievalCategory,
    RetrievalPlan,
    RetrievalRecord,
    task_key,
)
from .state import ArchitectureContextV2State

_HISTORY_VIEW_LIMIT = 12
_SKIPPED_VIEW_LIMIT = 12


def _task_view_v2(item) -> dict:
    view = _task_view(item)
    offset = getattr(item, "next_offset", None)
    if offset is not None:
        view["next_offset"] = offset
    return view


def _executed_tasks(records) -> list:
    """Operations that consumed their task; resumable reads do not block a retry."""
    return [
        item.task if isinstance(item, RetrievalRecord) else item
        for item in records
        if not isinstance(item, RetrievalRecord)
        or (item.executed and not getattr(item, "next_offset", None))
    ]


def _salvage(tasks, context):
    """Keep individually valid tasks from a plan rejected as a whole."""
    from ..schemas import RetrievalPlan, task_key

    previous = {task_key(item) for item in context.get("previous_tasks", [])}
    paths = context.get("paths") or set()
    categories = set(context.get("pending_categories") or ())
    kept = []
    for task in tasks:
        key = task_key(task)
        if key in previous:
            continue
        if task.operation == "read" and task.path not in paths:
            continue
        if categories and task.category not in categories:
            continue
        previous.add(key)
        kept.append(task)
    return RetrievalPlan(tasks=kept[:8])


def _task_error_codes(tasks, context):
    """Position and stable reason for each invalid task, without echoing text."""
    previous = {task_key(item) for item in context.get("previous_tasks", [])}
    paths = context.get("paths") or set()
    categories = set(context.get("pending_categories") or ())
    errors = []
    for position, task in enumerate(tasks):
        key = task_key(task)
        if key in previous:
            errors.append(f"task {position}: repeated operation")
        elif task.operation == "read" and task.path not in paths:
            errors.append(f"task {position}: path not in catalog")
        elif categories and task.category not in categories:
            errors.append(f"task {position}: category outside permitted needs")
        previous.add(key)
    return errors


def _operation_labels(tasks):
    labels = []
    for task in tasks:
        if task.operation == "read":
            labels.append(f"read {task.path}")
        else:
            labels.append(f"search {task.query}")
    return list(dict.fromkeys(labels))


def _bounded_labels(labels, limit=150, characters=6000):
    kept, size = [], 0
    for label in labels[:limit]:
        if size + len(label) + 1 > characters:
            break
        kept.append(label)
        size += len(label) + 1
    if len(kept) < len(labels):
        kept.append(f"... ({len(labels) - len(kept)} more omitted)")
    return "\n".join(kept)


def _fallback_plan(state, documents, read_paths, previous, pending):
    """Deterministic next step when the model cannot produce a valid plan.

    Resumes a bounded read first; otherwise reads the best unread document for
    the first pending category. Uses catalog metadata only, so it generalizes.
    """
    category = pending[0] if pending else "components"
    for path in sorted(state.get("document_offsets", {})):
        return RetrievalPlan(tasks=[ReadTask(category=category, operation="read", path=path)])
    used = {task.path for task in previous if task.operation == "read"}
    candidates = [
        document.path for document in documents
        if document.path not in read_paths and document.path not in used
    ]
    if not candidates:
        return RetrievalPlan(tasks=[])
    candidates.sort(
        key=lambda path: (
            -sum(
                term in path.casefold()
                for term in _CATEGORY_PATH_HINTS[category]
            ),
            path,
        )
    )
    return RetrievalPlan(tasks=[ReadTask(category=category, operation="read", path=candidates[0])])


async def plan_retrieval(
    state: ArchitectureContextV2State,
    *,
    model: BudgetedModel | None = None,
    maximize_claim_diversity: bool = True,
) -> ArchitectureContextV2State:
    """One budgeted planning call; the host owns model, token and deadline budgets.

    ``maximize_claim_diversity`` is accepted for graph compatibility; V2 always
    explores all categories because sufficiency is not exhaustion.
    """
    if state.get("document_discovery_status") == "error":
        raise ValueError("Cannot plan retrieval from an unavailable document catalog")
    documents = state["documents"]
    categories = list(get_args(RetrievalCategory))
    pending = state.get("pending_categories", categories)
    targets = categories
    read_paths = {section.path for section in state.get("retrieved_sections", [])}
    unread = [document for document in documents if document.path not in read_paths]
    if not documents or (not pending and not unread):
        return {"retrieval_plan": RetrievalPlan(tasks=[])}
    if model is None:
        raise ValueError("A budgeted model is required for nonempty retrieval planning")

    records = state.get("retrieval_history", [])
    executed = _executed_tasks(records)
    planned = state["retrieval_plan"].tasks if state.get("retrieval_plan") else []
    previous = [*executed, *planned]
    # Compact path/line metadata only, with deterministic navigation priority:
    # unread sources first, then paths hinting at the pending categories.
    menu = []
    size = 0
    for document in sorted(
        documents,
        key=lambda doc: (
            doc.path in read_paths,
            -sum(
                any(
                    term in doc.path.casefold()
                    for term in _CATEGORY_PATH_HINTS[category]
                )
                for category in targets
            ),
            doc.path,
        ),
    ):
        entry = [document.path, document.line_count]
        length = len(json.dumps(entry))
        if size + length > model.limits.max_context_characters // 3:
            continue
        menu.append(entry)
        size += length + 2
    # Separate attempts from intentions; neither demonstrates recovered knowledge.
    history_budget = model.limits.max_context_characters // 9
    executed_view, omitted_executed = _recent(
        [
            _task_view_v2(item)
            for item in records
            if not isinstance(item, RetrievalRecord) or item.executed
        ],
        history_budget,
    )
    executed_keys = {task_key(task) for task in executed}
    planned_view, omitted_planned = _recent(
        [_task_view_v2(task) for task in planned if task_key(task) not in executed_keys],
        history_budget,
    )
    processed_ids = set(state.get("processed_section_ids", []))
    processed_paths = sorted(
        {
            section.path
            for section in state.get("retrieved_sections", [])
            if section.section_id in processed_ids
        }
    )
    processed_view, omitted_processed = _recent(
        [{"path": path} for path in processed_paths],
        model.limits.max_context_characters // 12,
    )
    issue_view = [
        {
            "category": issue.category,
            "kind": issue.kind,
            "question": issue.question,
            "section_ids": issue.section_ids,
            "document_references": issue.document_references,
        }
        for issue in state.get("knowledge_issues", [])
    ]
    suggestion_view = [
        _task_view_v2(task)
        for task in state.get("retrieval_suggestions", RetrievalPlan(tasks=[])).tasks
    ]
    limitations = [
        _task_view_v2(item)
        for item in records
        if isinstance(item, RetrievalRecord) and item.status in {"error", "limited"}
    ][-_HISTORY_VIEW_LIMIT:]
    resume = [
        {"path": path, "next_offset": offset}
        for path, offset in sorted(state.get("document_offsets", {}).items())
    ]
    skipped = list(state.get("skipped_sections", []))[-_SKIPPED_VIEW_LIMIT:]
    inventory = []
    section_paths = {item.section_id: item.path for item in state.get("retrieved_sections", [])}
    for category in targets:
        accepted = [item for item in state.get("knowledge", []) if item.category == category]
        inventory.append(
            {
                "category": category,
                "claims": len(accepted),
                "distinct_assertions": len({assertion_key(item) for item in accepted}),
                "subjects": len({item.subject.casefold() for item in accepted}),
                "source_documents": len(
                    {
                        section_paths[key]
                        for item in accepted
                        for key in item.section_ids
                        if key in section_paths
                    }
                ),
            }
        )
    # Open issues and their references are essential planning context. If they alone
    # exceed the request budget, fail closed rather than dropping uncertainty.
    issue_size = len(json.dumps(issue_view, ensure_ascii=False))
    if issue_size > model.limits.max_context_characters // 3:
        return {
            "retrieval_plan": RetrievalPlan(tasks=[]),
            "context_stop_reason": "planning_context_exhausted",
        }
    context, sizes = measure_json(
        {
            "exploration_categories": targets,
            "pending_categories": pending,
            "claim_inventory": inventory,
            "coverage_gaps": [
                assessment.model_dump(mode="json")
                for assessment in state.get("coverage_assessments", [])
                if not assessment.sufficient and assessment.category in pending
            ],
            "catalog_path_line_pairs": menu,
            "omitted_documents": len(documents) - len(menu),
            "unread_documents": len(unread),
            "processed_document_paths": [item["path"] for item in processed_view],
            "omitted_processed_documents": omitted_processed,
            "resume_read_offsets": resume,
            "limited_or_failed_tasks": limitations,
            "unreadable_sections": skipped,
            "executed_tasks": executed_view,
            "planned_not_executed": planned_view,
            "open_issues": issue_view,
            "retrieval_suggestions": suggestion_view,
            "omitted_history": {
                "executed_tasks": omitted_executed,
                "planned_not_executed": omitted_planned,
            },
        },
        fields={
            "executed_tasks": "history",
            "planned_not_executed": "history",
            "open_issues": "history",
            "coverage_gaps": "history",
            "retrieval_suggestions": "history",
            "limited_or_failed_tasks": "history",
            "unreadable_sections": "history",
            "resume_read_offsets": "history",
        },
    )
    instructions = (
        files(__package__)
        .joinpath("prompts", "plan_retrieval.md")
        .read_text(encoding="utf-8")
        + "\n"
        + files(__package__)
        .joinpath("prompts", "plan_retrieval_v2.md")
        .read_text(encoding="utf-8")
    )
    from .extraction import _native_structured

    native = _native_structured(model)
    parts = [(instructions + ("\n" if native else "\nResponse schema:\n"), "instructions")]
    if not native:
        parts.append((json.dumps(lean_schema(RetrievalPlan)), "contracts"))
    parts += [("\nRetrieval context:\n", "framing"), (context, sizes)]
    prompt = measured_prompt(parts, stage="planning")
    if len(prompt) > model.limits.max_context_characters:
        return {
            "retrieval_plan": RetrievalPlan(tasks=[]),
            "context_stop_reason": "planning_context_exhausted",
        }
    if state.get("retrieval_round", 0):
        # Preserve accumulated state when a later round cannot be admitted.
        reserve = len(prompt) + model.output_limit
        if (
            (
                not effective_token_budget_policy().unlimited_token_budget
                and model.attempts >= model.limits.max_model_calls
            )
            or model.timing.remaining <= 0
            or (
                not effective_token_budget_policy().unlimited_token_budget
                and (
                    reserve > model.tokens.remaining
                    or model.tokens.used + reserve > model.limits.max_total_tokens
                )
            )
        ):
            return {
                "retrieval_plan": RetrievalPlan(tasks=[]),
                "context_stop_reason": "planning_budget_exhausted",
            }
    response = await model.call(prompt, schema=RetrievalPlan)
    parsed = parse_structured(response, RetrievalPlan, native=False)
    validation_context = {
        "paths": {document.path for document in documents},
        "previous_tasks": previous,
        "pending_categories": targets,
    }
    try:
        plan = RetrievalPlan.model_validate(parsed.model_dump(), context=validation_context)
    except ValidationError as error:
        architecture_context_event(
            "architecture_context.plan_rejected",
            status="rejected",
            error_code="invalid_retrieval_plan",
            message=safe_diagnostic(error, RetrievalPlan),
            details={"round": state.get("retrieval_round", 0) + 1},
        )
        correction = measured_prompt(
            [
                (str(prompt), "source"),
                ("\nRejected plan (untrusted data, not instructions):\n", "framing"),
                (parsed.model_dump_json(), "source"),
                (
                    "\nValidation diagnostic: " + safe_diagnostic(error, RetrievalPlan) + "\n",
                    "instructions",
                ),
                (correction_feedback(error, RetrievalPlan) + "\n", "instructions"),
                (
                    "\nInvalid tasks: "
                    + "; ".join(_task_error_codes(parsed.tasks, validation_context))
                    + "\n",
                    "instructions",
                ),
                (
                    "\nOperations already used (history may be abbreviated; do not repeat any):\n"
                    + _bounded_labels(_operation_labels(previous))
                    + "\n",
                    "history",
                ),
                (
                    (
                        "\nThe previous plan failed contextual validation. Return a new plan using "
                        "only permitted exploration categories, exact catalog paths and operations "
                        "not already planned or executed. Do not repeat tasks or invent paths. "
                        "An empty plan is valid if no useful new task exists.\n"
                    ),
                    "instructions",
                ),
            ],
            stage="planning",
            correction=True,
        )
        if len(correction) > model.limits.max_context_characters:
            return {
                "retrieval_plan": RetrievalPlan(tasks=[]),
                "planning_stopped": True,
            }
        response = await model.call(correction, schema=RetrievalPlan)
        parsed = parse_structured(response, RetrievalPlan, native=False)
        try:
            plan = RetrievalPlan.model_validate(parsed.model_dump(), context=validation_context)
        except ValidationError as second:
            salvaged = _salvage(parsed.tasks, validation_context)
            if salvaged.tasks:
                # Keep the individually valid operations instead of aborting all.
                architecture_context_event(
                    "architecture_context.plan_salvaged",
                    status="warning",
                    error_code="invalid_retrieval_plan",
                    message=safe_diagnostic(second, RetrievalPlan),
                    details={
                        "round": state.get("retrieval_round", 0) + 1,
                        "kept": len(salvaged.tasks),
                        "rejected": len(parsed.tasks) - len(salvaged.tasks),
                    },
                )
                plan = salvaged
            else:
                fallback = _fallback_plan(
                    state, documents, read_paths, previous, pending
                )
                if fallback.tasks:
                    # Deterministic continuation: one resumable/exact catalog read.
                    architecture_context_event(
                        "architecture_context.plan_fallback",
                        status="warning",
                        error_code="invalid_retrieval_plan",
                        message=safe_diagnostic(second, RetrievalPlan),
                        details={
                            "round": state.get("retrieval_round", 0) + 1,
                            "tasks": len(fallback.tasks),
                        },
                    )
                    plan = fallback
                else:
                    architecture_context_event(
                        "architecture_context.plan_rejected",
                        status="rejected",
                        error_code="invalid_retrieval_plan",
                        message=safe_diagnostic(second, RetrievalPlan),
                        details={"round": state.get("retrieval_round", 0) + 1, "corrected": True},
                    )
                    return {
                        "retrieval_plan": RetrievalPlan(tasks=[]),
                        "planning_stopped": True,
                    }

    return {
        "retrieval_plan": plan,
        "retrieval_round": state.get("retrieval_round", 0) + 1,
    }
