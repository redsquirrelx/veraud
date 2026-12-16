# Informe de pruebas de Testability Probe — Veraud

Generado: 2026-12-16T02:12:19.240Z

Agente `testability_probe` (`TestabilityProbeAgent`) sobre los hallazgos de mantenibilidad de Polleria (32), con modelo real y trazas en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus métricas por corrida y el agregado al final.

Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Evaluación del cumplimiento](#evaluacion-del-cumplimiento)
- [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
- [Corridas registradas (solo ok con modelo real)](#corridas-registradas-solo-ok-con-modelo-real)
- [Capturas por prueba](#capturas-por-prueba)
  - [`testability-probe-20261214T194519-06d6db49` (ok)](#testability-probe-20261214t194519-06d6db49-ok)
  - [`testability-probe-20261214T200154-64dd3cca` (ok)](#testability-probe-20261214t200154-64dd3cca-ok)
  - [`testability-probe-20261214T201612-70d75466` (ok)](#testability-probe-20261214t201612-70d75466-ok)
- [Resultados agregados](#resultados-agregados)
- [Fuentes](#fuentes)

## Agentes bajo prueba

| agente (`agent_type`) | clase | qué hace |
| --- | --- | --- |
| `testability_probe` | `TestabilityProbeAgent` | Genera probes de testabilidad para los hallazgos del audit export y, si se permite ejecución local, los valida RED/GREEN. El LLM planifica y escribe cada probe. |

## Evaluación del cumplimiento

Lectura de los criterios de evaluación de agentes contra lo que cubre esta suite con las corridas registradas. La correctitud con oráculo está en [`../validation/`](../validation/README.md) y [`../security/`](../security/).

| criterio | veredicto | dónde se evalúa |
| --- | --- | --- |
| Proyectos con agentes de IA | Sí | Agente `testability_probe` con el modelo real sobre los hallazgos de Polleria. |
| Cumplimiento de objetivos | Parcial | Genera probes para los hallazgos y los valida RED/GREEN solo con `--allow-local-unsafe-execution`; por defecto queda `environment_blocked` y no se demuestra la validación. |
| Ejecución de tareas | Sí | Cada intento recorre planificación, generación, ejecución y evaluación; las 4 corridas registradas terminaron `ok`. |
| Uso de herramientas | Parcial | Se suman llamadas a modelo y a herramientas por corrida (`metrics` de cada registro, agregado al final); no se evalúa la elección ni la corrección de cada herramienta. |
| Consistencia de respuestas | Parcial | Repeticiones de la misma entrada: acuerdo del `outcome` por hallazgo entre corridas y dispersión de métricas (agregados al final); los conjuntos de hallazgos procesados no son idénticos. |
| Comportamiento ante escenarios | Parcial | Un solo fixture (Polleria) repetido; no hay escenarios de entrada distintos en esta suite. |

## Configuración del modelo y de la prueba

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | `dummy` (google/gemini-3.1-flash-lite) | `agent-server/config/dev-agents.yaml` |
| Proyecto LangSmith | `analyzer-agent` | `langsmith-runs/langsmith-traces.json` |
| Entrada | `probe-input.json` (audit export convertido) + `architecture-context.json` del fixture compartido | [fixtures/polleria-best-audit/](../fixtures/polleria-best-audit/PROVENANCE.md) |
| Repositorio auditado | [Cesar-Sanchez-sof/Polleria](https://github.com/Cesar-Sanchez-sof/Polleria) | GitHub del repositorio |
| Presupuestos | política de `agent-server/launch.json` (`budgets_enabled=false`) | `agent-server/launch.json` |
| Validación local | deshabilitada (`environment_blocked`): la suite se empaqueta sin ejecutar los tests generados | `validation_status` en cada registro |

## Corridas registradas (solo ok con modelo real)

| run_id | verificaciones | validación | latencia (s) | tokens | coste ($) | capturas |
| --- | --- | --- | --- | --- | --- | --- |
| testability-probe-20261214T184543-8f796f51 | 32 | environment_blocked | 1023.173 | 662585 | 0.183945 | — |
| testability-probe-20261214T194519-06d6db49 | 35 | environment_blocked | 1033.482 | 767899 | 0.21502 | [captura](./langsmith-runs/testability-probe-20261214T194519-06d6db49-traces.png) |
| testability-probe-20261214T200154-64dd3cca | 33 | environment_blocked | 992.171 | 741079 | 0.205753 | [captura](./langsmith-runs/testability-probe-20261214T200154-64dd3cca-traces.png) |
| testability-probe-20261214T201612-70d75466 | 35 | environment_blocked | 855.282 | 505412 | 0.139843 | [captura](./langsmith-runs/testability-probe-20261214T201612-70d75466-traces.png) |

## Capturas por prueba

Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron.

### `testability-probe-20261214T194519-06d6db49` (ok)

verificaciones 35 · validación environment_blocked · latencia 1033.482 s · tokens 767899 · coste $0.21502 · suite probe-c--users-duck-desktop-taller-veraud-appd-06d6db49

**lista de traces** — [testability-probe-20261214T194519-06d6db49-traces.png](./langsmith-runs/testability-probe-20261214T194519-06d6db49-traces.png)

![lista de traces — testability-probe-20261214T194519-06d6db49](./langsmith-runs/testability-probe-20261214T194519-06d6db49-traces.png)

### `testability-probe-20261214T200154-64dd3cca` (ok)

verificaciones 33 · validación environment_blocked · latencia 992.171 s · tokens 741079 · coste $0.205753 · suite probe-c--users-duck-desktop-taller-veraud-appd-64dd3cca

**lista de traces** — [testability-probe-20261214T200154-64dd3cca-traces.png](./langsmith-runs/testability-probe-20261214T200154-64dd3cca-traces.png)

![lista de traces — testability-probe-20261214T200154-64dd3cca](./langsmith-runs/testability-probe-20261214T200154-64dd3cca-traces.png)

### `testability-probe-20261214T201612-70d75466` (ok)

verificaciones 35 · validación environment_blocked · latencia 855.282 s · tokens 505412 · coste $0.139843 · suite probe-c--users-duck-desktop-taller-veraud-appd-70d75466

**lista de traces** — [testability-probe-20261214T201612-70d75466-traces.png](./langsmith-runs/testability-probe-20261214T201612-70d75466-traces.png)

![lista de traces — testability-probe-20261214T201612-70d75466](./langsmith-runs/testability-probe-20261214T201612-70d75466-traces.png)

## Resultados agregados

Agregado de las corridas `ok` con modelo real (al final del informe; el detalle por corrida está arriba).

| métrica | valor |
| --- | --- |
| Corridas ok con modelo real | 4 de 4 intentos |
| Latencia de las ok con modelo real (s) | p50 1023.173 · p95 1033.482 · máx 1033.482 · min 855.282 · máx 1033.482 · media 976.03 · desvío 82.39 |
| Tokens totales de las ok con modelo real | 2676975 |
| Coste total de las ok con modelo real ($) | 0.744561 |
| verificaciones por prueba ok con modelo real | 32–35 |
| Validación de las ok con modelo real | environment_blocked: 4 |
| Llamadas a modelo (ok) | 520 |
| Llamadas a herramientas (ok) | 298 |
| Hallazgos distintos procesados (unión) | 32 |
| Hallazgos comunes a todas las ok | 28 |
| Acuerdo de outcome en los comunes | 5/28 |

Outcome de cada verificación por corrida (`verifications` de cada registro):

| run_id | execution_error | invalid_test | not_verifiable |
| --- | --- | --- | --- |
| testability-probe-20261214T184543-8f796f51 | 23 | 2 | 7 |
| testability-probe-20261214T194519-06d6db49 | 32 | 0 | 3 |
| testability-probe-20261214T200154-64dd3cca | 30 | 1 | 2 |
| testability-probe-20261214T201612-70d75466 | 8 | 0 | 27 |

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 4 intentos registrados; los no-ok quedan en el ledger, fuera de este informe.
- Registro por prueba: `langsmith-runs/<run_id>.json` (resultado del agente, validación, métricas de LangSmith y capturas).
- Runner: [run-langsmith.cmd](./run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](./scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](./scripts/build-report.mjs).
