# Informe de pruebas de Testability Probe — Veraud

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
- [Corridas registradas](#corridas-registradas)
- [Resultados agregados](#resultados-agregados)
- [Fuentes](#fuentes)

## Agentes bajo prueba

| agente (`agent_type`) | clase | qué hace |
| --- | --- | --- |
| `testability_probe` | `TestabilityProbeAgent` | Genera probes de testabilidad para los hallazgos de un audit de mantenibilidad y, si se permite ejecución local, los valida RED/GREEN. El LLM planifica, investiga, escribe, evalúa y repara cada probe. |

## Configuración del modelo y de la prueba

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | google/gemini-3.1-flash-lite | `model` en cada `artifacts/langsmith-runs/<run_id>.json` |
| Perfil de modelo | `dummy` de `config/agents.yaml` de esta suite (google/gemini-3.1-flash-lite, temperatura 1.0, max_tokens 4000, timeout 30 s) | `tests/agents/testability-probe/config/agents.yaml` |
| Proyecto LangSmith | `analyzer-agent` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`) | `scripts/run-langsmith-metrics.py` |
| Entrada | `probe-input.json` + `architecture-context.json` del fixture compartido | `tests/agents/fixtures/polleria-best-audit/` |
| Repositorio auditado | checkout empaquetado del commit `b516646` | `tests/agents/fixtures/polleria/polleria-b516646.zip` |
| Presupuestos | política de `agent-server/launch.json` | `agent-server/launch.json` |
| Validación local | deshabilitada (`environment_blocked`): la suite se empaqueta sin ejecutar los probes generados | `validation_status` en cada registro |

## Corridas registradas

Cada intento queda registrado sin sobrescribir anteriores; solo se muestran las pruebas `ok`.

| run_id | hallazgos | verificaciones | validación | latencia (s) | tokens | coste ($) | trace |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 20261217T215516-edd3d3 | 32 | 34 | environment_blocked | 887.188 | 764473 | 0.211274 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28600-a1e2-7063-876a-5161b9d50b66?trace_id=01a28600-a1e2-7063-876a-5161b9d50b66&start_time=2026-12-17T21:55:18.114118) |
| 20261217T221707-4bf72c | 32 | 35 | environment_blocked | 889.841 | 784435 | 0.214643 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28614-a39c-7603-9cf4-314cca1fca31?trace_id=01a28614-a39c-7603-9cf4-314cca1fca31&start_time=2026-12-17T22:17:09.276041) |
| 20261217T225017-ccb86f | 32 | 35 | environment_blocked | 904.671 | 720859 | 0.191636 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28633-00cc-7e30-a7eb-118338e74c41?trace_id=01a28633-00cc-7e30-a7eb-118338e74c41&start_time=2026-12-17T22:50:19.212585) |
| 20261217T231138-2e1b28 | 32 | 35 | environment_blocked | 906.289 | 789755 | 0.215778 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28646-8e95-78f0-a456-12b78ef9ee07?trace_id=01a28646-8e95-78f0-a456-12b78ef9ee07&start_time=2026-12-17T23:11:40.693271) |
| 20261217T232937-c494b3 | 32 | 35 | environment_blocked | 886.422 | 785189 | 0.213273 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28657-045a-7890-a1be-48e75f6e24cf?trace_id=01a28657-045a-7890-a1be-48e75f6e24cf&start_time=2026-12-17T23:29:39.418688) |
| 20261217T234601-5d59a5 | 32 | 35 | environment_blocked | 909.001 | 788581 | 0.215916 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28666-0751-71c0-9f0a-43cf8aabc563?trace_id=01a28666-0751-71c0-9f0a-43cf8aabc563&start_time=2026-12-17T23:46:03.217050) |

## Resultados agregados

Agregado de las corridas `ok` con modelo real.

| métrica | valor |
| --- | --- |
| Corridas ok con modelo real | 6 de 6 intentos |
| Latencia de las ok (s) | p50 904.671 · p95 909.001 · máx 909.001 |
| Tokens totales de las ok | 4633292 |
| Coste total de las ok ($) | 1.262520 |
| Verificaciones por prueba ok | 34–35 |
| Dispersión de verificaciones (consistencia) | min 34 · máx 35 · media 34.83 · desvío 0.41 |

Outcomes por corrida (`outcomes` del resumen de cada registro):

| run_id | execution_error | invalid_test | not_verifiable |
| --- | --- | --- | --- |
| 20261217T215516-edd3d3 | 32 | 2 | 0 |
| 20261217T221707-4bf72c | 30 | 2 | 3 |
| 20261217T225017-ccb86f | 18 | 1 | 16 |
| 20261217T231138-2e1b28 | 30 | 2 | 3 |
| 20261217T232937-c494b3 | 30 | 2 | 3 |
| 20261217T234601-5d59a5 | 28 | 4 | 3 |

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 6 intentos registrados (ok: 6); 0 no-ok quedan fuera de este informe pero permanecen en el ledger y su JSON.
- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del resultado, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.
- Trazas en la nube: proyecto `analyzer-agent` de LangSmith (enlace `trace` por fila).
- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs). Presentación opcional: [scripts/build-presentation.mjs](../scripts/build-presentation.mjs) (PDF con capturas de `captures/`).
