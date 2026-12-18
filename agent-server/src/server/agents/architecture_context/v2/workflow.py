"""V2 documentary graph: same topology, continuation instead of early aborts."""

import asyncio
import inspect
from functools import partial

from langgraph.graph import END, START, StateGraph

from config.agents.tools import ToolLimits
from server.runtimes.investigation.structured import safe_diagnostic

from ..discovery import discover_documents
from ..schemas import RetrievalPlan
from .extraction import extract_knowledge
from .finalization import validate_and_finalize
from .planning import plan_retrieval
from .retrieval import retrieve_documents
from .routing import route_after_extraction, route_after_plan_v2
from .state import ArchitectureContextV2State


async def refresh_coverage(state, *, model):
    """One last fresh assessment for pending categories whose rationale was reused.

    Only runs at the end of the exploration, so the normal loop keeps its reuse
    savings while the final rationales describe the final catalog.
    """
    targets = set(state.get("coverage_reused", [])) & set(state.get("pending_categories", []))
    if (
        not targets
        or model is None
        or getattr(getattr(model, "gateway", None), "stopped", False)
    ):
        return {}
    return await extract_knowledge(
        {**state, "coverage_refresh_targets": sorted(targets)}, model=model
    )


async def run_node(state, *, name, node, schema=None, **kwargs):
    """Retain prior evidence when a later node fails; never fabricate coverage."""
    try:
        if inspect.iscoroutinefunction(node):
            return await node(state, **kwargs)
        return await asyncio.to_thread(node, state, **kwargs)
    except Exception as error:
        if name == "validate_and_finalize":
            raise
        diagnostic = safe_diagnostic(error, schema)
        update = {"execution_error": diagnostic}
        if name == "plan_retrieval":
            update.update(
                retrieval_plan=RetrievalPlan(tasks=[]),
                context_stop_reason="plan_retrieval_failed",
            )
        elif name == "discover_documents":
            update.update(
                documents=[],
                document_discovery_status="error",
                document_discovery_error=diagnostic,
            )
        else:
            update["context_stop_reason"] = f"{name}_failed"
        return update


def build_workflow(
    service,
    managed,
    retrieval_budget,
    *,
    node_runner=run_node,
    discovery_only=False,
    trace=None,
    nodes=None,
    discovery_router=None,
):
    graph = StateGraph(ArchitectureContextV2State)

    def add(name, node, **kwargs):
        node = (nodes or {}).get(name, node)
        graph.add_node(name, partial(node_runner, name=name, node=node, **kwargs))

    add("validate_and_finalize", validate_and_finalize)
    graph.add_edge("validate_and_finalize", END)
    add("discover_documents", discover_documents, indexing_service=service)
    graph.add_edge(START, "discover_documents")
    if discovery_only:
        graph.add_edge("discover_documents", "validate_and_finalize")
        return graph.compile()

    limits = getattr(managed, "limits", None)
    maximize_diversity = getattr(limits, "maximize_claim_diversity", True)
    tool_limits = (
        ToolLimits(
            max_source_lines=limits.max_source_lines,
            max_source_characters=limits.max_source_characters,
        )
        if limits is not None
        else None
    )
    add("plan_retrieval", plan_retrieval, model=managed, schema=RetrievalPlan,
        maximize_claim_diversity=maximize_diversity)
    graph.add_conditional_edges(
        "discover_documents",
        discovery_router or (
            lambda state: "plan_retrieval"
            if state["document_discovery_status"] == "ready"
            else "validate_and_finalize"
        ),
    )
    add("retrieve_documents", retrieve_documents, indexing_service=service,
        limits=tool_limits, budget=retrieval_budget,
        timing=managed.timing if managed else None, trace=trace)
    add("extract_knowledge", extract_knowledge, model=managed)
    add("refresh_coverage", refresh_coverage, model=managed)
    graph.add_edge("refresh_coverage", "validate_and_finalize")
    graph.add_conditional_edges("plan_retrieval", partial(route_after_plan_v2, trace=trace),
                                {END: "validate_and_finalize", "retrieve_documents": "retrieve_documents",
                                 "refresh_coverage": "refresh_coverage"})
    graph.add_conditional_edges(
        "retrieve_documents",
        lambda state: "validate_and_finalize" if state.get("context_stop_reason") else "extract_knowledge",
    )
    graph.add_conditional_edges(
        "extract_knowledge",
        partial(
            route_after_extraction,
            trace=trace,
            maximize_claim_diversity=maximize_diversity,
            max_iterations=getattr(limits, "max_iterations", None),
        ),
        {END: "validate_and_finalize", "plan_retrieval": "plan_retrieval",
         "refresh_coverage": "refresh_coverage"},
    )
    return graph.compile()
