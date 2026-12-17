# Informe de pruebas de Finding Test Generation — Veraud

Generado: 2026-12-16T05:06:00.535Z

Agente `finding_test_generation` (`FindingTestGenerationAgent`) sobre el audit export de mantenibilidad de Polleria (32 hallazgos), con modelo real y trazas en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus métricas por corrida y el agregado al final.

Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Evaluación del cumplimiento](#evaluacion-del-cumplimiento)
- [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
- [Corridas registradas (solo ok con modelo real)](#corridas-registradas-solo-ok-con-modelo-real)
- [Capturas por prueba](#capturas-por-prueba)
  - [`finding-test-generation-20261214T192325-4307614a` (ok)](#finding-test-generation-20261214t192325-4307614a-ok)
  - [`finding-test-generation-20261216T005110-b5dac2c7` (ok)](#finding-test-generation-20261216t005110-b5dac2c7-ok)
  - [`finding-test-generation-20261216T010353-e80da8e3` (ok)](#finding-test-generation-20261216t010353-e80da8e3-ok)
  - [`finding-test-generation-20261216T011254-f6e444d4` (ok)](#finding-test-generation-20261216t011254-f6e444d4-ok)
- [Resultados agregados](#resultados-agregados)
- [Fuentes](#fuentes)

## Agentes bajo prueba

| agente (`agent_type`) | clase | qué hace |
| --- | --- | --- |
| `finding_test_generation` | `FindingTestGenerationAgent` | Genera tests de verificación (suite portable `.tallercito`) a partir de los hallazgos del audit export. El LLM selecciona la regla y sus parámetros; los tests los escribe la plantilla determinista. |

## Evaluación del cumplimiento

Lectura de los criterios de evaluación de agentes contra lo que cubre esta suite con las corridas registradas. La correctitud con oráculo está en [`../validation/`](../validation/README.md) y [`../security/`](../security/).

| criterio | veredicto | dónde se evalúa |
| --- | --- | --- |
| Proyectos con agentes de IA | Sí | Agente `finding_test_generation` con el modelo real sobre el audit export de Polleria. |
| Cumplimiento de objetivos | Parcial | Convierte los 32 hallazgos en 32 specs portables; la suite generada se valida estructuralmente, pero la validación local está deshabilitada (`environment_blocked`) y no se demuestra RED/GREEN. |
| Ejecución de tareas | Sí | Cada intento recorre planificación, selección de regla, generación y empaquetado; los fallos de proveedor quedan clasificados en el ledger. |
| Uso de herramientas | Parcial | LangSmith muestra los nodos del grafo (`plan_tests`, `generate_tests`, `execute_tests`, `evaluate_results`, `package_suite`); no se evalúa la elección ni la corrección de cada herramienta. |
| Consistencia de respuestas | Parcial | Repeticiones de la misma entrada: conteo de specs y estado de verificación por corrida (agregados al final); sin ejecución local los resultados no son discriminativos. |
| Comportamiento ante escenarios | Parcial | Un solo audit export (Polleria); no hay variantes de entrada ni escenarios adversariales en esta suite. |

## Configuración del modelo y de la prueba

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | `dummy` (google/gemini-3.1-flash-lite) | `agent-server/config/dev-agents.yaml` |
| Proyecto LangSmith | `analyzer-agent` | `langsmith-runs/langsmith-traces.json` |
| Entrada | `audit-export.json` (32 hallazgos) del fixture compartido | [fixtures/polleria-best-audit/](../fixtures/polleria-best-audit/PROVENANCE.md) |
| Repositorio auditado | [Cesar-Sanchez-sof/Polleria](https://github.com/Cesar-Sanchez-sof/Polleria) | GitHub del repositorio |
| Presupuestos | política de `agent-server/launch.json` (`budgets_enabled=false`) | `agent-server/launch.json` |
| Validación local | deshabilitada (`environment_blocked`): la suite se empaqueta sin ejecutar los tests generados | `validation_status` en cada registro |

## Corridas registradas (solo ok con modelo real)

| run_id | specs | validación | latencia (s) | tokens | coste ($) | capturas |
| --- | --- | --- | --- | --- | --- | --- |
| finding-test-generation-20261214T192325-4307614a | 32 | environment_blocked | 190.938 | 475217 | 0.14018 | [captura](./langsmith-runs/finding-test-generation-20261214T192325-4307614a-traces.png) |
| finding-test-generation-20261216T005110-b5dac2c7 | 32 | environment_blocked | 215.235 | 474902 | 0.132351 | [captura](./langsmith-runs/finding-test-generation-20261216T005110-b5dac2c7-traces.png) |
| finding-test-generation-20261216T010353-e80da8e3 | 32 | environment_blocked | 275.188 | 474816 | 0.13682 | [captura](./langsmith-runs/finding-test-generation-20261216T010353-e80da8e3-traces.png) |
| finding-test-generation-20261216T011254-f6e444d4 | 32 | environment_blocked | 175.441 | 475676 | 0.140869 | [captura](./langsmith-runs/finding-test-generation-20261216T011254-f6e444d4-traces.png) |

## Capturas por prueba

Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron.

### `finding-test-generation-20261214T192325-4307614a` (ok)

specs 32 · validación environment_blocked · latencia 190.938 s · tokens 475217 · coste $0.14018 · suite audit-1-7fef515e

**lista de traces** — [finding-test-generation-20261214T192325-4307614a-traces.png](./langsmith-runs/finding-test-generation-20261214T192325-4307614a-traces.png)

![lista de traces — finding-test-generation-20261214T192325-4307614a](./langsmith-runs/finding-test-generation-20261214T192325-4307614a-traces.png)

### `finding-test-generation-20261216T005110-b5dac2c7` (ok)

specs 32 · validación environment_blocked · latencia 215.235 s · tokens 474902 · coste $0.132351 · suite audit-1-2c6d4a7f

**lista de traces** — [finding-test-generation-20261216T005110-b5dac2c7-traces.png](./langsmith-runs/finding-test-generation-20261216T005110-b5dac2c7-traces.png)

![lista de traces — finding-test-generation-20261216T005110-b5dac2c7](./langsmith-runs/finding-test-generation-20261216T005110-b5dac2c7-traces.png)

### `finding-test-generation-20261216T010353-e80da8e3` (ok)

specs 32 · validación environment_blocked · latencia 275.188 s · tokens 474816 · coste $0.13682 · suite audit-1-1a6ab89a

**lista de traces** — [finding-test-generation-20261216T010353-e80da8e3-traces.png](./langsmith-runs/finding-test-generation-20261216T010353-e80da8e3-traces.png)

![lista de traces — finding-test-generation-20261216T010353-e80da8e3](./langsmith-runs/finding-test-generation-20261216T010353-e80da8e3-traces.png)

### `finding-test-generation-20261216T011254-f6e444d4` (ok)

specs 32 · validación environment_blocked · latencia 175.441 s · tokens 475676 · coste $0.140869 · suite audit-1-bcf59618

**lista de traces** — [finding-test-generation-20261216T011254-f6e444d4-traces.png](./langsmith-runs/finding-test-generation-20261216T011254-f6e444d4-traces.png)

![lista de traces — finding-test-generation-20261216T011254-f6e444d4](./langsmith-runs/finding-test-generation-20261216T011254-f6e444d4-traces.png)

## Resultados agregados

Agregado de las corridas `ok` con modelo real (al final del informe; el detalle por corrida está arriba).

| métrica | valor |
| --- | --- |
| Corridas ok con modelo real | 4 de 14 intentos |
| Latencia de las ok con modelo real (s) | p50 215.235 · p95 275.188 · máx 275.188 · min 175.441 · máx 275.188 · media 214.20 · desvío 43.83 |
| Tokens totales de las ok con modelo real | 1900611 |
| Coste total de las ok con modelo real ($) | 0.550220 |
| specs por prueba ok con modelo real | 32–32 |
| Validación de las ok con modelo real | environment_blocked: 4 |

Estado de las verificaciones empaquetadas por corrida (`verification_results` de cada registro):

| run_id | EXECUTION_ERROR |
| --- | --- |
| finding-test-generation-20261214T192325-4307614a | 32 |
| finding-test-generation-20261216T005110-b5dac2c7 | 32 |
| finding-test-generation-20261216T010353-e80da8e3 | 32 |
| finding-test-generation-20261216T011254-f6e444d4 | 32 |

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 14 intentos registrados; los no-ok y la corrida sin LLM quedan en el ledger, fuera de este informe.
- Registro por prueba: `langsmith-runs/<run_id>.json` (resultado del agente, validación, métricas de LangSmith y capturas).
- Runner: [run-langsmith.cmd](./run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](./scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](./scripts/build-report.mjs).
