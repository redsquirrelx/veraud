# Pruebas de Maintainability V2

Suite de la jerarquía Maintainability V2 (manager → tres coordinadores → seis
investigadores). Tiene dos modos: corridas con modelo real trazadas en LangSmith
(artefactos acumulativos en `artifacts/`) y una suite local determinista con LLM
simulado (`local-llm-simulado/`, sin red).

## Contexto

- Sistema bajo prueba: el agente `maintainability_manager` y su jerarquía V2.
- Las corridas reales ejecutan la jerarquía completa sobre el fixture
  parceldesk y se trazan en LangSmith; cada intento se acumula y el informe solo
  muestra los `ok` con latencia, tokens y coste. Los intentos cortados por
  límites del proveedor (`rate_limit`, `limit_exceeded`, `token_limit`) se
  descartan sin escribir artefactos ni registrarse en el ledger.
- Los generadores de verificación y el agente de contexto de arquitectura tienen
  sus propias suites (`../finding-test-generation/`, `../testability-probe/` y
  `../architecture-context/`), con sus propios ledgers e informes.
- La suite con LLM simulado (47 tests de pytest, sin red) vive en
  `local-llm-simulado/`, no versionada (ignorada por git); sus salidas van a
  `local-llm-simulado/artifacts/`.

## Entorno

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell |
| Herramientas | Node `v26.12.1`, uv `0.13.5` y git `2.56.0` del repo |
| Python | Entorno del proyecto vía uv (`agent-server/.venv`) |
| Credenciales | `LLM_API_KEY` y clave de LangSmith en `agent-server/.env` (solo corridas reales) |
| Modelo | Perfil `dummy` de `config/agents.yaml` de esta suite (`google/gemini-3.1-flash-lite`, temperatura 1.0, max_tokens 32000, timeout 300 s) |
| Presupuestos | Política de `agent-server/launch.json` (`budgets_enabled=false`), 32000 tokens de salida por llamada |
| Trazas | Proyecto `maintainability-agent-tests` de LangSmith |
| Fixture | `parceldesk` compartido en `tests/agents/fixtures/parceldesk/` (ver `tests/agents/fixtures/PROVENANCE-parceldesk.md`) y su `architecture_context.json` empaquetado |
| Capturas | Chrome con sesión en LangSmith (PrintWindow o Playwright); la presentación usa el Chromium del sistema |

## Ejecución

| Comando | Qué hace |
|---|---|
| `tests\agents\maintainability\run-langsmith.cmd` | Una corrida de la jerarquía con modelo real; al terminar sanea artefactos y regenera el informe Markdown |
| `node tests\agents\maintainability\scripts\build-report.mjs` | Regenera solo el Markdown desde el ledger |
| `node tests\agents\maintainability\scripts\capture-langsmith-run.mjs --run-id <run_id> --trace-url <trace_url>` | Capturas de la interfaz de LangSmith en `captures/` (no toca el ledger) |
| `node tests\agents\maintainability\scripts\build-presentation.mjs` | Presentación opcional: PDF (`reports.pdf`) con el informe y las capturas |
| `local-llm-simulado\run.cmd` | Suite determinista con LLM simulado: pytest + verificación + captura opcional de Windows Terminal |

## Resultados

Últimos resultados registrados: **2 corridas `ok` con modelo real**. Los
intentos cortados por límites del proveedor se descartan sin registrarse. Detalle
por corrida y agregado en [artifacts/agent-tests-report.md](artifacts/agent-tests-report.md)
y presentación en [reports.pdf](reports.pdf).

| Archivo | Contenido |
| --- | --- |
| `artifacts/langsmith-runs.jsonl` | Ledger acumulativo de intentos: run_id, clase, enlace al registro (nunca se reescribe) |
| `artifacts/langsmith-runs/<run_id>.json` | Registro del intento: resumen del manager, clasificación y totales de LangSmith |
| `artifacts/agent-tests-report.md` | Informe (generado por `scripts/build-report.mjs`) |
| `captures/*.png` | Capturas de Chrome de los traces en LangSmith (entrada de la presentación) |
| `reports.pdf` | Presentación opcional (generada por `scripts/build-presentation.mjs`) |
| `tests/agents/fixtures/parceldesk/` | Repositorio parceldesk compartido + contexto de arquitectura |
| `local-llm-simulado/` | Suite con LLM simulado y sus fuentes (no versionada) |
| `local-llm-simulado/artifacts/` | Salidas de la suite simulada (ignoradas por git) |

## Estructura

```
maintainability/
├── README.md
├── run-langsmith.cmd               # corrida real + informe Markdown
├── config/agents.yaml              # perfil de modelo propio de la suite (dummy)
├── support/                        # helpers del runner real (checkout y contexto empaquetado)
├── scripts/                        # run-langsmith-metrics.py, build-report.mjs,
│                                   # build-presentation.mjs, capture-langsmith-run.mjs, capture-window.ps1
├── artifacts/                      # artefactos de las pruebas reales
│   ├── langsmith-runs.jsonl         # ledger acumulativo (sin sobrescribir)
│   ├── langsmith-runs/<run_id>.json
│   └── agent-tests-report.md        # informe (solo corridas ok con modelo real)
├── captures/                       # capturas opcionales para la presentación
├── reports.pdf                     # presentación opcional
├── .gitignore                      # excluye .langsmith-profile/ y local-llm-simulado/
└── local-llm-simulado/            # suite determinista con LLM simulado (no versionada)
    ├── run.cmd
    ├── cases/ · config/ · runner/ · scripts/
    ├── descriptions.json
    └── artifacts/                  # agents.json/log/junit/capturas (ignorado)
```

## Código y fuentes de los resultados

- **Código que genera estas pruebas:** `scripts/run-langsmith-metrics.py` (runner real; lo lanza `run-langsmith.cmd`), `scripts/build-report.mjs` (informe Markdown), `scripts/build-presentation.mjs` (PDF), `scripts/capture-langsmith-run.mjs` / `scripts/capture-window.ps1` (capturas) y `support/` (helpers del runner: checkout y contexto empaquetado). `run-langsmith.cmd` también ejecuta `../scripts/clean-artifact-paths.py`, que sanea rutas personales y nombres largos de los artefactos ya generados.
- **Suite simulada:** `local-llm-simulado/cases/` con `support/helpers.py` y `support/agent_context.py` (modelo scriptado, sin proveedor); la orquesta `local-llm-simulado/scripts/run-and-report.mjs`.
- **Fuentes de los resultados:** `artifacts/langsmith-runs.jsonl` (ledger) → `artifacts/langsmith-runs/<run_id>.json` (resumen del manager, clasificación y totales de LangSmith), `captures/*.png` y el proyecto `maintainability-agent-tests` en LangSmith (enlace `trace` de cada registro). El fixture y su contexto salen de `tests/agents/fixtures/`.
