"""V2 routing: continue around individual limits; stop only when work is exhausted."""

from langgraph.graph import END

from ..routing import route_after_plan  # noqa: F401 - shared deterministic plan routing
from .state import ArchitectureContextV2State


def route_after_plan_v2(
    state: ArchitectureContextV2State, *, trace=None
) -> str:
    """Plan routing that refreshes stale pending rationales before closing."""
    if state["retrieval_plan"].tasks:
        destination = "retrieve_documents"
        reason = "planned_tasks"
    elif (
        not state.get("context_stop_reason")
        and state.get("pending_categories")
        and set(state.get("coverage_reused", []))
        & set(state["pending_categories"])
    ):
        destination = "refresh_coverage"
        reason = "stale_pending_assessments"
    else:
        destination = END
        reason = state.get("context_stop_reason") or "no_useful_tasks"
    if trace:
        trace(
            "route",
            node="plan_retrieval",
            round=state.get("retrieval_round", 0),
            destination=destination,
            reason=reason,
        )
    return destination


def route_after_extraction(
    state: ArchitectureContextV2State,
    *,
    trace=None,
    max_iterations: int | None = None,
    maximize_claim_diversity: bool = True,
) -> str:
    """Unlike V1, a ``limited``/``error`` retrieval does not end the exploration.

    The graph keeps planning for unread sources while a round still makes
    progress. It stops on an explicit terminal reason, the iteration backstop,
    or a round that added neither assertions nor newly processed sections.
    """
    reason = state.get("context_stop_reason")
    unread = any(
        document.path not in {section.path for section in state.get("retrieved_sections", [])}
        for document in state.get("documents", [])
    )
    if reason:
        destination = END
    elif max_iterations is not None and state.get("retrieval_round", 0) >= max_iterations:
        destination = END
        reason = "iteration_limit"
    elif (
        state.get("retrieval_round", 0) > 1
        and "new_assertions_by_category" in state
        and not any(state["new_assertions_by_category"].values())
        and not state.get("round_new_sections", 0)
    ):
        destination = END
        reason = "no_progress"
    elif state.get("pending_categories") or unread:
        destination = "plan_retrieval"
        reason = "pending_categories" if state.get("pending_categories") else "unread_documents"
    else:
        destination = END
        reason = "coverage_complete"
    if (
        destination == END
        and not state.get("context_stop_reason")
        and state.get("pending_categories")
        and set(state.get("coverage_reused", []))
        & set(state["pending_categories"])
    ):
        # One fresh pass for stale pending rationales before the final contract.
        destination = "refresh_coverage"
        reason = "stale_pending_assessments"
    if trace:
        trace(
            "route",
            node="extract_knowledge",
            destination=destination,
            round=state.get("retrieval_round", 0),
            reason=reason,
        )
    return destination
