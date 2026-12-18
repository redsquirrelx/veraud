"""Métricas de una ejecución local sin envío al backend."""

import json
from contextlib import contextmanager
from pathlib import Path
from time import perf_counter
from uuid import uuid4

from ..contracts.public_errors import public_identifier
from ..infrastructure.execution_event_buffer import ExecutionEventBuffer
from ..infrastructure.execution_events import execution_event_scope


def _token_totals(events):
    calls = {}
    for event in events:
        if event["kind"] == "model.finished":
            # LangChain y ReportingModel pueden observar la misma respuesta.
            call_id = event["sourceId"] or event["actionId"]
            calls.setdefault(call_id, {}).update(event["metadata"])

    # Si el adaptador devolvió solo texto, los conteos nativos siguen teniendo prioridad.
    totals = {"estimated_tokens": sum(
        call.get("estimated_tokens", 0) for call in calls.values()
        if "input_tokens" not in call or "output_tokens" not in call
    )}
    for key in ("input_tokens", "output_tokens"):
        reported = [call[key] for call in calls.values() if key in call]
        totals[key] = sum(reported) if reported else None
    return totals


@contextmanager
def local_execution_metrics(path: Path):
    """Mide desde la lectura de la entrada hasta la escritura del resultado."""
    execution_id = str(uuid4())
    buffer = ExecutionEventBuffer()
    error = None
    started = perf_counter()
    try:
        with execution_event_scope(execution_id, buffer=buffer):
            yield
    except BaseException as exc:
        error = exc
        raise
    finally:
        duration = perf_counter() - started
        events = [event for _, _, event in buffer.pending(limit=buffer.max_pending)]
        status = next((event["status"] for event in reversed(events)
                       if event["kind"] == "execution.finished"), "failed")
        metrics = {
            "execution_id": execution_id,
            "status": status,
            "error_type": public_identifier(type(error).__name__) if error is not None else None,
            "duration_seconds": duration,
            "tokens": _token_totals(events),
            # Cada acción conserva su propia duración en metadata.seconds. Pueden solaparse.
            "events": events,
        }
        try:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(metrics, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        except OSError as export_error:
            if error is None:
                raise
            error.add_note(f"No se pudieron guardar las métricas locales ({type(export_error).__name__}).")
