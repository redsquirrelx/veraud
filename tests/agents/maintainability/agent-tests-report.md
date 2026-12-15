# Informe de tests de agentes — Veraud

Generado: 2026-12-14T22:25:51.117Z

Suite de nivel agente: el sistema bajo prueba es el agente `maintainability_manager` y su jerarquía V2. El informe cubre las **pruebas con LLM simulado** (sin red), las **pruebas de la jerarquía con modelo real** y las de los **generadores de verificación**; estas dos últimas se trazan en LangSmith y son acumulativas.

Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.

## Ficha del informe técnico

| campo | valor |
| --- | --- |
| Autores | (pendiente: completar nombres) |
| Correos | (pendiente: completar correos) |
| Repositorio | https://github.com/redsquirrelx/veraud |
| Despliegue | No aplica: suite de pruebas local, sin servicio desplegado |
| Artículos de referencia | (pendiente: enlace a Google Drive) |
| Pruebas | Este informe + [agents.json](./agents.json) + [agents.junit.xml](./agents.junit.xml) + [langsmith-runs.jsonl](./langsmith-runs.jsonl) |

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
  - [Jerarquía Maintainability V2](#jerarquia-maintainability-v2)
  - [Generadores de verificación](#generadores-de-verificacion)
- [Resumen](#resumen)
- [Pruebas del agente con modelo real (métricas)](#pruebas-del-agente-con-modelo-real-metricas)
  - [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
  - [Resultados agregados](#resultados-agregados)
  - [Tabla final de las pruebas con modelo real (ok)](#tabla-final-de-las-pruebas-con-modelo-real-ok)
  - [Intentos no ok de las pruebas con modelo real (9)](#intentos-no-ok-de-las-pruebas-con-modelo-real-9)
  - [Capturas por prueba](#capturas-por-prueba)
  - [Fuentes de las pruebas con modelo real](#fuentes-de-las-pruebas-con-modelo-real)
- [Generadores de verificación (métricas)](#generadores-de-verificacion-metricas)
  - [Configuración de los generadores](#configuracion-de-los-generadores)
  - [Fuentes de los generadores](#fuentes-de-los-generadores)
  - [Tabla final de los generadores (ok)](#tabla-final-de-los-generadores-ok)
  - [Intentos no ok de los generadores (7)](#intentos-no-ok-de-los-generadores-7)
- [Cómo se ejecutan las pruebas con LLM simulado](#como-se-ejecutan-las-pruebas-con-llm-simulado)
- [Pruebas con LLM simulado](#pruebas-con-llm-simulado)
  - [Captura de la corrida](#captura-de-la-corrida)
  - [Detalle de la suite](#detalle-de-la-suite)
  - [Fuentes de las pruebas con LLM simulado](#fuentes-de-las-pruebas-con-llm-simulado)
- [Inventario de tests](#inventario-de-tests)
  - [abstraction (1 archivos · 4 tests)](#abstraction-1-archivos-4-tests)
  - [architecture-boundary (1 archivos · 3 tests)](#architecture-boundary-1-archivos-3-tests)
  - [manager (1 archivos · 9 tests)](#manager-1-archivos-9-tests)
  - [modularity-coordinator (1 archivos · 5 tests)](#modularity-coordinator-1-archivos-5-tests)
  - [responsibility (1 archivos · 4 tests)](#responsibility-1-archivos-4-tests)
  - [reusability-coordinator (1 archivos · 4 tests)](#reusability-coordinator-1-archivos-4-tests)
  - [reuse-parametrization (1 archivos · 4 tests)](#reuse-parametrization-1-archivos-4-tests)
  - [shared-contracts (1 archivos · 1 tests)](#shared-contracts-1-archivos-1-tests)
  - [test-controllability (1 archivos · 4 tests)](#test-controllability-1-archivos-4-tests)
  - [test-isolation (1 archivos · 4 tests)](#test-isolation-1-archivos-4-tests)
  - [testability-coordinator (1 archivos · 5 tests)](#testability-coordinator-1-archivos-5-tests)
- [Notas](#notas)

## Agentes bajo prueba

El informe distingue dos familias de agentes: la jerarquía Maintainability V2 (probada completa con LLM simulado y, con modelo real, a través del manager) y los dos generadores de verificación.

| término | qué significa |
| --- | --- |
| **LLM simulado** | La jerarquía real se ejecuta con respuestas guionizadas, sin red ni proveedor: mismas entradas → mismo resultado (suite determinista de pytest). |
| **Modelo real** | Corridas de la jerarquía contra Gemini, trazadas en LangSmith y acumuladas: cada intento queda en el ledger, la tabla final solo muestra las `ok`. |
| **Generadores de verificación** | Los agentes de la *verification suite* (`finding_test_generation` y `testability_probe`): reciben un audit export de mantenibilidad y producen tests o probes de verificación. |

### Jerarquía Maintainability V2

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

### Generadores de verificación

Convierten un audit export de mantenibilidad en artefactos ejecutables: el LLM selecciona la regla y sus parámetros, pero los tests los escribe la plantilla determinista.

| agente (`agent_type`) | clase | qué hace |
| --- | --- | --- |
| `finding_test_generation` | `FindingTestGenerationAgent` | Genera tests de verificación (suite portable `.tallercito`) a partir de los hallazgos del audit export. |
| `testability_probe` | `TestabilityProbeAgent` | Genera probes de testabilidad para esos mismos hallazgos y, si se permite ejecución local, los valida RED/GREEN. |

En las pruebas con LLM simulado el modelo está guionizado; las pruebas con modelo real usan el proveedor configurado (Gemini) y se trazan en LangSmith.

El agente de contexto de arquitectura (`architecture_context`) no forma parte de este informe: se prueba en `tests/agents/architecture-context/`, con su propio [informe](../architecture-context/agent-tests-report.md) y [PDF](../architecture-context/agent-tests-report.pdf).

## Resumen

Cubre las tres familias de pruebas del informe: LLM simulado, jerarquía con modelo real y generadores de verificación. El detalle de cada una está en su sección.

| bloque | resultado | duración | evidencia |
| --- | --- | --- | --- |
| Pruebas con LLM simulado | 47 tests · 47 passed · 0 failed · 0 skipped | 27.2 s | [agents.log](./agents.log) · [agents.json](./agents.json) · [agents.junit.xml](./agents.junit.xml) |
| Pruebas con modelo real (LangSmith) | 7 ok de 16 intentos (partial_other: 1 · rate_limit: 8) | p50 de las ok: 454.029 s | [langsmith-runs.jsonl](./langsmith-runs.jsonl) · [langsmith-runs/](./langsmith-runs) |
| Generadores de verificación (tests + probe) | 6 ok de 13 intentos (finding_test_generation: 2/9 · testability_probe: 4/4) | ver detalle por agente | [verification-suite-runs.jsonl](./verification-suite-runs.jsonl) · [capturas](./verification-suite-runs/captures) |

## Pruebas del agente con modelo real (métricas)

Cada intento con modelo real queda registrado sin sobrescribir anteriores; la tabla final solo incluye pruebas `ok` (las fallidas o parciales quedan en el ledger y en su JSON, fuera de la tabla).

### Configuración del modelo y de la prueba

Configuración en paridad con los runners históricos de `test-agents`, tal como la fija `scripts/run-langsmith-metrics.py` al lanzar (`run-langsmith.cmd`):

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | google/gemini-3.1-flash-lite | `model` en cada `langsmith-runs/<run_id>.json` |
| Perfil de modelo | `dummy` vía `resolve_default_model_settings` + `build_chat_model` (SDK de chat, no `build_model`) | `scripts/run-langsmith-metrics.py` · `agent-server/config/dev-agents.yaml` |
| Proyecto LangSmith | `maintainability-agent-tests` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`) | `scripts/run-langsmith-metrics.py` |
| Fixture y contexto | `parceldesk` con su `architecture_context.json` empaquetado rebindeado al snapshot temporal | `fixtures/parceldesk/` · `fixtures/parceldesk-architecture-context.json` · `support/helpers.py` |
| Presupuestos | budgets_enabled=false (política de `agent-server/launch.json` vía `load_runner_config`) | `agent-server/launch.json` · `runner_config`/`budgets` en cada JSON |
| Salida por llamada | 32000 tokens efectivos (`max_output_tokens_per_call`, forzado en manager y en el envelope coordinador→investigador) | `runner_config` en cada JSON |
| Topes configurados | max_output_tokens_per_call=32000, max_total_tokens_config=100000, timeout_seconds_config=300, max_output_tokens_config=32000 | `runner_config` en cada JSON |
| Objetivo | `Inspeccionar la mantenibilidad de parceldesk.` (targets: `src` · sin modificar archivos) | `MaintainabilityRequest` en `scripts/run-langsmith-metrics.py` |

### Resultados agregados

Totales de las pruebas `ok` a partir de sus registros; los no-ok se cuentan por clase.

| métrica | valor |
| --- | --- |
| Intentos acumulados | 16 |
| Por clase | ok: 7 · partial_other: 1 · rate_limit: 8 |
| Latencia de las ok (s) | p50 454.029 · p95 474.194 · máx 474.194 |
| Tokens totales de las ok | 5834736 |
| Coste total de las ok ($) | 1.844291 |
| Findings por prueba ok | 29–36 |

### Tabla final de las pruebas con modelo real (ok)

| run_id | latencia (s) | tokens | coste ($) | findings | trace | capturas |
| --- | --- | --- | --- | --- | --- | --- |
| 20261214T020921-52bf64 | 438.515s | 765606 | 0.244935 | 29 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2724f-d583-7ca0-b523-10be5ac2515f) | [captura](./langsmith-runs/20261214T020921-52bf64-traces.png) · [captura](./langsmith-runs/20261214T020921-52bf64-run.png) · [captura](./langsmith-runs/20261214T020921-52bf64-investigator.png) |
| 20261214T022209-4afb2b | 474.194s | 849594 | 0.26956 | 32 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2725b-8f5d-74f0-b4b8-b325561d0871) | [captura](./langsmith-runs/20261214T022209-4afb2b-traces.png) |
| 20261214T023042-dd6f1a | 457.093s | 861402 | 0.277241 | 32 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27263-5d4b-74f2-b389-a144edd76c1e) | [captura](./langsmith-runs/20261214T023042-dd6f1a-traces.png) |
| 20261214T023855-3cc61c | 435.64s | 847266 | 0.262689 | 31 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2726a-e46a-7103-a2f3-346da0292ba5) | [captura](./langsmith-runs/20261214T023855-3cc61c-traces.png) |
| 20261214T030134-677ba1 | 404.923s | 789895 | 0.244657 | 34 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2727f-a2e4-7631-b4e6-f733b646b5bd) | [captura](./langsmith-runs/20261214T030134-677ba1-traces.png) · [captura](./langsmith-runs/20261214T030134-677ba1-run.png) · [captura](./langsmith-runs/20261214T030134-677ba1-investigator.png) |
| 20261214T031239-1e219e | 454.029s | 872728 | 0.274422 | 36 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27289-c6c7-76e0-9ecc-2de1c3f355a2) | [captura](./langsmith-runs/20261214T031239-1e219e-traces.png) |
| 20261214T032908-d16e37 | 462.589s | 848245 | 0.270787 | 32 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27298-da10-7572-8d37-27c5a480b365) | [captura](./langsmith-runs/20261214T032908-d16e37-traces.png) |

### Intentos no ok de las pruebas con modelo real (9)

Guardados en el ledger y en su JSON, fuera de la tabla final. El detalle agrupa los motivos de terminación de los participantes que no completaron.

| run_id | clase | detalle | latencia (s) | tokens | coste ($) | registro |
| --- | --- | --- | --- | --- | --- | --- |
| 20261214T024829-e99fc0 | rate_limit | responsibility, test_controllability, test_isolation: provider_daily_quota_exhausted | 334.979 | 608109 | 0.189473 | [json](./langsmith-runs/20261214T024829-e99fc0.json) |
| 20261214T025437-e5ebe8 | rate_limit | abstraction: model_or_schema_error · reuse_parametrization_doc_driven, architecture_boundary, responsibility, test_controllability, test_isolation: provider_daily_quota_exhausted | 127.061 | 100493 | 0.034434 | [json](./langsmith-runs/20261214T025437-e5ebe8.json) |
| 20261214T025811-656093 | rate_limit | abstraction, reuse_parametrization_doc_driven: provider_daily_quota_exhausted | 10.28 | 2711 | 0.001566 | [json](./langsmith-runs/20261214T025811-656093.json) |
| 20261214T025853-cc1592 | rate_limit | audit_failed | 2.277 | 0 | 0 | [json](./langsmith-runs/20261214T025853-cc1592.json) |
| 20261214T025919-1bff1d | rate_limit | audit_failed | 2.211 | 0 | 0 | [json](./langsmith-runs/20261214T025919-1bff1d.json) |
| 20261214T025946-25bdca | rate_limit | audit_failed | 2.296 | 0 | 0 | [json](./langsmith-runs/20261214T025946-25bdca.json) |
| 20261214T032058-62e4de | partial_other | abstraction: model_or_schema_error | 455.408 | 830667 | 0.256899 | [json](./langsmith-runs/20261214T032058-62e4de.json) |
| 20261214T033741-919201 | rate_limit | reuse_parametrization_doc_driven, responsibility, test_controllability, test_isolation: provider_daily_quota_exhausted | 400.902 | 663166 | 0.206771 | [json](./langsmith-runs/20261214T033741-919201.json) |
| 20261214T034454-54976c | rate_limit | audit_failed | 2.174 | 0 | 0 | [json](./langsmith-runs/20261214T034454-54976c.json) |

### Capturas por prueba

Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron. Las pruebas no-`ok` no tienen capturas registradas (quedan en el ledger y su JSON).

#### `20261214T020921-52bf64` (ok)

latencia 438.515 s · tokens 765606 · coste $0.244935 · findings 29 · evidencia 470 · [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2724f-d583-7ca0-b523-10be5ac2515f)

**lista de traces (Latency/Tokens/Cost)** — [20261214T020921-52bf64-traces.png](./langsmith-runs/20261214T020921-52bf64-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T020921-52bf64](./langsmith-runs/20261214T020921-52bf64-traces.png)

**árbol del trace** — [20261214T020921-52bf64-run.png](./langsmith-runs/20261214T020921-52bf64-run.png)

![árbol del trace — 20261214T020921-52bf64](./langsmith-runs/20261214T020921-52bf64-run.png)

**detalle del nodo LLM (desglose de coste)** — [20261214T020921-52bf64-investigator.png](./langsmith-runs/20261214T020921-52bf64-investigator.png)

![detalle del nodo LLM (desglose de coste) — 20261214T020921-52bf64](./langsmith-runs/20261214T020921-52bf64-investigator.png)

#### `20261214T022209-4afb2b` (ok)

latencia 474.194 s · tokens 849594 · coste $0.26956 · findings 32 · evidencia 566 · [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2725b-8f5d-74f0-b4b8-b325561d0871)

**lista de traces (Latency/Tokens/Cost)** — [20261214T022209-4afb2b-traces.png](./langsmith-runs/20261214T022209-4afb2b-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T022209-4afb2b](./langsmith-runs/20261214T022209-4afb2b-traces.png)

#### `20261214T023042-dd6f1a` (ok)

latencia 457.093 s · tokens 861402 · coste $0.277241 · findings 32 · evidencia 566 · [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27263-5d4b-74f2-b389-a144edd76c1e)

**lista de traces (Latency/Tokens/Cost)** — [20261214T023042-dd6f1a-traces.png](./langsmith-runs/20261214T023042-dd6f1a-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T023042-dd6f1a](./langsmith-runs/20261214T023042-dd6f1a-traces.png)

#### `20261214T023855-3cc61c` (ok)

latencia 435.64 s · tokens 847266 · coste $0.262689 · findings 31 · evidencia 564 · [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2726a-e46a-7103-a2f3-346da0292ba5)

**lista de traces (Latency/Tokens/Cost)** — [20261214T023855-3cc61c-traces.png](./langsmith-runs/20261214T023855-3cc61c-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T023855-3cc61c](./langsmith-runs/20261214T023855-3cc61c-traces.png)

#### `20261214T030134-677ba1` (ok)

latencia 404.923 s · tokens 789895 · coste $0.244657 · findings 34 · evidencia 538 · [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2727f-a2e4-7631-b4e6-f733b646b5bd)

**lista de traces (Latency/Tokens/Cost)** — [20261214T030134-677ba1-traces.png](./langsmith-runs/20261214T030134-677ba1-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T030134-677ba1](./langsmith-runs/20261214T030134-677ba1-traces.png)

**árbol del trace** — [20261214T030134-677ba1-run.png](./langsmith-runs/20261214T030134-677ba1-run.png)

![árbol del trace — 20261214T030134-677ba1](./langsmith-runs/20261214T030134-677ba1-run.png)

**detalle del nodo LLM (desglose de coste)** — [20261214T030134-677ba1-investigator.png](./langsmith-runs/20261214T030134-677ba1-investigator.png)

![detalle del nodo LLM (desglose de coste) — 20261214T030134-677ba1](./langsmith-runs/20261214T030134-677ba1-investigator.png)

#### `20261214T031239-1e219e` (ok)

latencia 454.029 s · tokens 872728 · coste $0.274422 · findings 36 · evidencia 570 · [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27289-c6c7-76e0-9ecc-2de1c3f355a2)

**lista de traces (Latency/Tokens/Cost)** — [20261214T031239-1e219e-traces.png](./langsmith-runs/20261214T031239-1e219e-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T031239-1e219e](./langsmith-runs/20261214T031239-1e219e-traces.png)

#### `20261214T032908-d16e37` (ok)

latencia 462.589 s · tokens 848245 · coste $0.270787 · findings 32 · evidencia 563 · [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27298-da10-7572-8d37-27c5a480b365)

**lista de traces (Latency/Tokens/Cost)** — [20261214T032908-d16e37-traces.png](./langsmith-runs/20261214T032908-d16e37-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T032908-d16e37](./langsmith-runs/20261214T032908-d16e37-traces.png)

### Fuentes de las pruebas con modelo real

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 16 intentos (ok: 7 · partial_other: 1 · rate_limit: 8), con eventos de capturas y reclasificaciones.
- Registro por prueba: `langsmith-runs/<run_id>.json` — resumen del manager (estado, findings, evidencia, consumo), clasificación y totales extraídos de LangSmith (latencia del trace raíz; tokens y coste solo de los spans LLM para no duplicar: los padres de cadena propagan el uso de sus hijos). Re-extraíble sin re-ejecutar con `--reextract-run-id <run_id>`.
- Trazas en la nube: proyecto `maintainability-agent-tests` de LangSmith (enlace `trace` por fila en la tabla final).
- Capturas de Chrome: `langsmith-runs/<run_id>-traces.png` (lista con Latency/Tokens/Cost), `<run_id>-run.png` (árbol del trace) y `<run_id>-investigator.png` (detalle LLM con desglose de coste), vía `scripts/capture-window.ps1` (PrintWindow); la alternativa Playwright es `scripts/capture-langsmith-run.mjs`.
- Runner y logs: `run-langsmith.cmd` → `scripts/run-langsmith-metrics.py`. La salida de consola de cada prueba con modelo real no se archiva en la suite: queda en la terminal que la lanzó (solo el JSON/ledger y el trace quedan como evidencia permanente). Clasificación por limitaciones/terminaciones: `ok` si el manager completó; marcadores duros de cuota (`429`/`quota_exhausted`) → `rate_limit`; límites de llamadas/herramientas → `limit_exceeded`; parcial sin marcadores duros → `partial_other`.

## Generadores de verificación (métricas)

Corridas acumuladas de los dos generadores de verificación (`finding_test_generation` y `testability_probe`) sobre el mejor output de mantenibilidad guardado ([Polleria](https://github.com/Cesar-Sanchez-sof/Polleria), 32 hallazgos). Ese output se reutiliza tal cual como entrada: no se vuelve a auditar el repositorio para estas pruebas. Como en las pruebas con modelo real, cada intento queda en el ledger sin sobrescribir anteriores y la tabla final solo incluye los `ok`.

### Configuración de los generadores

| campo | valor | fuente |
| --- | --- | --- |
| Agentes | `finding_test_generation` y `testability_probe` | `agent-server/src/server/agents/` |
| Modelo | `dummy` (google/gemini-3.1-flash-lite) vía `--agent-config dummy`; el FTG determinista corre con `--llm none` | `agent-server/config/dev-agents.yaml` · ledger |
| Entrada reutilizada | `audit-export.json` (32 hallazgos) + `architecture-context.json` (274 claims, mismo commit): salida de la ejecución de mantenibilidad sobre el repositorio, reutilizada para ejecutar estos agentes | [artifacts/polleria-best-audit/](./artifacts/polleria-best-audit/) |
| Repositorio auditado | [Cesar-Sanchez-sof/Polleria](https://github.com/Cesar-Sanchez-sof/Polleria) en `b516646…` | GitHub del repositorio |
| Trazas LangSmith | proyecto `analyzer-agent` | `verification-suite-runs/langsmith-traces.json` |

### Fuentes de los generadores

- Ledger acumulativo: [verification-suite-runs.jsonl](./verification-suite-runs.jsonl) — 13 intentos (6 ok).
- Registro por corrida: `verification-suite-runs/<run_id>.json` (resultado completo del agente) y `verification-suite-runs/captures/` (capturas de Chrome de LangSmith).
- Artefactos de entrada y salidas de los agentes: [artifacts/polleria-best-audit/](./artifacts/polleria-best-audit/) (`audit-export.json`, `architecture-context.json`, `probe-input.json`, `ftg/`, `probe/`).

### Tabla final de los generadores (ok)

| run_id | agente | suite_id | specs / verif. | validación | capturas |
| --- | --- | --- | --- | --- | --- |
| finding-test-generation-20261214T184813-92e8dc46 | finding_test_generation | audit-1-1c6288aa | 4 | environment_blocked | — |
| testability-probe-20261214T184543-8f796f51 | testability_probe | probe-c--users-duck-desktop-taller-veraud-appd-8f796f51 | 32 | environment_blocked | — |
| finding-test-generation-20261214T192325-4307614a | finding_test_generation | audit-1-7fef515e | 32 | environment_blocked | [captura](./verification-suite-runs/captures/finding-test-generation-20261214T192325-4307614a-traces.png) |
| testability-probe-20261214T194519-06d6db49 | testability_probe | probe-c--users-duck-desktop-taller-veraud-appd-06d6db49 | 35 | environment_blocked | [captura](./verification-suite-runs/captures/testability-probe-20261214T194519-06d6db49-traces.png) |
| testability-probe-20261214T200154-64dd3cca | testability_probe | probe-c--users-duck-desktop-taller-veraud-appd-64dd3cca | 33 | environment_blocked | [captura](./verification-suite-runs/captures/testability-probe-20261214T200154-64dd3cca-traces.png) |
| testability-probe-20261214T201612-70d75466 | testability_probe | probe-c--users-duck-desktop-taller-veraud-appd-70d75466 | 35 | environment_blocked | [captura](./verification-suite-runs/captures/testability-probe-20261214T201612-70d75466-traces.png) |

### Intentos no ok de los generadores (7)

Guardados en el ledger, fuera de la tabla final.

| run_id | agente | clase | motivo |
| --- | --- | --- | --- |
| finding-test-generation-20261214T182334-failed | finding_test_generation | failed_other | provider 503 UNAVAILABLE durante la seleccion LLM -> rule_kind None -> No TS rule renderer |
| finding-test-generation-20261214T182545-failed | finding_test_generation | failed_other | provider 503 UNAVAILABLE durante la seleccion LLM -> rule_kind None -> No TS rule renderer |
| finding-test-generation-20261214T182702-failed | finding_test_generation | failed_other | provider 503 UNAVAILABLE durante la seleccion LLM -> rule_kind None -> No TS rule renderer |
| finding-test-generation-20261214T184603-failed | finding_test_generation | failed_other | provider 503 UNAVAILABLE durante la seleccion LLM -> rule_kind None -> No TS rule renderer |
| finding-test-generation-20261214T184853-failed | finding_test_generation | failed_other | provider 503 UNAVAILABLE durante la seleccion LLM -> rule_kind None -> No TS rule renderer |
| finding-test-generation-20261214T192328-failed | finding_test_generation | failed_other | provider error durante la seleccion LLM -> rule_kind None -> No TS rule renderer |
| finding-test-generation-20261214T192545-failed | finding_test_generation | failed_other | provider error durante la seleccion LLM -> rule_kind None -> No TS rule renderer |

## Cómo se ejecutan las pruebas con LLM simulado

Las pruebas con LLM simulado se ejecutan con `tests/agents/maintainability/run.cmd`, que puede lanzarse desde cualquier carpeta:

`run.cmd → runner/bootstrap.ps1 → run-and-report.mjs --verify --with-captures → run-agent-tests.mjs → agents.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.

1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.
2) **Ejecución.** `run-agent-tests.mjs` corre el comando `uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10` desde la raíz del repo, con la salida visible en terminal. El resultado queda en tres archivos: `agents.log` (salida), `agents.junit.xml` (crudo) y `agents.json` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). La línea de tiempo de la corrida queda en `run.log`.
3) **Informe.** `build-report.mjs` lee `agents.json` (más `descriptions.json` y el ledger `langsmith-runs.jsonl` cuando existe) y genera este documento en Markdown y PDF (Chromium). El PDF no se edita a mano: se regenera desde este generador.
4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow(PW_RENDERFULLCONTENT)` sin enfocarla ni minimizarla. Guarda `agents-screenshot.png`, su `agents-metadata.json` y el resumen único `summary-all.png`, y cierra la ventana.
5) **Verificación y cierre.** `run-and-report.mjs --verify` comprueba enlaces, conteos contra el crudo, descripciones catalogadas (47/47 en `descriptions.json`) y limpieza de artefactos. El código de salida del `run.cmd` refleja la orquestación; en esta corrida la suite terminó con código 0.

Las pruebas del agente con modelo real (métricas) **no** forman parte de `run.cmd`: se lanzan aparte con `run-langsmith.cmd` (acumulativo) y se documentan en su sección, con la configuración del modelo y las fuentes de cada métrica.

## Pruebas con LLM simulado

Ejecuta el manager, sus tres coordinadores y los seis investigadores con LLM simulado y sin red, sobre la copia empaquetada de parceldesk.

| suite | total | passed | failed | skipped | duración (s) | log | json | crudo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agents | 47 | 47 | 0 | 0 | 27.2 | [agents.log](./agents.log) | [agents.json](./agents.json) | [agents.junit.xml](./agents.junit.xml) |

### Captura de la corrida

Captura final de las pruebas con LLM simulado ejecutadas dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Resumen de la corrida](./summary-all.png)

| suite | captura final | metadatos |
| --- | --- | --- |
| agents | [agents-screenshot.png](./agents-screenshot.png) | [agents-metadata.json](./agents-metadata.json) |

### Detalle de la suite

Comando: `uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10`

Captura de consola: [agents.log](./agents.log) · Resultado crudo: [agents.junit.xml](./agents.junit.xml)

![agents](./agents-screenshot.png)

#### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| abstraction | 4 | 4 | 0 | 0 |
| architecture-boundary | 3 | 3 | 0 | 0 |
| manager | 9 | 9 | 0 | 0 |
| modularity-coordinator | 5 | 5 | 0 | 0 |
| responsibility | 4 | 4 | 0 | 0 |
| reusability-coordinator | 4 | 4 | 0 | 0 |
| reuse-parametrization | 4 | 4 | 0 | 0 |
| shared-contracts | 1 | 1 | 0 | 0 |
| test-controllability | 4 | 4 | 0 | 0 |
| test-isolation | 4 | 4 | 0 | 0 |
| testability-coordinator | 5 | 5 | 0 | 0 |

#### Fallos: 0

Sin fallos.

### Fuentes de las pruebas con LLM simulado

- Resultados por test: [agents.json](./agents.json) — 47 tests, generado el 2026-12-14T22:25:16.129Z.
- Captura de terminal: [agents.log](./agents.log) · línea de tiempo: [run.log](./run.log)
- Resultado crudo del runner: [agents.junit.xml](./agents.junit.xml) — 47 casos.
- Captura real de Windows Terminal: [summary-all.png](./summary-all.png) · [agents-screenshot.png](./agents-screenshot.png) · [agents-metadata.json](./agents-metadata.json)
- Catálogo de descripciones: [descriptions.json](./descriptions.json) (47/47); manifiesto de categorías: [config/categories.json](./config/categories.json).

## Inventario de tests

Resultados: `{passed: 47, failed: 0, skipped: 0, total: 47}`

Descripciones catalogadas: 47/47

Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.

### abstraction (1 archivos · 4 tests)

#### cases/test_abstraction.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction::test_abstraction_builds_its_cognitive_graph | 70 | Verifies that the abstraction investigator builds its own cognitive graph. |
| **passed** | test_abstraction::test_abstraction_owns_its_prompt_package | 4 | Verifies that the abstraction investigator owns its prompt package. |
| **passed** | test_abstraction::test_abstraction_returns_no_finding_for_empty_candidate_menu | 218 | Verifies that an empty candidate menu yields no candidates, no model contexts, and no findings. |
| **passed** | test_abstraction::test_manager_executes_the_abstraction_branch | 1264 | Verifies that the manager executes the abstraction branch through reusability, completing with tool calls. |

### architecture-boundary (1 archivos · 3 tests)

#### cases/test_architecture_boundary.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary::test_architecture_boundary_builds_its_cognitive_graph | 14 | Verifies that the architecture_boundary investigator builds its own cognitive graph. |
| **passed** | test_architecture_boundary::test_architecture_boundary_owns_its_prompt_package | 4 | Verifies that the architecture_boundary investigator owns its prompt package. |
| **passed** | test_architecture_boundary::test_architecture_boundary_returns_no_finding_for_empty_candidate_menu | 229 | Verifies that an empty candidate menu yields no hypotheses, no model contexts, and no findings. |

### manager (1 archivos · 9 tests)

#### cases/test_manager.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_manager::test_full_v2_hierarchy_is_repeatable_with_one_scripted_transcript | 1072 | Verifies that the full V2 hierarchy is repeatable with one scripted transcript, producing the same catalogs and projection in two runs. |
| **passed** | test_manager::test_manager_rejects_unregistered_coordinator | 543 | Verifies that the manager rejects an unregistered coordinator with no plan, no coordinator results, and no legacy identifiers in the output. |
| **passed** | test_manager::test_manager_without_selection_delegates_to_registered_coordinators | 1982 | Verifies that without an explicit selection the manager delegates to all three registered coordinators without leaking legacy identifiers. |
| **passed** | test_manager::test_manager_keeps_findings_grounded_in_repository_snapshot | 801 | Verifies that every finding references existing evidence bound to the run snapshot hash, commit, and src/ paths. |
| **passed** | test_manager::test_manager_runs_keep_different_investigator_selections_isolated | 1179 | Verifies that runs with different investigator selections stay isolated, with no cross-contamination between architecture_boundary and test_isolation. |
| **passed** | test_manager::test_manager_executes_real_v2_cognitive_hierarchy_with_tools | 823 | Verifies that the manager executes the real V2 cognitive hierarchy through plan, delegate, collect, synthesize, and finalize with tool-backed evidence. |
| **passed** | test_manager::test_manager_executes_all_three_coordinators_and_six_investigators | 2223 | Verifies that the manager executes all three coordinators and their six investigators, each completing with tool calls and snapshot-bound findings. |
| **passed** | test_manager::test_manager_uses_its_own_langgraph | 21 | Verifies that the manager uses its own LangGraph cognitive graph. |
| **passed** | test_manager::test_manager_owns_its_prompt_package | 4 | Verifies that the manager owns its prompt package. |

### modularity-coordinator (1 archivos · 5 tests)

#### cases/test_modularity.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_modularity::test_modularity_uses_its_own_langgraph | 21 | Verifies that the modularity coordinator uses its own LangGraph. |
| **passed** | test_modularity::test_modularity_owns_its_prompt_package | 4 | Verifies that the modularity coordinator owns its prompt package. |
| **passed** | test_modularity::test_modularity_selection_dispatches_only_architecture_boundary | 1165 | Verifies that a modularity selection dispatching only architecture_boundary is the sole assignment in the manager plan and catalogs. |
| **passed** | test_modularity::test_modularity_rejects_unregistered_investigator | 797 | Verifies that modularity rejects an unregistered investigator with unknown_investigator, no invocations, and no findings. |
| **passed** | test_modularity::test_modularity_executes_both_registered_investigator_branches | 976 | Verifies that modularity executes both registered branches, architecture_boundary and responsibility, to completion with tool calls. |

### responsibility (1 archivos · 4 tests)

#### cases/test_responsibility.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_responsibility::test_responsibility_builds_its_cognitive_graph | 11 | Verifies that the responsibility investigator builds its own cognitive graph. |
| **passed** | test_responsibility::test_responsibility_owns_its_prompt_package | 3 | Verifies that the responsibility investigator owns its prompt package. |
| **passed** | test_responsibility::test_responsibility_returns_no_finding_for_empty_candidate_menu | 217 | Verifies that an empty candidate menu yields no candidates, no model contexts, and no findings. |
| **passed** | test_responsibility::test_manager_dispatches_the_responsibility_branch | 794 | Verifies that the manager dispatches the responsibility branch through modularity to completion with tool calls. |

### reusability-coordinator (1 archivos · 4 tests)

#### cases/test_reusability.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_reusability::test_reusability_uses_its_own_langgraph | 20 | Verifies that the reusability coordinator uses its own LangGraph. |
| **passed** | test_reusability::test_reusability_owns_its_prompt_package | 3 | Verifies that the reusability coordinator owns its prompt package. |
| **passed** | test_reusability::test_reusability_rejects_unregistered_investigator | 576 | Verifies that reusability rejects an unregistered investigator with unknown_investigator, no invocations, and no findings. |
| **passed** | test_reusability::test_reusability_executes_both_registered_investigator_branches | 961 | Verifies that reusability executes both registered branches, abstraction and reuse_parametrization_doc_driven, to completion with tool calls. |

### reuse-parametrization (1 archivos · 4 tests)

#### cases/test_reuse_parametrization.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_reuse_parametrization::test_reuse_parametrization_builds_its_cognitive_graph | 13 | Verifies that the reuse_parametrization investigator builds its own cognitive graph. |
| **passed** | test_reuse_parametrization::test_reuse_parametrization_owns_its_prompt_package | 3 | Verifies that the reuse_parametrization investigator owns its prompt package. |
| **passed** | test_reuse_parametrization::test_reuse_parametrization_returns_no_finding_for_empty_candidate_menu | 220 | Verifies that an empty candidate menu yields no candidates, no model contexts, and no findings. |
| **passed** | test_reuse_parametrization::test_manager_executes_the_reuse_parametrization_branch | 752 | Verifies that the manager executes the reuse_parametrization_doc_driven branch through reusability, completing with tool calls. |

### shared-contracts (1 archivos · 1 tests)

#### cases/test_prompt_catalog.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_prompt_catalog::test_each_v2_participant_uses_a_distinct_prompt_directory | 3 | Verifies that each V2 participant uses a distinct prompt directory, with no shared prompt package. |

### test-controllability (1 archivos · 4 tests)

#### cases/test_test_controllability.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_test_controllability::test_test_controllability_builds_its_cognitive_graph | 12 | Verifies that the test_controllability investigator builds its own cognitive graph. |
| **passed** | test_test_controllability::test_test_controllability_owns_its_prompt_package | 4 | Verifies that the test_controllability investigator owns its prompt package. |
| **passed** | test_test_controllability::test_test_controllability_returns_no_finding_for_empty_candidate_menu | 223 | Verifies that an empty candidate menu yields no candidates, no model contexts, and no findings. |
| **passed** | test_test_controllability::test_manager_executes_the_test_controllability_branch | 895 | Verifies that the manager executes the test_controllability branch through testability, completing with tool calls. |

### test-isolation (1 archivos · 4 tests)

#### cases/test_test_isolation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_test_isolation::test_test_isolation_builds_its_cognitive_graph | 16 | Verifies that the test_isolation investigator builds its own cognitive graph. |
| **passed** | test_test_isolation::test_test_isolation_owns_its_prompt_package | 14 | Verifies that the test_isolation investigator owns its prompt package. |
| **passed** | test_test_isolation::test_test_isolation_returns_no_finding_for_empty_candidate_menu | 216 | Verifies that an empty candidate menu yields no candidates, no model contexts, and no findings. |
| **passed** | test_test_isolation::test_manager_executes_the_test_isolation_branch | 789 | Verifies that the manager executes the test_isolation branch through testability, completing with tool calls. |

### testability-coordinator (1 archivos · 5 tests)

#### cases/test_testability.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_testability::test_testability_uses_its_own_langgraph | 12 | Verifies that the testability coordinator uses its own LangGraph. |
| **passed** | test_testability::test_testability_owns_its_prompt_package | 3 | Verifies that the testability coordinator owns its prompt package. |
| **passed** | test_testability::test_testability_selection_dispatches_only_test_isolation | 809 | Verifies that a testability selection dispatching only test_isolation is the sole assignment in the manager plan and catalogs. |
| **passed** | test_testability::test_testability_rejects_unregistered_investigator | 628 | Verifies that testability rejects an unregistered investigator with unknown_investigator, no invocations, and no findings. |
| **passed** | test_testability::test_testability_executes_both_registered_investigator_branches | 1097 | Verifies that testability executes both registered branches, test_isolation and test_controllability, to completion with tool calls. |

## Notas

- Los IDs generados por ejecución se normalizan al comparar repetibilidad; no forman parte del contrato del agente.
- No hay CI configurada: los quality gates son manuales.
- El PDF se genera desde este Markdown con `scripts/build-report.mjs`; no se edita a mano.
