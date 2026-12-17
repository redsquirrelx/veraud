# Pruebas del agente Testability Probe

Suite del agente `testability_probe` con modelo real, acumulativa y sin
sobrescribir ningún intento. Tiene dos modos: corridas reales trazadas en
LangSmith (artefactos en `artifacts/`) y una suite local determinista con LLM
simulado (`local-llm-simulado/`, sin red).

## Contexto

- Agente bajo prueba: `testability_probe` (`TestabilityProbeAgent`). Genera
  probes de testabilidad para los hallazgos de un audit de mantenibilidad y, si
  se permite ejecución local, los valida RED/GREEN. El LLM planifica, investiga,
  escribe, evalúa y repara cada probe.
- Entrada: `probe-input.json` (audit export convertido con
  `server.agents.testability_probe.audit_input.convert_audit_export`) y
  `architecture-context.json`, ambos en el fixture compartido
  `tests/agents/fixtures/polleria-best-audit/` (ver su `PROVENANCE.md`).
- Checkout auditado: `tests/agents/fixtures/polleria/polleria-b516646.zip`
  (fixture empaquetado y trackeado). El runner lo descomprime en un directorio
  temporal fijo y lo inicializa con un commit reproducible, así el snapshot no
  depende de la máquina.
- Validación local: deshabilitada por defecto (`environment_blocked`). Con
  `--allow-local-unsafe-execution` ejecuta los tests generados en una copia
  desechable del repo.
- Los intentos cortados por límites del proveedor se descartan sin escribir
  artefactos ni registrarse en el ledger. Solo los `ok` entran en la tabla final
  del informe.

## Entorno

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell |
| Herramientas | Node `v26.12.1`, uv `0.13.5` y git `2.56.0` del repo |
| Python | Entorno del proyecto vía uv (`agent-server/.venv`) |
| Credenciales | `LLM_API_KEY` y clave de LangSmith en `.env` (solo corridas reales) |
| Modelo | Perfil `dummy` de `config/agents.yaml` de esta suite (`google/gemini-3.1-flash-lite`, temperatura 1.0, max_tokens 4000, timeout 30 s) |
| Trazas | Proyecto `analyzer-agent` de LangSmith |

## Ejecución

| Comando | Qué hace |
|---|---|
| `tests\agents\testability-probe\run-langsmith.cmd` | Una corrida real; al terminar regenera el informe Markdown |
| `node tests\agents\testability-probe\scripts\build-report.mjs` | Regenera solo el Markdown desde el ledger |
| `node tests\agents\testability-probe\scripts\build-presentation.mjs` | Presentación opcional: PDF (`reports.pdf`) con el informe y las capturas de `captures/` |
| `node tests\agents\testability-probe\scripts\capture-langsmith-run.mjs --run-id <id> --trace-url <url>` | Capturas de la interfaz de LangSmith con Playwright (no toca el ledger) |
| `local-llm-simulado\run.cmd` | Suite determinista con LLM simulado: pytest + informe + verificación |

Opciones del runner real: `--findings`, `--architecture-context`, `--output`,
`--audit-id`, `--agent-config`, `--temperature`, `--no-install`,
`--allow-local-unsafe-execution`, `--reextract-run-id`.

## Resultados

Últimos resultados registrados: **5 corridas `ok` nuevas con modelo real**
(2026-12-17): latencia 175,8–742,0 s (p50 187,7 s), 410.078 tokens y $0,117716 en
total. El proveedor devolvió 429 en varias llamadas; el pacer reintentó y las
corridas terminaron `ok`, aunque algunas planificaron menos verificaciones de
las esperadas por esa cuota. Todas quedaron `environment_blocked` (ejecución
local deshabilitada). El ledger conserva además 4 corridas `ok` históricas del
formato anterior. Detalle por corrida y agregado en
[artifacts/agent-tests-report.md](artifacts/agent-tests-report.md) y presentación
en [reports.pdf](reports.pdf).

| Archivo | Contenido |
| --- | --- |
| `artifacts/langsmith-runs.jsonl` | Ledger acumulativo de intentos: run_id, clase, enlace al registro (nunca se reescribe) |
| `artifacts/langsmith-runs/<run_id>.json` | Registro del intento: resultado del agente, verificaciones, clasificación y totales de LangSmith |
| `artifacts/agent-tests-report.md` | Informe (generado por `scripts/build-report.mjs`) |
| `captures/*.png` | Capturas de Chrome de los traces en LangSmith (entrada de la presentación) |
| `reports.pdf` | Presentación opcional (generada por `scripts/build-presentation.mjs`) |
| `tests/agents/fixtures/polleria-best-audit/` | Probe input, contexto de arquitectura y audit export compartidos |
| `tests/agents/fixtures/polleria/` | Checkout empaquetado del repositorio auditado |
| `tests/agents/fixtures/verification-probe/` | Repo sintético, findings y respuestas del LLM simulado |
| `local-llm-simulado/` | Suite con LLM simulado y sus fuentes (no versionada) |

## Estructura

```
testability-probe/
├── README.md
├── run-langsmith.cmd               # corrida real + informe Markdown
├── config/agents.yaml              # perfil de modelo propio de la suite (dummy)
├── support/                        # checkout determinista y helpers del LLM simulado
├── scripts/                        # run-langsmith-metrics.py, build-report.mjs,
│                                   # build-presentation.mjs, capture-langsmith-run.mjs, capture-window.ps1
├── artifacts/                      # artefactos de las pruebas reales
│   ├── langsmith-runs.jsonl         # ledger acumulativo (sin sobrescribir)
│   ├── langsmith-runs/<run_id>.json
│   ├── probe/                      # salidas del agente
│   └── agent-tests-report.md        # informe (solo corridas ok con modelo real)
├── captures/                       # capturas opcionales para la presentación
├── reports.pdf                     # presentación opcional
├── .gitignore                      # excluye .langsmith-profile/ y local-llm-simulado/
└── local-llm-simulado/            # suite determinista con LLM simulado (no versionada)
    ├── run.cmd · runner/ · cases/ · config/ · scripts/
    ├── descriptions.json
    └── artifacts/                  # agents.json/log/junit/run.log (ignorado)
```

## Código y fuentes de los resultados

- **Código que genera estas pruebas:** `scripts/run-langsmith-metrics.py` (runner real; lo lanza `run-langsmith.cmd`), `scripts/build-report.mjs` (informe Markdown), `scripts/build-presentation.mjs` (PDF), `scripts/capture-langsmith-run.mjs` / `scripts/capture-window.ps1` (capturas) y `support/` (checkout determinista y helpers del LLM simulado). El agente y su CLI son código de producción en `agent-server/src/server/agents/testability_probe/`.
- **Suite simulada:** `local-llm-simulado/cases/` sobre `support/helpers.py`; la orquesta `node tests/agents/scripts/run-local-suite.mjs --suite ...`, compartido con finding-test-generation.
- **Fuentes de los resultados:** `artifacts/langsmith-runs.jsonl` (ledger) → `artifacts/langsmith-runs/<run_id>.json` (resumen y métricas de LangSmith), `captures/*.png` y el proyecto `analyzer-agent` en LangSmith (enlace `trace` de cada registro).
