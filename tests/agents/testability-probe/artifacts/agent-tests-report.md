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
| testability-probe-20261214T184543-8f796f51 | 32 | 32 | environment_blocked | 1023.173 | 662585 | 0.183945 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a275d0-6165-7660-bd13-f2338cdd7a94) |
| testability-probe-20261214T194519-06d6db49 | 32 | 35 | environment_blocked | 1033.482 | 767899 | 0.21502 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a27606-ca13-7ac2-85ea-b9c394f7778d) |
| testability-probe-20261214T200154-64dd3cca | 32 | 33 | environment_blocked | 992.171 | 741079 | 0.205753 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a27616-98a2-7881-81f7-9730e2238734) |
| testability-probe-20261214T201612-70d75466 | 32 | 35 | environment_blocked | 855.282 | 505412 | 0.139843 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a27625-c61d-7e33-8b23-96ec63b33761) |
| 20261217T134121-2b69c7 | 32 | 35 | environment_blocked | 742.029 | 393751 | 0.112753 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a2843c-702c-7610-94d4-e80aa254cbf0?trace_id=01a2843c-702c-7610-94d4-e80aa254cbf0&start_time=2026-12-17T13:41:23.116946) |
| 20261217T140748-5f4615 | 32 | 1 | environment_blocked | 201.29 | 8345 | 0.002464 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28454-a477-7d41-b52c-50a93f674dac?trace_id=01a28454-a477-7d41-b52c-50a93f674dac&start_time=2026-12-17T14:07:49.367718) |
| 20261217T141149-e52c02 | 32 | 1 | environment_blocked | 187.655 | 7982 | 0.002499 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a28458-5413-7f63-b9df-49503aa38211?trace_id=01a28458-5413-7f63-b9df-49503aa38211&start_time=2026-12-17T14:11:50.931068) |
| 20261217T141543-bed23f | 32 | 0 | not_applicable | 175.767 | 0 | 0 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a2845b-e6cf-7351-81f6-682fb707912b?trace_id=01a2845b-e6cf-7351-81f6-682fb707912b&start_time=2026-12-17T14:15:45.103049) |
| 20261217T141919-1feb5b | 32 | 0 | not_applicable | 176.68 | 0 | 0 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/projects/p/01a2dd47-3519-4401-8a31-44b33874562a/r/01a2845f-324b-7911-8274-1bf5d72a204d?trace_id=01a2845f-324b-7911-8274-1bf5d72a204d&start_time=2026-12-17T14:19:21.035144) |

## Resultados agregados

Agregado de las corridas `ok` con modelo real.

| métrica | valor |
| --- | --- |
| Corridas ok con modelo real | 9 de 9 intentos |
| Latencia de las ok (s) | p50 742.029 · p95 1033.482 · máx 1033.482 |
| Tokens totales de las ok | 3087053 |
| Coste total de las ok ($) | 0.862277 |
| Verificaciones por prueba ok | 0–35 |
| Dispersión de verificaciones (consistencia) | min 0 · máx 35 · media 19.11 · desvío 17.69 |

Outcomes por corrida (`outcomes` del resumen de cada registro):

| run_id | execution_error | invalid_test | not_verifiable |
| --- | --- | --- | --- |
| testability-probe-20261214T184543-8f796f51 | 23 | 2 | 7 |
| testability-probe-20261214T194519-06d6db49 | 32 | 0 | 3 |
| testability-probe-20261214T200154-64dd3cca | 30 | 1 | 2 |
| testability-probe-20261214T201612-70d75466 | 8 | 0 | 27 |
| 20261217T134121-2b69c7 | 7 | 0 | 28 |
| 20261217T140748-5f4615 | 0 | 0 | 1 |
| 20261217T141149-e52c02 | 0 | 0 | 1 |
| 20261217T141543-bed23f | 0 | 0 | 0 |
| 20261217T141919-1feb5b | 0 | 0 | 0 |

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 9 intentos registrados (ok: 9); 0 no-ok quedan fuera de este informe pero permanecen en el ledger y su JSON.
- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del resultado, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.
- Trazas en la nube: proyecto `analyzer-agent` de LangSmith (enlace `trace` por fila).
- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs). Presentación opcional: [scripts/build-presentation.mjs](../scripts/build-presentation.mjs) (PDF con capturas de `captures/`).
