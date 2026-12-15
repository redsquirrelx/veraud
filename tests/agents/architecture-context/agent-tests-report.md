# Informe de pruebas del architecture context — Veraud

Generado: 2026-12-14T22:17:50.499Z

Agente `architecture_context` (workflow V2) sobre el fixture parceldesk, con modelo real y trazas en LangSmith. Las corridas son acumulativas: cada intento queda en el ledger y la tabla final solo incluye los `ok`.

Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Resumen](#resumen)
- [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
- [Resultados agregados](#resultados-agregados)
- [Tabla final (solo ok)](#tabla-final-solo-ok)
- [Intentos no ok (1)](#intentos-no-ok-1)
- [Capturas por prueba](#capturas-por-prueba)
- [Fuentes](#fuentes)

## Agentes bajo prueba

| agente (`agent_type`) | ejecución | qué hace |
| --- | --- | --- |
| `architecture_context` | `run_architecture_context.py --workflow v2` | Explora la documentación versionada de un repositorio y devuelve un `ArchitectureContextResult`: claims con evidencia, cobertura por categoría y categorías pendientes. No audita calidad ni lanza audits. |

## Resumen

**8 ok de 9 intentos** (partial_other: 1).

## Configuración del modelo y de la prueba

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | google/gemini-3.1-flash-lite | `model` en cada registro |
| Perfil de modelo | `architecture_context` de `agent-server/config/dev-agents.yaml` | `scripts/run-langsmith-metrics.py` |
| Proyecto LangSmith | `architecture-context-agent-tests` | `scripts/run-langsmith-metrics.py` |
| Repositorio | fixture parceldesk en `5adf513163a39faadf86eb221f4c574d6044c932` | `agent-server/examples/testisolation/parceldesk-01/repository` |
| Presupuestos | budgets_enabled=false (política de `agent-server/launch.json`) | `runner_config`/`budgets` en cada registro |
| Topes configurados | max_output_tokens_per_call=32000, timeout_seconds=300, max_model_calls_config=96, max_total_tokens_config=300000 | `runner_config` en cada registro |
| Workflow | V2 (`--workflow v2`) | cada registro |

## Resultados agregados

Totales de las pruebas `ok` a partir de sus registros; los no-ok se cuentan por clase.

| métrica | valor |
| --- | --- |
| Intentos acumulados | 9 |
| Por clase | ok: 8 · partial_other: 1 |
| Latencia de las ok (s) | p50 164.352 · p95 192.568 · máx 192.568 |
| Tokens totales de las ok | 960687 |
| Coste total de las ok ($) | 0.548184 |
| Claims por prueba ok | 93–127 |

## Tabla final (solo ok)

| run_id | latencia (s) | tokens | coste ($) | claims | rondas | trace | capturas |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 20261214T173024-c7d5eb | 125.314 | 111365 | 0.06525 | 103 | 4 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a2759b-08ca-7d12-b614-5a6244787af7) | [captura](./langsmith-runs/20261214T173024-c7d5eb-traces.png) |
| 20261214T173553-56e788 | 175.619 | 129003 | 0.070211 | 103 | 5 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275a0-0ef5-7032-9970-b702379121b5) | [captura](./langsmith-runs/20261214T173553-56e788-traces.png) |
| 20261214T173921-fc53d5 | 170.579 | 119975 | 0.071126 | 114 | 4 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275a3-3aa4-7053-be0d-3a77b62c7ad4) | [captura](./langsmith-runs/20261214T173921-fc53d5-traces.png) |
| 20261214T174247-8a2116 | 144.017 | 108091 | 0.061175 | 93 | 4 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275a6-614c-7821-bd19-890a9640f548) | [captura](./langsmith-runs/20261214T174247-8a2116-traces.png) |
| 20261214T175209-8087d1 | 145.298 | 116595 | 0.069203 | 115 | 4 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275ae-f384-72d0-bf9e-cf667d2a22bc) | [captura](./langsmith-runs/20261214T175209-8087d1-traces.png) |
| 20261214T175515-fee7db | 139.993 | 118287 | 0.066362 | 105 | 4 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275b1-caba-7213-b0fa-91955cf0c131) | [captura](./langsmith-runs/20261214T175515-fee7db-traces.png) |
| 20261214T175809-644c1b | 164.352 | 118126 | 0.064648 | 100 | 4 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275b4-71bc-7803-8dd2-1d5ec5e207d5) | [captura](./langsmith-runs/20261214T175809-644c1b-traces.png) |
| 20261214T180137-db73f0 | 192.568 | 139245 | 0.080209 | 127 | 5 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275b7-9fcd-7303-8413-32f6f60d228a) | [captura](./langsmith-runs/20261214T180137-db73f0-traces.png) |

## Intentos no ok (1)

Guardados en el ledger, fuera de la tabla final.

| run_id | clase | motivo | latencia (s) | tokens | coste ($) | registro |
| --- | --- | --- | --- | --- | --- | --- |
| 20261214T173324-15ccb1 | partial_other | plan_retrieval_failed | 115.78 | 84596 | 0.057072 | [json](./langsmith-runs/20261214T173324-15ccb1.json) |

## Capturas por prueba

Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron.

#### `20261214T173024-c7d5eb` (ok)

latencia 125.314 s · tokens 111365 · coste $0.06525 · claims 103 · rondas 4 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a2759b-08ca-7d12-b614-5a6244787af7)

**lista de traces (Latency/Tokens/Cost)** — [20261214T173024-c7d5eb-traces.png](./langsmith-runs/20261214T173024-c7d5eb-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T173024-c7d5eb](./langsmith-runs/20261214T173024-c7d5eb-traces.png)

#### `20261214T173553-56e788` (ok)

latencia 175.619 s · tokens 129003 · coste $0.070211 · claims 103 · rondas 5 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275a0-0ef5-7032-9970-b702379121b5)

**lista de traces (Latency/Tokens/Cost)** — [20261214T173553-56e788-traces.png](./langsmith-runs/20261214T173553-56e788-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T173553-56e788](./langsmith-runs/20261214T173553-56e788-traces.png)

#### `20261214T173921-fc53d5` (ok)

latencia 170.579 s · tokens 119975 · coste $0.071126 · claims 114 · rondas 4 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275a3-3aa4-7053-be0d-3a77b62c7ad4)

**lista de traces (Latency/Tokens/Cost)** — [20261214T173921-fc53d5-traces.png](./langsmith-runs/20261214T173921-fc53d5-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T173921-fc53d5](./langsmith-runs/20261214T173921-fc53d5-traces.png)

#### `20261214T174247-8a2116` (ok)

latencia 144.017 s · tokens 108091 · coste $0.061175 · claims 93 · rondas 4 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275a6-614c-7821-bd19-890a9640f548)

**lista de traces (Latency/Tokens/Cost)** — [20261214T174247-8a2116-traces.png](./langsmith-runs/20261214T174247-8a2116-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T174247-8a2116](./langsmith-runs/20261214T174247-8a2116-traces.png)

#### `20261214T175209-8087d1` (ok)

latencia 145.298 s · tokens 116595 · coste $0.069203 · claims 115 · rondas 4 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275ae-f384-72d0-bf9e-cf667d2a22bc)

**lista de traces (Latency/Tokens/Cost)** — [20261214T175209-8087d1-traces.png](./langsmith-runs/20261214T175209-8087d1-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T175209-8087d1](./langsmith-runs/20261214T175209-8087d1-traces.png)

#### `20261214T175515-fee7db` (ok)

latencia 139.993 s · tokens 118287 · coste $0.066362 · claims 105 · rondas 4 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275b1-caba-7213-b0fa-91955cf0c131)

**lista de traces (Latency/Tokens/Cost)** — [20261214T175515-fee7db-traces.png](./langsmith-runs/20261214T175515-fee7db-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T175515-fee7db](./langsmith-runs/20261214T175515-fee7db-traces.png)

#### `20261214T175809-644c1b` (ok)

latencia 164.352 s · tokens 118126 · coste $0.064648 · claims 100 · rondas 4 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275b4-71bc-7803-8dd2-1d5ec5e207d5)

**lista de traces (Latency/Tokens/Cost)** — [20261214T175809-644c1b-traces.png](./langsmith-runs/20261214T175809-644c1b-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T175809-644c1b](./langsmith-runs/20261214T175809-644c1b-traces.png)

#### `20261214T180137-db73f0` (ok)

latencia 192.568 s · tokens 139245 · coste $0.080209 · claims 127 · rondas 5 · [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a275b7-9fcd-7303-8413-32f6f60d228a)

**lista de traces (Latency/Tokens/Cost)** — [20261214T180137-db73f0-traces.png](./langsmith-runs/20261214T180137-db73f0-traces.png)

![lista de traces (Latency/Tokens/Cost) — 20261214T180137-db73f0](./langsmith-runs/20261214T180137-db73f0-traces.png)

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 9 intentos (ok: 8 · partial_other: 1).
- Registro por prueba y contexto canónico: `langsmith-runs/<run_id>.json` y `<run_id>-context.json` (totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM).
- Runner: [run-langsmith.cmd](./run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](./scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](./scripts/build-report.mjs).
