"""Task-local invocation lifecycle reporting, independent of agents and transport."""

import asyncio
import inspect
from contextlib import contextmanager
from contextvars import ContextVar
from datetime import UTC, datetime
from time import monotonic

from langchain_core.runnables import Runnable, RunnableConfig

from ..agent_services.execution_tracking.events import (
    invocation_event_context,
    record_event,
)
from ..config.logs import get_logger
from ..infrastructure.tracing_sink import child_span_id, trace_event
from ..services.execution_error_details import (
    capture_execution_errors,
    exception_error_detail,
    result_error_detail,
)
from .cancellation import check_cancellation

logger = get_logger("invocation-reporting")
_reporter = ContextVar("invocation_reporter", default=None)
_active = ContextVar("active_invocation", default=None)


@contextmanager
def invocation_reporting(reporter):
    """Background tasks inherit their pipeline's sink, never another audit's."""
    token = _reporter.set(reporter)
    try:
        yield
    finally:
        _reporter.reset(token)


async def _send(receipt):
    if _reporter.get() is None:
        return
    try:
        await _reporter.get()(dict(receipt))
    except Exception as error:  # noqa: BLE001 - telemetry must not fail agent work
        logger.warning("Invocation callback failed (%s)", type(error).__name__)


async def report_invocation_usage(runtime):
    active = _active.get()
    if active is None:
        return
    receipt, sources = active
    sources[runtime] = runtime.usage_totals()
    # Exact totals stay unknown after an unmetered attempt. Live counters must
    # still advance with known usage, explicitly marked as a partial count.
    receipt["unknown_usage_attempts"] = sum(usage.get("unknown_usage_attempts", 0) for usage in sources.values())
    for key in ("input_tokens", "output_tokens"):
        counts = []
        for usage in sources.values():
            value = usage.get(key)
            if value is None and usage.get("provider_attempts", 0) > usage.get("unknown_usage_attempts", 0):
                value = usage.get("reported_" + key)
            if isinstance(value, int):
                counts.append(value)
        receipt[key] = sum(counts) if counts else None
    await _send(receipt)


async def report_invocation_phase(phase):
    active = _active.get()
    if active is None:
        return
    receipt, _ = active
    record_event("phase.changed", name=phase, action_id=receipt["invocation_id"], status="running",
        metadata={"phase_sequence": receipt["phase_sequence"] + 1})
    if receipt["phase"] == phase:
        return
    receipt["phase"] = phase
    receipt["phase_sequence"] += 1
    await _send(receipt)


def phase_node(name, operation):
    """Observe an existing graph node without changing its outputs or routes."""
    async def node(state, config: RunnableConfig):
        active = _active.get()
        receipt = active[0] if active else {}
        span_id = child_span_id(f"node-{name}")
        details = {"node": name, "invocationId": receipt.get("invocation_id"),
                   "agentId": receipt.get("agent_id"), "parentInvocationId": receipt.get("parent_invocation_id")}
        began = monotonic()
        trace_event("node.started", span_id=span_id, message=f"node {name} started", details=details)
        try:
            check_cancellation()
            await report_invocation_phase(name)
            check_cancellation()
            if isinstance(operation, Runnable):
                result = await operation.ainvoke(state, config)
            else:
                result = operation(state)
                result = await result if inspect.isawaitable(result) else result
        except BaseException as error:
            status = "cancelled" if isinstance(error, asyncio.CancelledError) else (
                "timeout" if isinstance(error, TimeoutError) else "error")
            trace_event("node.finished", span_id=span_id, status=status, error_code=type(error).__name__,
                        message=f"node {name} failed with {type(error).__name__}",
                        duration_ms=round((monotonic() - began) * 1000, 3), details=details)
            raise
        trace_event("node.finished", span_id=span_id, status="ok", message=f"node {name} finished",
                    duration_ms=round((monotonic() - began) * 1000, 3), details=details)
        return result
    return node


async def observe_invocation(operation, *, agent_id, invocation_id, run_id, status_resolver=None):
    """Wrap actual execution, preserving results, exceptions and cancellation."""
    began = monotonic()
    try:
        check_cancellation()
    except asyncio.CancelledError:
        if inspect.iscoroutine(operation):
            operation.close()
        raise
    parent = _active.get()
    receipt = {"agent_id": agent_id, "invocation_id": invocation_id, "run_id": run_id,
        "parent_invocation_id": parent[0]["invocation_id"] if parent else None,
        "status": "running", "started_at": datetime.now(UTC).isoformat(), "finished_at": None,
        "input_tokens": None, "output_tokens": None, "error": None, "phase": None, "phase_sequence": 0}
    token = _active.set((receipt, {}))
    event_context = invocation_event_context(receipt)
    event_context.__enter__()
    began = False
    try:
        record_event("invocation.started", action_id=invocation_id, name=agent_id, status="running")
        await _send(receipt)
        check_cancellation()
        began = True
        with capture_execution_errors() as children:
            result = await operation
        status = status_resolver(result) if status_resolver is not None else getattr(result, "status", None)
        receipt["status"] = "completed" if status in {"complete", "completed"} else (
            status if status in {"partial", "failed", "cancelled", "timeout"} else "partial")
        detail = result_error_detail(result, agent_id=agent_id, invocation_id=invocation_id, children=children)
        if detail is not None:
            receipt["error_detail"] = detail.model_dump(mode="json", by_alias=True)
            receipt["error"] = detail.message
        return result
    except BaseException as error:
        if not began and hasattr(operation, "close"):
            operation.close()
        receipt["status"] = "cancelled" if isinstance(error, asyncio.CancelledError) else (
            "timeout" if isinstance(error, TimeoutError) else "failed")
        receipt["error"] = None if isinstance(error, asyncio.CancelledError) else type(error).__name__
        if not isinstance(error, asyncio.CancelledError):
            detail = exception_error_detail(error, agent_id=agent_id, invocation_id=invocation_id)
            receipt["error_detail"] = detail.model_dump(mode="json", by_alias=True)
            receipt["error"] = detail.message
        raise
    finally:
        receipt["finished_at"] = datetime.now(UTC).isoformat()
        receipt["phase"] = None
        receipt["phase_sequence"] += 1
        trace_event("invocation.completed", status=receipt["status"],
                    duration_ms=round((monotonic() - began) * 1000, 3),
                    details={"agentId": agent_id, "invocationId": invocation_id,
                             "status": receipt["status"], "phaseSequence": receipt["phase_sequence"],
                             "inputReported": receipt.get("input_tokens"),
                             "outputReported": receipt.get("output_tokens"),
                             "error": bool(receipt.get("error"))})
        try:
            record_event("invocation.finished", action_id=invocation_id, name=agent_id, status=receipt["status"])
            await _send(receipt)
        finally:
            _active.reset(token)
            event_context.__exit__(None, None, None)
