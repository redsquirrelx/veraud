# Pruebas del agente Architecture Context

Suite del agente `architecture_context`: explora la documentación versionada de un
repositorio con el modelo real y acumula sus métricas y trazas de LangSmith sin
sobrescribir ningún intento.

## Contexto

- Agente bajo prueba: `architecture_context` (workflow V2,
  `run_architecture_context.py --workflow v2`). No es una auditoría de calidad:
  devuelve un `ArchitectureContextResult` con claims y evidencia, cobertura por
  categoría y categorías pendientes; no lanza audits.
- Repositorio: el mismo fixture **parceldesk** de las pruebas de
  maintainability, `agent-server/examples/testisolation/parceldesk-01/repository`,
  en su commit HEAD y solo lectura.
- Cada invocación es una prueba completa del agente; los resultados se acumulan
  y solo los `ok` entran en la tabla final del informe.
- Suite separada de `tests/agents/maintainability/`: no comparte helpers de tests,
  solo el fixture del repositorio.

## Entorno

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell |
| Herramientas | Node `v26.12.1`, uv `0.13.5` y git `2.56.0` del repo (mismas versiones que las demás suites de `tests/agents/`) |
| Python | Entorno del proyecto vía uv (`agent-server/.venv`) |
| Credenciales | `LLM_API_KEY` y clave de LangSmith en `agent-server/.env` |
| Modelo | Perfil `architecture_context` de `agent-server/config/dev-agents.yaml` (`google/gemini-3.1-flash-lite`), 32000 tokens de salida por llamada, timeout 300 s, presupuestos según `agent-server/launch.json` (`budgets_enabled=false`) |
| Trazas | Proyecto `architecture-context-agent-tests` de LangSmith |
| Capturas | Chrome con sesión en LangSmith, vía `tests/agents/maintainability/scripts/capture-window.ps1` |

## Ejecución

```bat
:: Una prueba completa del agente (acumulativa)
tests\agents\architecture-context\run-langsmith.cmd

:: Regenerar el informe propio desde el ledger
node tests\agents\architecture-context\scripts\build-report.mjs
```

`run-langsmith.cmd` acepta los argumentos del runner (por ejemplo
`--ingest-timeout` para esperar más a la ingesta de LangSmith). Cada invocación
crea su `run_id` y nunca reescribe un intento anterior.

## Resultados

Última tanda registrada (2026-12-14): **8 ok de 9 intentos** (`partial_other: 1`),
con p50 164,4 s · p95 192,6 s, 960.687 tokens y $0,548184 en las `ok`, y entre 93
y 127 claims por prueba `ok`. Detalle completo en
[agent-tests-report.md](agent-tests-report.md) y [.pdf](agent-tests-report.pdf).

| Archivo | Contenido |
| --- | --- |
| `langsmith-runs.jsonl` | Ledger de intentos: run_id, clase, enlace al registro (nunca se reescribe) |
| `langsmith-runs/<run_id>.json` | Métricas del intento: resumen del agente, uso del modelo, presupuestos, modelo y totales de LangSmith |
| `langsmith-runs/<run_id>-context.json` | Resultado canónico `ArchitectureContextResult` de esa ejecución |
| `langsmith-runs/<run_id>.log` | Consola completa del runner para ese intento |
| `langsmith-runs/*.png` | Capturas de Chrome: lista del proyecto y detalle de cada trace |
| `agent-tests-report.md` / `.pdf` | Informe propio de la suite (generado por `scripts/build-report.mjs`) |

Clasificación: `ok` si la ejecución terminó `complete`; marcadores duros de
cuota (`429`/`quota_exhausted`) → `rate_limit`; límites de llamadas o tokens →
`limit_exceeded`/`token_limit`; parcial sin marcadores duros → `partial_other`;
fallo → `failed_other`.

## Código y fuentes de los resultados

- **Código que genera estas pruebas:** `scripts/run-langsmith-metrics.py` (runner; lo lanza `run-langsmith.cmd`) y `scripts/build-report.mjs` (genera el informe). El agente y el runner del CLI son código de producción en `agent-server/src/server/agents/architecture_context/` y `agent-server/src/server/run_architecture_context.py`. `run-langsmith.cmd` también ejecuta `../scripts/clean-artifact-paths.py`, que sanea rutas personales y nombres largos de los artefactos ya generados.
- **Fuentes de los resultados:** `langsmith-runs.jsonl` (ledger) → `langsmith-runs/<run_id>.json` (métricas y totales de LangSmith), `langsmith-runs/<run_id>-context.json` (salida canónica), `langsmith-runs/<run_id>.log` (consola), `langsmith-runs/langsmith-traces.json` (índice de traces) y `langsmith-runs/*.png` (capturas).
