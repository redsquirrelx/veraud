# tests/integration

Directorio canónico de los tests de integración de Veraud. Antes estaban repartidos entre `backend/src/tests/` (backend) y `tests/units/` (frontend y agent-server, adonde la copia inicial de units los había barrido a todos); ahora están organizados por aplicación y categoría funcional, con el mismo andamiaje que `tests/units/`.

## Escenario

- Tres suites de integración: `backend/`, `frontend/` y `agent-server/`, cada una organizada por categoría funcional.
- El catálogo es el histórico de `integration-tests.ps1` (raíz del repo, ya absorbido por este runner) más dos archivos de backend que ese script no alcanzaba: `projects.integration.test.ts` y `ai-providers.integration.test.ts`. Total: 54 archivos.
- El runner canónico ejecuta las suites con su runner nativo y publica los artefactos de la corrida en esta misma carpeta.
- Los tests importan el código fuente desde `backend/src`, `frontend/src` y `agent-server/src`; esos directorios **no** se mueven. Los helpers de backend permanecen en `backend/src/tests/helpers/`.
- Frontend y agent-server se extrajeron de `tests/units/` sin duplicar. Los imports cruzados que quedan entre suites (p. ej. `architecture.*` desde un test de integración, o el plugin `reporting.test_audits` desde unitarios) se resuelven con el `sys.path` de ambos `conftest.py`/`vite.config.ts`: cada suite prioriza sus propios módulos.

## Datos técnicos

### Estructura

```
integration/
├── run.cmd                    # entrada única: bootstrap -> run-and-report + capturas WT
├── runner/bootstrap.ps1       # valida versiones fijadas y ejecuta desde la raíz del repo
├── backend/{project,quality-audit,agent-execution,task,security,config,infrastructure}/
├── frontend/{features,pages,audit-monitor,infrastructure}/
├── agent-server/{reporting,http,pipeline,verification_suite,project_analysis}/
├── scripts/
│   ├── copy-integration-tests.mjs  # bootstrap idempotente; clasificación y reescritura de imports
│   ├── run-integration-tests.mjs   # ejecuta todo, escribe JSON + capturas de terminal
│   ├── build-report.mjs            # JSON -> Markdown -> PDF (Playwright de tests/black-box)
│   ├── capture-wt-runs.ps1         # ejecuta las 3 suites en Windows Terminal real y captura PNG
│   └── run-and-report.mjs          # ejecuta + informa + verifica (--with-captures)
├── categories.json            # manifiesto original -> destino/categoría (marca los tolerados)
├── integration-tests-report.md / .pdf # informe final
├── <app>.json                 # resultado por test (backend/frontend/agent-server)
├── <app>.log                  # salida de terminal de la suite
├── <app>.junit.xml / frontend-results.json   # resultado crudo del runner
├── <app>-screenshot.png / <app>-metadata.json # captura real de WT
├── summary-all.png            # única imagen con las tres capturas
├── run.log
├── INTEGRATION_TEST_REPORT.md # informe histórico (2026-11-18), previo a la mudanza
└── history/<timestamp>/{summary.json, <app>.log.gz}
```

Los nombres de categoría de `agent-server` usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

### Ejecución

```sh
tests\integration\run.cmd                       # todo: suites + informe + verificación + capturas WT
tests\integration\run.cmd --only=backend        # argumentos reenviados
node tests/integration/scripts/run-integration-tests.mjs
node tests/integration/scripts/run-integration-tests.mjs --only=agent-server
node tests/integration/scripts/run-and-report.mjs --verify
node tests/integration/scripts/build-report.mjs
powershell -ExecutionPolicy Bypass -File tests\integration\scripts\capture-wt-runs.ps1
node tests/integration/scripts/copy-integration-tests.mjs --dry-run          # ver qué incorporaría
```

Cada suite se ejecuta con su runner nativo (node:test/JUnit, vitest/JSON, pytest/JUnit), se muestra en terminal y se captura en `<app>.log`. El resultado por test se escribe en `<app>.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `history/` y conserva los logs comprimidos. Todos los artefactos principales están directamente en esta carpeta, sin subcarpetas intermedias.

`capture-wt-runs.ps1` abre una ventana real de `wt.exe` por suite, ejecuta el comando crudo (`node --import tsx`, `node vitest.mjs`, `uv ... pytest`) y toma una captura PNG final con `PrintWindow(PW_RENDERFULLCONTENT)` **sin enfocar ni minimizar** la ventana. Guarda `<app>-screenshot.png`, `<app>-metadata.json` y un `summary-all.png` con las tres capturas apiladas, todos en esta carpeta. No genera las imágenes a partir de los logs.

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio (y desde `tests/units/frontend`) y `backend` recibe `NODE_PATH` apuntando a su `node_modules`.

### Fallos tolerados

Tres archivos de backend tienen fallos preexistentes documentados y se ejecutan igual, pero se reportan aparte (`tolerated` en `backend.json` y sección propia en el informe) y **no cuentan** en el resumen ni en el código de salida: `project-sync.integration.test.ts`, `agent-token-persistence.integration.test.ts` y `project-architecture-live.integration.test.ts`. Si alguno empieza a pasar, el runner lo avisa para retirarlo de la lista `BACKEND_TOLERATED` en `run-integration-tests.mjs`. El resto de fallos sí cuenta, como en units.

## Salidas

Última ejecución registrada en esta carpeta (2026-12-10T02:02:04Z):
**358 tests · 356 passed (99,4 %) · 1 failed · 1 skipped**, según
[integration-tests-report.md](integration-tests-report.md). Aparte corren los tolerados de backend: 8 tests (5 passed, 3 failed).

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON |
|---|---:|---:|---:|---:|---:|---|---|
| backend | 104 | 104 | 0 | 0 | 191,3 | [backend.log](backend.log) | [backend.json](backend.json) |
| frontend | 158 | 158 | 0 | 0 | 32,7 | [frontend.log](frontend.log) | [frontend.json](frontend.json) |
| agent-server | 96 | 94 | 1 | 1 | 52,7 | [agent-server.log](agent-server.log) | [agent-server.json](agent-server.json) |

El único fallo contado es `test_verification_suite_http_lifecycle` (agent-server), preexistente: el mismo test ya fallaba en la corrida de units del 2026-12-05. El skipped es `test_extract_real_veraud_repository` (graphify), que requiere el repositorio real.

Artefactos publicados de esa corrida:

- [integration-tests-report.md](integration-tests-report.md) y
  [integration-tests-report.pdf](integration-tests-report.pdf): informe final con el resultado
  de cada test.
- `backend.json`, `frontend.json` y `agent-server.json`: resultado por test.
- `backend.junit.xml`, `agent-server.junit.xml` y
  [frontend-results.json](frontend-results.json): resultado crudo del runner.
- `backend.log`, `frontend.log`, `agent-server.log` y [run.log](run.log):
  salida de terminal de cada suite y línea de tiempo de las corridas.
- `backend-screenshot.png`, `frontend-screenshot.png` y
  `agent-server-screenshot.png`, con sus `*-metadata.json`: capturas reales de
  Windows Terminal por suite.
- [summary-all.png](summary-all.png): única imagen con las tres capturas.
- `history/<timestamp>/`: resumen y logs comprimidos de corridas anteriores,
  conservados por el runner antes de sobrescribir.
- [categories.json](categories.json): manifiesto de clasificación original →
  destino/categoría.
- [INTEGRATION_TEST_REPORT.md](INTEGRATION_TEST_REPORT.md): informe histórico
  del 2026-11-18 (línea base y fallos conocidos), previo a esta mudanza.
