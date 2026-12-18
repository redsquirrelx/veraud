"""Report cumulative usage without coupling agents to backend HTTP."""

import math
from contextlib import contextmanager
from contextvars import ContextVar
from functools import partial

from ..config.logs import get_logger
from ..infrastructure.callback.schemas import ExecutionProgress
from ..infrastructure.execution_events import record_action, record_model_usage
from ..infrastructure.llm.usage import extract_text, response_usage
from ..runtimes.repository.token_budget import account_tokens

logger = get_logger("usage-reporting")
_stage_usage = ContextVar("stage_usage", default=None)


@contextmanager
def stage_usage(hooks, stage):
    """Vincula el consumo del ejecutor a la etapa que ya gestiona los callbacks."""
    token = _stage_usage.set((hooks, stage) if hooks is not None else None)
    try:
        yield
    finally:
        _stage_usage.reset(token)


async def report_progress(callbacks, execution_id, usage):
    if callbacks is None or execution_id is None:
        return
    try:
        await callbacks.progress(execution_id, usage)
    except Exception as error:  # noqa: BLE001 - Callback transport must not discard model work.
        logger.warning("Usage callback for execution %s failed (%s)", execution_id, type(error).__name__)


def gateway_progress(gateway, budget):
    totals = gateway.usage_totals()
    _, estimated = account_tokens(gateway, budget)
    return ExecutionProgress(
        input_tokens=totals["reported_input_tokens"]
        if any(call["input_tokens"] is not None for call in gateway.calls) else None,
        output_tokens=totals["reported_output_tokens"]
        if any(call["output_tokens"] is not None for call in gateway.calls) else None,
        estimated_tokens=estimated,
    )


class ReportingModel:
    """Transparent model decorator for agents that don't use ModelGateway."""

    def __init__(self, delegate, callbacks, execution_id):
        self.delegate = delegate
        self.callbacks = callbacks
        self.execution_id = execution_id
        self.usage = ExecutionProgress()
        self._progress = partial(report_progress, callbacks, execution_id)
        binding = _stage_usage.get()
        if execution_id is None and binding is not None:
            hooks, stage = binding
            hooks.register_usage(stage, lambda usage=self.usage: usage)
            self._progress = partial(hooks.on_stage_progress, stage)

    def __getattr__(self, name):
        return getattr(self.delegate, name)

    @record_action("model", name="text_model", capture_usage=True)
    async def generate(self, message):
        try:
            response = await self.delegate.generate(message)
        except BaseException:
            estimated = math.ceil(len(message) / 4) + self.settings.max_tokens
            self.usage.estimated_tokens += estimated
            record_model_usage(estimated_tokens=estimated)
            await self._progress(self.usage)
            raise
        counts = response_usage(response)
        estimated = 0
        for name in ("input_tokens", "output_tokens"):
            count = counts[name]
            if count is not None:
                setattr(self.usage, name, (getattr(self.usage, name) or 0) + count)
            else:
                text = message if name == "input_tokens" else extract_text(response)
                estimated += math.ceil(len(text) / 4)
        self.usage.estimated_tokens += estimated
        record_model_usage(**counts, estimated_tokens=estimated)
        await self._progress(self.usage)
        return response
