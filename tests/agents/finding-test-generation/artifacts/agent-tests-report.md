# Informe de pruebas de Finding Test Generation — Veraud

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
- [Corridas registradas](#corridas-registradas)
- [Resultados agregados](#resultados-agregados)
- [Fuentes](#fuentes)

## Agentes bajo prueba

| agente (`agent_type`) | clase | qué hace |
| --- | --- | --- |
| `finding_test_generation` | `FindingTestGenerationAgent` | Convierte un audit export de mantenibilidad en una suite portable de tests de verificación (`.tallercito`). El LLM selecciona la regla y sus parámetros; las plantillas deterministas escriben los tests. Nunca modifica el checkout auditado. |

## Configuración del modelo y de la prueba

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | google/gemini-3.1-flash-lite | `model` en cada `artifacts/langsmith-runs/<run_id>.json` |
| Perfil de modelo | `dummy` de `config/agents.yaml` de esta suite (google/gemini-3.1-flash-lite, temperatura 1.0, max_tokens 4000, timeout 30 s) | `tests/agents/finding-test-generation/config/agents.yaml` |
| Proyecto LangSmith | `analyzer-agent` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`) | `scripts/run-langsmith-metrics.py` |
| Entrada | `audit-export.json` (32 hallazgos) del fixture compartido | `tests/agents/fixtures/polleria-best-audit/` |
| Repositorio auditado | checkout empaquetado del commit `b516646` | `tests/agents/fixtures/polleria/polleria-b516646.zip` |
| Presupuestos | política de `agent-server/launch.json` | `agent-server/launch.json` |
| Validación local | deshabilitada (`environment_blocked`): la suite se empaqueta sin ejecutar los tests generados | `validation_status` en cada registro |

## Corridas registradas

Cada intento queda registrado sin sobrescribir anteriores; solo se muestran las pruebas `ok`.

| run_id | specs | validación | latencia (s) | tokens | coste ($) | trace |
| --- | --- | --- | --- | --- | --- | --- |
| finding-test-generation-20261214T192325-4307614a | 32 | environment_blocked | 190.938 | 475217 | 0.14018 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a275ff-98de-76c3-9a19-ff71c3bb3c7d) |
| finding-test-generation-20261216T005110-b5dac2c7 | 32 | environment_blocked | 215.235 | 474902 | 0.132351 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a27c51-a5e5-7f63-add8-2702b21e3277) |
| finding-test-generation-20261216T010353-e80da8e3 | 32 | environment_blocked | 275.188 | 474816 | 0.13682 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a27c5c-5f11-77d3-8fa7-1699a8b7994c) |
| finding-test-generation-20261216T011254-f6e444d4 | 32 | environment_blocked | 175.441 | 475676 | 0.140869 | [trace](https://smith.langchain.com/o/e98146a1-efe0-4042-a58e-e09b17752c96/a/analyzer-agent/projects/p/01a2dd47-3519-4401-8a31-44b33874562a?peek=01a27c66-24db-7042-8901-538cf6bf95de) |

## Resultados agregados

Agregado de las corridas `ok` con modelo real.

| métrica | valor |
| --- | --- |
| Corridas ok con modelo real | 4 de 37 intentos |
| Latencia de las ok (s) | p50 215.235 · p95 275.188 · máx 275.188 |
| Tokens totales de las ok | 1900611 |
| Coste total de las ok ($) | 0.550220 |
| Specs por prueba ok | 32–32 |
| Dispersión de specs (consistencia) | min 32 · máx 32 · media 32.00 · desvío 0.00 |

Estado de las verificaciones empaquetadas por corrida (`verification_results` de cada registro):

| run_id | EXECUTION_ERROR |
| --- | --- |
| finding-test-generation-20261214T192325-4307614a | 32 |
| finding-test-generation-20261216T005110-b5dac2c7 | 32 |
| finding-test-generation-20261216T010353-e80da8e3 | 32 |
| finding-test-generation-20261216T011254-f6e444d4 | 32 |

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 37 intentos registrados (comparable_excluded: 1 · failed_other: 32 · ok: 4); 33 no-ok quedan fuera de este informe pero permanecen en el ledger y su JSON.
- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del resultado, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.
- Trazas en la nube: proyecto `analyzer-agent` de LangSmith (enlace `trace` por fila).
- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs). Presentación opcional: [scripts/build-presentation.mjs](../scripts/build-presentation.mjs) (PDF con capturas de `captures/`).
