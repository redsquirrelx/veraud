"""Provider execution, bounded retries, telemetry, and client cleanup."""

import asyncio
import math
from time import monotonic
from types import SimpleNamespace

from config.agents.provider import ProviderRetryConfig
from server.infrastructure.llm.diagnostics import (
    provider_status as http_status,
)
from server.infrastructure.llm.diagnostics import (
    retry_delay as retry_after,
)
from server.infrastructure.llm.diagnostics import (
    transient as retryable,
)
from server.infrastructure.llm.factory import (
    create_project_model as create_project_model,  # noqa: PLC0414 - public runtime facade
)
from server.infrastructure.llm.resources import (
    close_model_clients as close_model_clients,  # noqa: PLC0414 - public runtime facade
)
from server.infrastructure.llm.retry import RequestPacer
from server.infrastructure.llm.usage import extract_text, response_usage
from server.infrastructure.tracing_sink import child_span_id, trace_event

from ...agent_services.budgeting.telemetry import (
    ModelCallMeasurement,
    execution_telemetry,
    measured_prompt,
)
from ...agent_services.budgeting.timing import ActiveDeadline, within_deadline
from ...agent_services.execution_tracking.events import provider_event, record_action


class ModelGateway:
    """One shared pacer for the full run; the runner owns the delegate client."""

    def __init__(
        self,
        delegate,
        *,
        interval=None,
        max_retries=None,
        backoff=None,
        provider_config: ProviderRetryConfig | None = None,
        on_event=None,
        trace=False,
        remaining_seconds=None,
        on_usage=None,
    ):
        policy = provider_config or ProviderRetryConfig()
        interval = policy.provider_request_interval_seconds if interval is None else interval
        max_retries = policy.max_provider_retries if max_retries is None else max_retries
        backoff = policy.provider_retry_backoff_seconds if backoff is None else backoff
        if (
            not math.isfinite(interval)
            or not math.isfinite(backoff)
            or interval < 0
            or backoff < 0
            or max_retries < 0
        ):
            raise ValueError(
                "Provider pacing/retry limits must be finite and nonnegative."
            )
        self.delegate = delegate
        self.max_retry_wait_seconds = policy.provider_max_retry_wait_seconds
        self.recovery_budget_seconds = policy.provider_recovery_budget_seconds
        self.recovery_wait_seconds = 0.0
        self.request_timeout_seconds = policy.provider_request_timeout_seconds
        self.pacer = RequestPacer(
            interval=interval, max_retries=max_retries, backoff=backoff
        )
        self.calls = []
        self.measurements = []
        self.on_event = on_event
        self.trace = trace
        self.stopped = False
        self.remaining_seconds = remaining_seconds
        self.on_usage = on_usage

    @record_action("model", name="model_gateway")
    async def __call__(self, prompt, *, return_response=False):
        if self.stopped:
            trace_event("provider.request_blocked", status="error", error_code="provider_unavailable",
                        message="Provider unavailable after an earlier terminal failure")
            raise RuntimeError("Provider unavailable after a terminal failure.")
        record = {
            "attempts": 0,
            "wait_seconds": 0.0,
            "status": "failed",
            "input_tokens": None,
            "output_tokens": None,
            "unknown_usage_attempts": 0,
        }
        measurement = getattr(prompt, "measurement", None)
        if measurement is None:
            measurement = measured_prompt(
                [(prompt, "instructions")], stage="unknown"
            ).measurement
        response_characters = None
        finish_reason = None
        delegate = self.delegate
        output_limit = getattr(prompt, "max_output_tokens", None)
        limited_generate = getattr(delegate, "generate_with_output_limit", None)
        if output_limit is not None and limited_generate is not None:

            async def generate_limited(text):
                return await limited_generate(text, max_output_tokens=output_limit)

            delegate = SimpleNamespace(
                generate=generate_limited,
                settings=getattr(self.delegate, "settings", None),
            )
        started = monotonic()
        call_number = len(self.calls) + 1
        wait_reason = "request_pacing_or_shared_cooldown"
        last_http_status = None

        def emit(event, **values):
            provider_event(event, values)
            if self.on_event is not None:
                self.on_event(event, {"call": call_number, **values})

        call_span = child_span_id("provider")
        emit(
            "model_call_started",
            stage=measurement.stage,
            correction=measurement.correction,
            prompt_characters=len(prompt),
            estimated_input_tokens=measurement.estimated_input_tokens,
            estimate_method=measurement.estimate_method,
            context_characters={
                part.category: part.characters for part in measurement.context
            },
        )
        trace_event("provider.request_started", span_id=call_span, parent_span_id=None, message=f"provider request {call_number}",
                    details={"stage": measurement.stage, "attempt": 0, "estimatedInputTokens": measurement.estimated_input_tokens,
                             "promptCharacters": len(prompt)})
        try:
            async with self.pacer.lock:
                for index in range(self.pacer.max_retries + 1):
                    guard = getattr(self, "request_guard", None)
                    if guard is not None:
                        guard(prompt, record["attempts"])
                    delay = max(0, self.pacer.next_allowed - monotonic())
                    if delay:
                        emit(
                            "provider_wait",
                            wait_seconds=delay,
                            reason=wait_reason,
                            attempt=index + 1,
                            max_attempts=self.pacer.max_retries + 1,
                            http_status=last_http_status,
                        )
                    waiting = monotonic()
                    try:
                        await self.pacer.wait()
                    finally:
                        record["wait_seconds"] += monotonic() - waiting
                    record["attempts"] += 1
                    attempt_has_usage = False
                    emit(
                        "provider_request",
                        attempt=index + 1,
                        max_attempts=self.pacer.max_retries + 1,
                    )
                    try:
                        request_timeout = self.request_timeout_seconds
                        if self.remaining_seconds is not None:
                            request_timeout = min(request_timeout, self.remaining_seconds())
                        deadline = ActiveDeadline(request_timeout)
                        if self.trace:
                            from ...config.tracing import traced_generate

                            response = await within_deadline(traced_generate(delegate, str(prompt)), deadline)
                        else:
                            response = await within_deadline(delegate.generate(str(prompt)), deadline)
                        metadata = getattr(response, "usage_metadata", None)
                        if metadata is not None and hasattr(
                            metadata, "prompt_token_count"
                        ):
                            record.update(
                                input_tokens=metadata.prompt_token_count,
                                output_tokens=metadata.candidates_token_count,
                                status="completed",
                            )
                        else:
                            record.update(response_usage(response), status="completed")
                        attempt_has_usage = (
                            record["input_tokens"] is not None
                            and record["output_tokens"] is not None
                        )
                        text = extract_text(response)
                        raw_finish = (getattr(response, "response_metadata", None) or {}).get("finish_reason")
                        finish_reason = raw_finish if isinstance(raw_finish, str) and raw_finish in {
                            "STOP", "stop", "MAX_TOKENS", "length", "SAFETY", "RECITATION",
                            "PROHIBITED_CONTENT", "content_filter", "OTHER",
                        } else ("other" if raw_finish is not None else None)
                        trace_event("provider.response", span_id=call_span, status="ok", message="Provider returned a response",
                                    duration_ms=round((monotonic() - started) * 1000, 3),
                                    details={"attempt": index + 1, "httpStatus": 200, "finishReason": finish_reason,
                                             "promptCharacters": len(prompt), "responseCharacters": len(text),
                                             "inputReported": record["input_tokens"], "outputReported": record["output_tokens"]})
                        if text.strip().startswith("```json") and text.strip().endswith(
                            "```"
                        ):
                            text = text.strip()[7:-3].strip()
                        response_characters = len(text)
                        return response if return_response else text
                    except Exception as error:
                        record["http_status"] = http_status(error)
                        record["error_type"] = type(error).__name__
                        status = http_status(error)
                        trace_event("provider.error", span_id=call_span, status="error",
                                    error_code=f"http_{status}" if status is not None else type(error).__name__,
                                    message=f"Provider failed with {type(error).__name__}", duration_ms=round((monotonic() - started) * 1000, 3),
                                    details={"attempt": index + 1, "httpStatus": status, "errorType": type(error).__name__})
                        emit(
                            "provider_error",
                            error_type=type(error).__name__,
                            http_status=http_status(error),
                        )
                        if isinstance(error, TimeoutError) or index >= self.pacer.max_retries or not retryable(error):
                            self.stopped = True
                            raise
                        provider_delay = retry_after(error)
                        requested_wait = max(
                            provider_delay,
                            min(120.0, self.pacer.backoff * 2 ** min(index, 10)),
                            self.pacer.interval,
                            self.pacer.next_allowed - monotonic(),
                        )
                        remaining = (
                            self.remaining_seconds()
                            if self.remaining_seconds is not None
                            else None
                        )
                        if requested_wait > self.max_retry_wait_seconds:
                            self.stopped = True
                            emit(
                                "provider_retry_skipped",
                                reason="provider_retry_wait_limit",
                                requested_wait_seconds=requested_wait,
                                max_wait_seconds=self.max_retry_wait_seconds,
                                http_status=http_status(error),
                            )
                            raise
                        if remaining is not None and requested_wait >= remaining:
                            self.stopped = True
                            emit(
                                "provider_retry_skipped",
                                reason="retry_wait_exceeds_remaining_budget",
                                requested_wait_seconds=round(requested_wait, 1),
                                remaining_budget_seconds=round(max(0, remaining), 1),
                                http_status=http_status(error),
                            )
                            raise
                        if self.recovery_wait_seconds + requested_wait > self.recovery_budget_seconds:
                            self.stopped = True
                            emit("provider_retry_skipped", reason="provider_recovery_budget",
                                requested_wait_seconds=requested_wait,
                                recovery_wait_seconds=self.recovery_wait_seconds,
                                recovery_budget_seconds=self.recovery_budget_seconds,
                                http_status=http_status(error))
                            raise
                        delay = self.pacer.cooldown(error, index, retry_after_seconds=provider_delay)
                        self.recovery_wait_seconds += delay
                        last_http_status = http_status(error)
                        wait_reason = (
                            "provider_retry_after"
                            if provider_delay > 0 and provider_delay >= delay
                            else "retry_backoff"
                        )
                        emit(
                            "provider_retry",
                            retry=index + 1,
                            delay_seconds=delay,
                            provider_retry_after_seconds=provider_delay,
                            reason=wait_reason,
                            http_status=last_http_status,
                        )
                    finally:
                        if not attempt_has_usage:
                            record["unknown_usage_attempts"] += 1
                        self.pacer.completed_attempt()
        except asyncio.CancelledError:
            record["status"] = "cancelled"
            raise
        finally:
            record["seconds"] = monotonic() - started
            self.calls.append(record)
            self.measurements.append(
                ModelCallMeasurement(
                    **measurement.model_dump(),
                    call=call_number,
                    status=record["status"],
                    attempts=record["attempts"],
                    seconds=record["seconds"],
                    wait_seconds=record["wait_seconds"],
                    response_characters=response_characters,
                    input_tokens=record["input_tokens"],
                    output_tokens=record["output_tokens"],
                    unknown_usage_attempts=record["unknown_usage_attempts"],
                    http_status=record.get("http_status"),
                    error_type=record.get("error_type"),
                )
            )
            emit(
                "model_call_finished",
                stage=measurement.stage,
                status=record["status"],
                seconds=round(record["seconds"], 1),
                attempts=record["attempts"],
                input_tokens=record["input_tokens"],
                output_tokens=record["output_tokens"],
                finish_reason=finish_reason,
            )
            if self.on_usage is not None:
                await self.on_usage(self)
            from ..invocation_reporting import report_invocation_usage

            await report_invocation_usage(self)

    def usage_totals(self):
        def token_total(name):
            return (
                sum(record[name] for record in self.calls)
                if self.calls
                and all(
                    record[name] is not None and not record["unknown_usage_attempts"]
                    for record in self.calls
                )
                else None
            )

        return {
            "provider_attempts": sum(record["attempts"] for record in self.calls),
            "provider_retries": sum(
                max(0, record["attempts"] - 1) for record in self.calls
            ),
            "provider_wait_seconds": sum(
                record["wait_seconds"] for record in self.calls
            ),
            "input_tokens": token_total("input_tokens"),
            "output_tokens": token_total("output_tokens"),
            "reported_input_tokens": sum(
                record["input_tokens"] or 0 for record in self.calls
            ),
            "reported_output_tokens": sum(
                record["output_tokens"] or 0 for record in self.calls
            ),
            "unknown_usage_attempts": sum(
                record["unknown_usage_attempts"] for record in self.calls
            ),
        }

    def telemetry(self, tool_requests=()):
        return execution_telemetry(self.measurements, tool_requests)
