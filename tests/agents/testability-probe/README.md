# Pruebas del agente Testability Probe

Suite del agente `testability_probe` con modelo real, acumulativa y sin
sobrescribir ningún intento.

## Contexto

- Agente bajo prueba: `testability_probe` (`TestabilityProbeAgent`). Genera
  probes de testabilidad para los hallazgos de un audit de mantenibilidad y, si
  se permite ejecución local, los valida RED/GREEN. El LLM planifica y escribe
  cada probe.
- Entrada: `probe-input.json` (audit export convertido con
  `server.agents.testability_probe.audit_input.convert_audit_export`) y
  `architecture-context.json`, ambos en el fixture compartido
  `tests/agents/fixtures/polleria-best-audit/` (ver su `PROVENANCE.md`).
- Validación local: deshabilitada por defecto (`environment_blocked`). Con
  `--allow-local-unsafe-execution` ejecuta los tests generados en una copia
  desechable del repo.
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
tests\agents\testability-probe\run-langsmith.cmd

:: Validar rutas y argv sin ejecutar el agente
uv run --directory agent-server python ../tests/agents/testability-probe/scripts/run-langsmith-metrics.py --dry-run

:: Regenerar el informe propio desde el ledger
node tests\agents\testability-probe\scripts\build-report.mjs
```

Opciones del runner: `--findings`, `--repo`, `--architecture-context`,
`--output`, `--agent-config`, `--temperature`, `--install`,
`--allow-local-unsafe-execution`.

## Resultados

Última tanda registrada (2026-12-14): **4 ok de 4 intentos** (100 %). Cada `ok`
generó entre 32 y 35 verificaciones; todas quedaron `environment_blocked` porque
la ejecución local no está habilitada, así que no hay validación RED/GREEN en
estas corridas. Detalle en [agent-tests-report.md](agent-tests-report.md) y
[.pdf](agent-tests-report.pdf).

| Archivo | Contenido |
| --- | --- |
| `langsmith-runs.jsonl` | Ledger de intentos: run_id, clase, suite, validación (nunca se reescribe) |
| `langsmith-runs/<run_id>.json` | Registro del intento: resultado del agente, verificaciones, validación, tokens LLM y capturas |
| `langsmith-runs/*.png` | Capturas de Chrome de los traces en LangSmith |
| `artifacts/probe/` | Salidas del agente (candidatos, planes, tests generados, logs de ejecución) |
| `agent-tests-report.md` / `.pdf` | Informe propio de la suite (generado por `scripts/build-report.mjs`) |

## Código y fuentes de los resultados

- **Código que genera estas pruebas:** `scripts/run-langsmith-metrics.py` (runner; lo lanza `run-langsmith.cmd`) y `scripts/build-report.mjs` (genera el informe). El agente y su CLI son código de producción en `agent-server/src/server/agents/testability_probe/`. `run-langsmith.cmd` también ejecuta `../scripts/clean-artifact-paths.py`, que sanea rutas personales y nombres largos de los artefactos ya generados.
- **Fuentes de los resultados:** `langsmith-runs.jsonl` (ledger) → `langsmith-runs/<run_id>.json` (registro), `langsmith-runs/*.png` (capturas de LangSmith) y, por intento, `artifacts/probe/result-batch-*.json` (salida JSON del CLI), `artifacts/probe/attempt-*.log` (stderr), `artifacts/probe/logs/*execution-log.jsonl` (ejecución de cada probe), `artifacts/probe/plans.json` y `candidates.json`; las suites están en `artifacts/probe/testability-probe-*/`.
