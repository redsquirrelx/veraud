# Pruebas de Maintainability V2

Suite de la jerarquía Maintainability V2 (manager → tres coordinadores → seis
investigadores) centrada en las corridas con modelo real y sus métricas de
LangSmith. La suite con LLM simulado vive aparte, en una carpeta local no
versionada.

## Contexto

- Sistema bajo prueba: el agente `maintainability_manager` y su jerarquía V2.
- Las corridas reales ejecutan la jerarquía completa sobre el fixture
  parceldesk y se trazan en LangSmith; cada intento se acumula y el informe solo
  muestra los `ok` con latencia, tokens y coste.
- Los generadores de verificación y el agente de contexto de arquitectura tienen
  sus propias suites (`../finding-test-generation/`, `../testability-probe/` y
  `../architecture-context/`), con sus propios ledgers e informes.
- La suite con LLM simulado (47 tests de pytest, sin red) se conserva en
  `local-llm-simulado/` para uso local; no está versionada.

## Entorno

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell |
| Herramientas | Node `v26.12.1`, uv `0.13.5` y git `2.56.0` del repo |
| Python | Entorno del proyecto vía uv (`agent-server/.venv`) |
| Credenciales | `LLM_API_KEY` y clave de LangSmith en `agent-server/.env` |
| Modelo | Perfil `dummy` de `agent-server/config/dev-agents.yaml` (`google/gemini-3.1-flash-lite`) |
| Presupuestos | Política de `agent-server/launch.json` (`budgets_enabled=false`), 32000 tokens de salida por llamada |
| Trazas | Proyecto `maintainability-agent-tests` de LangSmith |
| Fixture | Copia empaquetada de **parceldesk** en `fixtures/parceldesk/` (ver `fixtures/PROVENANCE.md`) y su `architecture_context.json` empaquetado |
| Capturas | Chrome con sesión en LangSmith; el PDF usa el Chromium de Playwright de `e2e/` |

## Ejecución

| Comando | Qué hace |
|---|---|
| `tests\agents\maintainability\run-langsmith.cmd` | Una corrida de la jerarquía con modelo real; al terminar regenera el informe |
| `node tests\agents\maintainability\scripts\build-report.mjs` | Regenera el informe desde el ledger |
| `node tests\agents\maintainability\scripts\capture-langsmith-run.mjs --run-id <run_id> --trace-url <trace_url>` | Capturas de la interfaz de LangSmith |
| `local-llm-simulado\run.cmd` | (Opcional, local) suite con LLM simulado: pytest + captura WT |

## Resultados

Última tanda registrada: **7 corridas `ok` con modelo real** (el resto de
intentos del ledger quedan fuera del informe). Detalle por corrida, capturas y
agregado en [agent-tests-report.md](agent-tests-report.md) y
[agent-tests-report.pdf](agent-tests-report.pdf).

| Archivo | Contenido |
| --- | --- |
| `langsmith-runs.jsonl` | Ledger acumulativo de intentos: run_id, clase, enlace al registro (nunca se reescribe) |
| `langsmith-runs/<run_id>.json` | Registro del intento: resumen del manager, clasificación y totales de LangSmith |
| `langsmith-runs/*.png` | Capturas de Chrome de los traces en LangSmith |
| `agent-tests-report.md` / `.pdf` | Informe (generado por `scripts/build-report.mjs`) |
| `fixtures/` | Repositorio parceldesk empaquetado + contexto de arquitectura |
| `local-llm-simulado/` | Suite con LLM simulado, fuera de versionado (`.gitignore`) |

## Estructura

```
maintainability/
├── README.md
├── run-langsmith.cmd               # corrida real + informe
├── support/                        # helpers del runner real (checkout y contexto empaquetado)
├── fixtures/                       # parceldesk empaquetado + architecture_context + PROVENANCE.md
├── scripts/                        # build-report.mjs, run-langsmith-metrics.py, capture-window.ps1, capture-langsmith-run.mjs
├── langsmith-runs.jsonl            # ledger acumulativo (sin sobrescribir)
├── langsmith-runs/<run_id>.json (+ capturas .png)
├── agent-tests-report.md / .pdf    # informe (solo corridas ok con modelo real)
├── .gitignore                      # excluye local-llm-simulado/
└── local-llm-simulado/             # suite con LLM simulado (no versionada)
    ├── run.cmd
    ├── cases/ · config/ · runner/ · scripts/
    └── agents.json / agents.log / agents.junit.xml / capturas WT
```

## Código y fuentes de los resultados

- **Código que genera estas pruebas:** `scripts/run-langsmith-metrics.py` (runner real; lo lanza `run-langsmith.cmd`), `scripts/build-report.mjs` (genera el informe) y `scripts/capture-window.ps1` / `scripts/capture-langsmith-run.mjs` (capturas); `support/` contiene los helpers del runner (checkout y contexto empaquetado). `run-langsmith.cmd` también ejecuta `../scripts/clean-artifact-paths.py`, que sanea rutas personales y nombres largos de los artefactos ya generados.
- **Fuentes de los resultados:** `langsmith-runs.jsonl` (ledger) → `langsmith-runs/<run_id>.json` (resumen del manager, clasificación y totales de LangSmith), `langsmith-runs/*.png` (capturas) y el proyecto `maintainability-agent-tests` en LangSmith (enlace `trace` de cada registro). El fixture y su contexto salen de `fixtures/`.
