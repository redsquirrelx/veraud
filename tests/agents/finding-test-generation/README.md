# Pruebas del agente Finding Test Generation

Suite del agente `finding_test_generation` con modelo real, acumulativa y sin
sobrescribir ningún intento.

## Contexto

- Agente bajo prueba: `finding_test_generation` (`FindingTestGenerationAgent`).
  Convierte un audit export de mantenibilidad en una suite portable de tests de
  verificación (`.tallercito`): el LLM selecciona la regla y sus parámetros, y
  las plantillas deterministas escriben los tests. Nunca escribe ni repara
  código del repositorio auditado y no modifica el checkout.
- Entrada: el mejor output de mantenibilidad guardado (Polleria, 32
  hallazgos), en el fixture compartido `tests/agents/fixtures/polleria-best-audit/`
  (ver su `PROVENANCE.md`).
- Validación local: deshabilitada por defecto; la suite se empaqueta sin ejecutar
  los tests generados y queda `environment_blocked`. Con
  `--allow-local-unsafe-execution` se ejecuta en una copia desechable del repo.
- Los resultados se acumulan y solo los `ok` entran en la tabla final del informe.

## Entorno

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell |
| Herramientas | Node `v26.12.1`, uv `0.13.5` y git `2.56.0` del repo |
| Python | Entorno del proyecto vía uv (`agent-server/.venv`) |
| Credenciales | `LLM_API_KEY` y clave de LangSmith en `agent-server/.env` |
| Modelo | Perfil `dummy` de `agent-server/config/dev-agents.yaml` (`google/gemini-3.1-flash-lite`) |
| Trazas | Proyecto `analyzer-agent` de LangSmith |
| Repositorio auditado | [Cesar-Sanchez-sof/Polleria](https://github.com/Cesar-Sanchez-sof/Polleria) (checkout local para ejecutar) |
| Capturas | Chrome con sesión en LangSmith, vía `../maintainability/scripts/capture-window.ps1` |

## Ejecución

```bat
:: Una corrida completa del agente (acumulativa)
tests\agents\finding-test-generation\run-langsmith.cmd

:: Validar rutas y argv sin ejecutar el agente
uv run --directory agent-server python ../tests/agents/finding-test-generation/scripts/run-langsmith-metrics.py --dry-run

:: Regenerar el informe propio desde el ledger
node tests\agents\finding-test-generation\scripts\build-report.mjs
```

Opciones del runner: `--findings`, `--repo`, `--output`, `--llm {provider,none}`,
`--agent-config`, `--temperature`, `--allow-local-unsafe-execution`.

## Resultados

Última tanda registrada (2026-12-16): **4 ok con modelo real de 14 intentos**
(p50 215,2 s · 1.900.611 tokens · $0,55022 en total · 32 specs por corrida).
Los 9 intentos restantes con modelo real son
`failed_other`: el proveedor devolvió `503 UNAVAILABLE` o `429 RESOURCE_EXHAUSTED`
durante la selección de regla y el agente abortó al quedarse `rule_kind=None`
(no reintenta). Hay además una corrida `ok` sin LLM (`--llm none`,
planificación determinista, 4 specs) que se conserva en el ledger pero **no se
muestra** ni entra en los agregados por no ser comparable con el modelo real.
Detalle en [agent-tests-report.md](agent-tests-report.md) y [.pdf](agent-tests-report.pdf).

| Archivo | Contenido |
| --- | --- |
| `langsmith-runs.jsonl` | Ledger de intentos: run_id, clase, suite, validación (nunca se reescribe) |
| `langsmith-runs/<run_id>.json` | Registro del intento: resultado del agente, specs, validación, tokens LLM y capturas |
| `langsmith-runs/*.png` | Capturas de Chrome de los traces en LangSmith |
| `artifacts/ftg/` | Salidas del agente (suites, manifests, logs de generación) |
| `agent-tests-report.md` / `.pdf` | Informe propio de la suite (generado por `scripts/build-report.mjs`) |

## Código y fuentes de los resultados

- **Código que genera estas pruebas:** `scripts/run-langsmith-metrics.py` (runner; lo lanza `run-langsmith.cmd`) y `scripts/build-report.mjs` (genera el informe). El agente y su CLI son código de producción en `agent-server/src/server/agents/finding_test_generation/`. `run-langsmith.cmd` también ejecuta `../scripts/clean-artifact-paths.py`, que sanea rutas personales y nombres largos de los artefactos ya generados.
- **Fuentes de los resultados:** `langsmith-runs.jsonl` (ledger) → `langsmith-runs/<run_id>.json` (registro), `langsmith-runs/*.png` (capturas de LangSmith) y, por intento, `artifacts/ftg/result-batch-*.json` (salida JSON del CLI), `artifacts/ftg/attempt-*.log` (stderr) y `artifacts/ftg/logs/*generation-log.jsonl`; las suites generadas están en `artifacts/ftg/finding-test-*/`.
