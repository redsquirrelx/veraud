# Pruebas del agente Architecture Context

Suite del agente `architecture_context` (workflow V1) con el modelo real. Las
pruebas se acumulan: cada invocación agrega un intento y nunca reescribe los
anteriores.

## Escenario

- `architecture_context` explora la documentación versionada de un repositorio y
  devuelve un `ArchitectureContextResult` (claims con evidencia, cobertura por
  categoría y categorías pendientes). No audita calidad.
- Entrada: `tests/agents/fixtures/parceldesk`; el runner prepara un checkout git
  temporal (solo lectura) y lo indexa en HEAD.
- Solo los `ok` entran en las tablas del informe. Los intentos cortados por límites del
  proveedor (`rate_limit`, `limit_exceeded`, `token_limit`) se descartan sin
  escribir artefactos.

## Datos técnicos

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell |
| Herramientas | Node `v26.12.1`, uv `0.13.5`, git `2.56.0` |
| Credenciales | `LLM_API_KEY` y `LANGSMITH_API_KEY` (+ endpoint/proyecto) en el `.env` de la raíz del repo |
| Modelo | `config/agents.yaml`: `google/gemini-3.1-flash-lite`, temperatura `0.2`, `max_tokens` 32000; 32000 de salida por llamada, timeout 300 s |
| Trazas | Proyecto `architecture-context-agent-tests` de LangSmith |

## Ejecución

```bat
:: Prueba completa del agente (acumulativa)
tests\agents\architecture-context\run-langsmith.cmd

:: Regenerar el informe
node tests\agents\architecture-context\scripts\build-report.mjs

:: Opcional: capturas de un intento registrado
node tests\agents\architecture-context\scripts\capture-langsmith-run.mjs --run-id <run_id> --trace-url <trace_url>

:: Opcional: documento de presentación (PDF con el informe y las capturas)
node tests\agents\architecture-context\scripts\build-presentation.mjs
```

El informe de las pruebas es Markdown (`artifacts/agent-tests-report.md`). Las
capturas de `captures/` no son artefactos de la prueba: solo alimentan la
presentación. El PDF de presentación es opcional: incluye el informe y esas
capturas, se escribe como `reports.pdf` junto a este README y requiere un
navegador Chromium instalado (Chrome, Edge o Chromium). Las capturas no ejecutan
al agente ni modifican el registro o el ledger.

## Salidas

[Informe Markdown](artifacts/agent-tests-report.md)

| Archivo | Contenido |
|---|---|
| `artifacts/langsmith-runs.jsonl` | Ledger acumulativo de intentos |
| `artifacts/langsmith-runs/<run_id>.json` | Métricas del intento |
| `artifacts/langsmith-runs/<run_id>-context.json` | Resultado canónico |
| `artifacts/langsmith-runs/<run_id>.log` | Consola del runner |
| `artifacts/agent-tests-report.md` | Informe estructurado de la suite |

Capturas (solo presentación, opcionales): `captures/<run_id>-*.png`.

Clasificación: `ok` si terminó `complete`; cuota → `rate_limit`; límites de
llamadas o tokens → `limit_exceeded`/`token_limit`; parcial → `partial_other`;
fallo → `failed_other`.

Runner: `scripts/run-langsmith-metrics.py` · informe: `scripts/build-report.mjs` ·
capturas: `scripts/capture-langsmith-run.mjs` · presentación:
`scripts/build-presentation.mjs`.
