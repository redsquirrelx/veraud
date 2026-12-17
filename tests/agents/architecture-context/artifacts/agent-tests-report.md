# Informe de pruebas del architecture context — Veraud

Agente `architecture_context` (workflow V1) sobre el fixture parceldesk, con modelo real y trazas en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus m?tricas por corrida y el agregado al final.

## Índice

- [Agentes bajo prueba](#agentes-bajo-prueba)
- [Configuración del modelo y de la prueba](#configuracion-del-modelo-y-de-la-prueba)
- [Corridas registradas](#corridas-registradas)
- [Resultados agregados](#resultados-agregados)
- [Fuentes](#fuentes)

## Agentes bajo prueba

| agente (`agent_type`) | ejecución | qué hace |
| --- | --- | --- |
| `architecture_context` | `run_architecture_context.py --workflow v1` | Explora la documentación versionada de un repositorio y devuelve un `ArchitectureContextResult`: claims con evidencia, cobertura por categoría y categorías pendientes. No audita calidad ni lanza audits. |

## Configuración del modelo y de la prueba

| campo | valor | fuente |
| --- | --- | --- |
| Modelo | google/gemini-3.1-flash-lite | `model` en cada registro |
| Perfil de modelo | `architecture_context` de `config/agents.yaml` de esta suite | `scripts/run-langsmith-metrics.py` |
| Proyecto LangSmith | `architecture-context-agent-tests` | `scripts/run-langsmith-metrics.py` |
| Repositorio | fixture parceldesk en `7f2bbaa0e805222592c79e3f131dd6ea07bda2b8` | `tests/agents/fixtures/parceldesk` (checkout git temporal) |
| Presupuestos | budgets_enabled=false (política de `agent-server/launch.json`) | `runner_config`/`budgets` en cada registro |
| Topes configurados | max_output_tokens_per_call=32000, timeout_seconds=300, max_model_calls_config=16, max_total_tokens_config=100000 | `runner_config` en cada registro |
| Workflow | V1 (`--workflow v1`) | cada registro |

## Corridas registradas

| run_id | latencia (s) | tokens | coste ($) | claims | rondas | trace |
| --- | --- | --- | --- | --- | --- | --- |
| 20261217T094138-4ad020 | 162.709 | 200990 | 0.089819 | 115 | 3 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a28360-f212-7f50-8929-8a3dea881caf) |
| 20261217T100851-7a370f | 199.088 | 217589 | 0.100757 | 129 | 3 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a28379-db9f-7fa2-9ba5-6da8752ebac6) |
| 20261217T101242-7852ac | 135.139 | 202633 | 0.091369 | 107 | 3 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a2837d-6397-70f3-a50d-c455818d0573) |
| 20261217T101529-572013 | 134.488 | 196036 | 0.076707 | 91 | 3 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a2837f-ef0b-7612-8d7f-df51e2416070) |
| 20261217T102246-6cdf7d | 146.631 | 198536 | 0.087096 | 99 | 3 | [trace](https://smith.langchain.com/projects/20ed5464-3fe8-4855-8537-7c536e6e17db/runs/01a28386-9971-7110-a3aa-ba4acfe5ebcb) |

## Resultados agregados

Agregado de las corridas `ok` con modelo real (al final del informe; el detalle por corrida est? arriba).

| métrica | valor |
| --- | --- |
| Latencia de las ok (s) | p50 146.631 · p95 199.088 · máx 199.088 |
| Tokens totales de las ok | 1015784 |
| Coste total de las ok ($) | 0.445748 |
| Claims por prueba ok | 91–129 |
| Dispersión de claims (consistencia) | min 91 · máx 129 · media 108.2 · desvío 14.7 |
| Solape de claims entre corridas (Jaccard) | media 0.334 · mín 0.227 · máx 0.500 (10 pares) |
| Rondas de retrieval | min 3 · máx 3 · media 3.0 · desvío 0.0 |
| Documentos consultados por corrida | 11, 12, 7 |

Cobertura por categoría en las corridas `ok`:

| categoría | corridas ok que la cubren (de 5) |
| --- | --- |
| architectural_style | 5 |
| components | 5 |
| responsibilities | 5 |
| constraints | 5 |
| relationships | 4 |
| architectural_decisions | 4 |
| interfaces_and_contracts | 4 |

## Fuentes

- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — 6 intentos (ok: 5 · partial_other: 1).
- Registro por prueba y contexto canónico: `langsmith-runs/<run_id>.json` y `<run_id>-context.json` (totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM).
- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).
- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs).
