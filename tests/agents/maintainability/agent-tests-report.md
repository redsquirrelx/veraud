# Informe de pruebas de Maintainability V2 — Veraud

Generado: 2026-12-16T05:05:54.154Z

Jerarquía Maintainability V2 ejecutada con el modelo real y trazada en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus métricas por corrida y el agregado al final.

Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Evaluación del cumplimiento](#evaluacion-del-cumplimiento)
- [Pruebas del agente con modelo real (métricas)](#pruebas-del-agente-con-modelo-real-metricas)
  - [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
  - [Corridas registradas (solo ok con modelo real)](#corridas-registradas-solo-ok-con-modelo-real)
  - [Capturas por prueba](#capturas-por-prueba)
  - [Resultados agregados](#resultados-agregados)
  - [Uso de herramientas por investigador (corridas ok)](#uso-de-herramientas-por-investigador-corridas-ok)
  - [Fuentes](#fuentes)
- [Notas](#notas)

## Agentes bajo prueba

El manager reparte el trabajo entre tres coordinadores y cada coordinador entre sus dos investigadores; la evidencia citada sube por la jerarquía hasta consolidarse. En la suite propia también se prueba con LLM simulado (ver `local-llm-simulado/`).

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

Los generadores de verificación (`finding_test_generation` y `testability_probe`) y el agente de contexto de arquitectura (`architecture_context`) tienen sus propias suites: [`../finding-test-generation/`](../finding-test-generation/agent-tests-report.md), [`../testability-probe/`](../testability-probe/agent-tests-report.md) y [`../architecture-context/`](../architecture-context/agent-tests-report.md).

## Evaluación del cumplimiento

Lectura de los criterios de evaluación de agentes contra lo que cubre esta suite con las corridas registradas. La correctitud con oráculo se evalúa en [`../validation/`](../validation/README.md) y [`../security/`](../security/); aquí no hay oráculo de hallazgos esperados para el fixture.

| criterio | veredicto | dónde se evalúa |
| --- | --- | --- |
| Proyectos con agentes de IA | Sí | Jerarquía Maintainability V2 completa con el modelo real sobre `parceldesk` (corridas registradas). |
| Cumplimiento de objetivos | Parcial | Objetivo fijo (`Inspeccionar la mantenibilidad de parceldesk`) y `ok` = el manager completó con resultado; se cuentan hallazgos y evidencia, pero no se comprueba que cada hallazgo sea correcto (sin oráculo). |
| Ejecución de tareas | Sí | Cada intento ejecuta la jerarquía de punta a punta; los fallos se clasifican (`rate_limit`, `partial_other`, …) y quedan en el ledger. |
| Uso de herramientas | Parcial | Los registros cuentan llamadas a modelo y a herramientas por investigador (tabla al final); no se evalúa la corrección de cada herramienta ni su elección. |
| Consistencia de respuestas | Parcial | Repeticiones de la misma entrada con dispersión de hallazgos, evidencia, tokens y latencia; el solape de hallazgos no se calcula porque el resultado completo no se persiste localmente. |
| Comportamiento ante escenarios | Parcial | Un solo fixture (`parceldesk`, target `src`); los escenarios multi-repositorio y multi-lenguaje viven en `../validation/`. |

## Pruebas del agente con modelo real (métricas)

Cada intento con modelo real queda registrado sin sobrescribir anteriores; solo se muestran las pruebas `ok`.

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

### Corridas registradas (solo ok con modelo real)

| run_id | findings | latencia (s) | tokens | coste ($) | trace | capturas |
| --- | --- | --- | --- | --- | --- | --- |
| 20261214T020921-52bf64 | 29 | 438.515 | 765606 | 0.244935 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2724f-d583-7ca0-b523-10be5ac2515f) | [captura](./langsmith-runs/20261214T020921-52bf64-traces.png) · [captura](./langsmith-runs/20261214T020921-52bf64-run.png) · [captura](./langsmith-runs/20261214T020921-52bf64-investigator.png) |
| 20261214T022209-4afb2b | 32 | 474.194 | 849594 | 0.26956 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2725b-8f5d-74f0-b4b8-b325561d0871) | [captura](./langsmith-runs/20261214T022209-4afb2b-traces.png) |
| 20261214T023042-dd6f1a | 32 | 457.093 | 861402 | 0.277241 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27263-5d4b-74f2-b389-a144edd76c1e) | [captura](./langsmith-runs/20261214T023042-dd6f1a-traces.png) |
| 20261214T023855-3cc61c | 31 | 435.64 | 847266 | 0.262689 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2726a-e46a-7103-a2f3-346da0292ba5) | [captura](./langsmith-runs/20261214T023855-3cc61c-traces.png) |
| 20261214T030134-677ba1 | 34 | 404.923 | 789895 | 0.244657 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a2727f-a2e4-7631-b4e6-f733b646b5bd) | [captura](./langsmith-runs/20261214T030134-677ba1-traces.png) · [captura](./langsmith-runs/20261214T030134-677ba1-run.png) · [captura](./langsmith-runs/20261214T030134-677ba1-investigator.png) |
| 20261214T031239-1e219e | 36 | 454.029 | 872728 | 0.274422 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27289-c6c7-76e0-9ecc-2de1c3f355a2) | [captura](./langsmith-runs/20261214T031239-1e219e-traces.png) |
| 20261214T032908-d16e37 | 32 | 462.589 | 848245 | 0.270787 | [trace](https://smith.langchain.com/projects/84e9fb59-2e04-4d5f-9d8f-ecd409672fa8/runs/01a27298-da10-7572-8d37-27c5a480b365) | [captura](./langsmith-runs/20261214T032908-d16e37-traces.png) |

### Capturas por prueba

Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron.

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

### Resultados agregados

Agregado de las corridas `ok` con modelo real (al final del informe; el detalle por corrida está arriba).

| métrica | valor |
| --- | --- |
| Corridas ok con modelo real | 7 de 16 intentos |
| Latencia de las ok (s) | p50 454.029 · p95 474.194 · máx 474.194 |
| Tokens totales de las ok | 5834736 |
| Coste total de las ok ($) | 1.844291 |
| Findings por prueba ok | 29–36 |
| Dispersión de findings (consistencia) | min 29 · máx 36 · media 32.29 · desvío 2.21 |
| Dispersión de evidencia (consistencia) | min 470 · máx 570 · media 548.14 · desvío 36.05 |
| Llamadas a modelo (ok) | 724 |
| Llamadas a herramientas (ok) | 1390 |

### Uso de herramientas por investigador (corridas ok)

Sumas sobre las corridas `ok`, desde `summary.coordinators[].invocations[]` de cada registro. Los findings son los crudos de cada investigador, antes de la consolidación del manager. LangSmith marca `tool_runs=0` porque las herramientas del agente no se trazan como runs de tipo tool; este conteo viene del consumo propio del agente.

| investigador | invocaciones ok | llamadas a modelo | llamadas a herramienta | findings |
| --- | --- | --- | --- | --- |
| test_controllability | 7 | 120 | 384 | 89 |
| responsibility | 7 | 181 | 336 | 13 |
| test_isolation | 7 | 127 | 306 | 78 |
| architecture_boundary | 7 | 116 | 170 | 41 |
| reuse_parametrization_doc_driven | 7 | 132 | 166 | 4 |
| abstraction | 7 | 20 | 28 | 1 |

### Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 16 intentos registrados (9 no-ok quedan fuera de este informe, en el ledger y su JSON).
- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del manager, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.
- Trazas en la nube: proyecto `maintainability-agent-tests` de LangSmith (enlace `trace` por fila).
- Runner: [run-langsmith.cmd](./run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](./scripts/run-langsmith-metrics.py). Capturas: [scripts/capture-window.ps1](./scripts/capture-window.ps1) (PrintWindow) o [scripts/capture-langsmith-run.mjs](./scripts/capture-langsmith-run.mjs) (Playwright).
- Generador de este informe: [scripts/build-report.mjs](./scripts/build-report.mjs).

## Notas

- Los IDs generados por ejecución se normalizan al comparar repetibilidad; no forman parte del contrato del agente.
- No hay CI configurada: los quality gates son manuales.
- El PDF se genera desde este Markdown con `scripts/build-report.mjs`; no se edita a mano.
