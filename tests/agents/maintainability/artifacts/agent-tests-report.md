# Informe de pruebas de Maintainability V2 — Veraud

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
- [Corridas registradas](#corridas-registradas)
- [Resultados agregados](#resultados-agregados)
- [Fuentes](#fuentes)

## Agentes bajo prueba

El manager reparte el trabajo entre tres coordinadores y cada coordinador entre sus dos investigadores; la evidencia citada sube por la jerarquía hasta consolidarse.

| nivel | agente (`agent_type`) | qué hace |
| --- | --- | --- |
| Manager | `maintainability_manager` | Planifica la auditoría (qué coordinadores e investigadores), delega, recoge los assessments y los sintetiza en el resultado final con hallazgos y evidencia. |
| Coordinador | `modularity` | Planifica las investigaciones de modularidad, delega en `architecture_boundary` y `responsibility` y consolida sus hallazgos. |
| Coordinador | `reusability` | Igual para reusabilidad, con `abstraction` y `reuse_parametrization_doc_driven`. |
| Coordinador | `testability` | Igual para testabilidad, con `test_isolation` y `test_controllability`. |

#### Investigadores

Exploran el repositorio con herramientas de solo lectura y devuelven hallazgos con evidencia vinculada al snapshot.

| investigador (`agent_type`) | dimensión que evalúa |
| --- | --- |
| `architecture_boundary` | Límites arquitectónicos: dependencias entre capas o componentes y cumplimiento de sus contratos. |
| `responsibility` | Responsabilidades y cohesión: si un módulo asume más de lo que le corresponde. |
| `abstraction` | Abstracciones: duplicación o helpers que deberían compartir una abstracción común. |
| `reuse_parametrization_doc_driven` | Reutilización y parametrización, guiadas por la documentación de arquitectura. |
| `test_isolation` | Aislamiento de tests: estado compartido, orden, dependencias globales. |
| `test_controllability` | Controlabilidad de tests: reloj, azar, red, sistema de archivos y otras dependencias no controladas. |

## Configuración del modelo y de la prueba

Configuración en paridad con los runners históricos de `test-agents`, tal como la fija `scripts/run-langsmith-metrics.py` al lanzar (`run-langsmith.cmd`):

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | google/gemini-3.1-flash-lite | `model` en cada `langsmith-runs/<run_id>.json` |
| Perfil de modelo | `dummy` de `config/agents.yaml` de esta suite (google/gemini-3.1-flash-lite, temperatura 1.0, max_tokens 32000, timeout 300 s) vía `resolve_default_model_settings` + `build_chat_model` | `tests/agents/maintainability/config/agents.yaml` · `scripts/run-langsmith-metrics.py` |
| Proyecto LangSmith | `maintainability-agent-tests` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`) | `scripts/run-langsmith-metrics.py` |
| Fixture y contexto | `parceldesk` compartido con su `architecture_context.json` empaquetado rebindeado al snapshot temporal | `tests/agents/fixtures/parceldesk/` · `tests/agents/fixtures/parceldesk-architecture-context.json` · `support/helpers.py` |
| Presupuestos | budgets_enabled=false (política de `agent-server/launch.json` vía `load_runner_config`) | `agent-server/launch.json` · `runner_config`/`budgets` en cada JSON |
| Salida por llamada | 32000 tokens efectivos (`max_output_tokens_per_call`, forzado en manager y en el envelope coordinador→investigador) | `runner_config` en cada JSON |
| Topes configurados | max_output_tokens_per_call=32000, max_total_tokens_config=100000, timeout_seconds_config=300, max_output_tokens_config=32000 | `runner_config` en cada JSON |
| Objetivo | `Inspeccionar la mantenibilidad de parceldesk.` (targets: `src` · sin modificar archivos) | `MaintainabilityRequest` en `scripts/run-langsmith-metrics.py` |

## Corridas registradas

Cada intento queda registrado sin sobrescribir anteriores; solo se muestran las pruebas `ok`.

| run_id | findings | latencia (s) | tokens | coste ($) | trace |
| --- | --- | --- | --- | --- | --- |
| 20261217T110129-63ba0c | 35 | 393.99 | 628008 | 0.18926 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a283aa-1434-70b3-9b68-8254fd4961f3) |
| 20261217T112846-b95c82 | 33 | 389.027 | 630417 | 0.183457 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a283c3-1166-7393-ac11-0adb3408f669) |
| 20261217T115012-8db4ad | 33 | 384.06 | 617081 | 0.177464 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a283d6-c219-7a02-a6be-9a8f4c10807b) |
| 20261217T115717-45add5 | 25 | 324.403 | 513621 | 0.14691 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a283dd-2b49-7f00-9533-9aec29e53a02) |
| 20261217T120321-a401e6 | 32 | 323.003 | 557043 | 0.162304 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a283e2-b893-7eb3-a1e1-ef8163dc6f78) |
| 20261217T121009-5c6789 | 33 | 370.887 | 588873 | 0.165615 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a283e8-f1c1-7b53-81bd-dc0b50f88b9a) |

## Resultados agregados

Agregado de las corridas `ok` con modelo real.

| métrica | valor |
| --- | --- |
| Corridas ok con modelo real | 6 de 6 intentos |
| Latencia de las ok (s) | p50 384.06 · p95 393.99 · máx 393.99 |
| Tokens totales de las ok | 3535043 |
| Coste total de las ok ($) | 1.025010 |
| Findings por prueba ok | 25–35 |
| Dispersión de findings (consistencia) | min 25 · máx 35 · media 31.83 · desvío 3.49 |
| Dispersión de evidencia (consistencia) | min 526 · máx 596 · media 569.83 · desvío 23.89 |

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 6 intentos registrados (ok: 6); 0 no-ok quedan fuera de este informe pero permanecen en el ledger y su JSON.
- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del manager, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.
- Trazas en la nube: proyecto `maintainability-agent-tests` de LangSmith (enlace `trace` por fila).
- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs). Presentación opcional: [scripts/build-presentation.mjs](../scripts/build-presentation.mjs) (PDF con capturas de `captures/`).
