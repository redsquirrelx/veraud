# tests/units

Directorio canónico de los tests unitarios de Veraud. Antes estaban repartidos en `backend/src/`, `frontend/src/` y `agent-server/tests/`; ahora están organizados por aplicación y categoría funcional.

## Escenario

- Tres suites unitarias: `backend/`, `frontend/` y `agent-server/`, cada una
  organizada por categoría funcional.
- El runner canónico ejecuta las suites con su runner nativo y publica los
  artefactos de la corrida en esta misma carpeta.
- Los tests copiados importan el código fuente desde `backend/src`,
  `frontend/src` y `agent-server/src`; esos directorios **no** se mueven.

## Datos técnicos

### Estructura

```
units/
├── run.cmd                    # entrada única: bootstrap -> run-and-report + capturas WT
├── runner/bootstrap.ps1       # valida versiones fijadas y ejecuta desde la raíz del repo
├── backend/{project,quality-audit,agent-execution,task,security,config,infrastructure}/
├── frontend/{ui-kit,pages,features,audit-monitor,agent-monitor,task-manager,i18n,infrastructure}/
├── agent-server/{pipeline,architecture,security,verification_suite,repository_runtime,reporting,configuration,http,project_analysis}/
├── scripts/
│   ├── copy-unit-tests.mjs    # bootstrap idempotente; clasificación y reescritura de imports
│   ├── run-unit-tests.mjs     # ejecuta todo, escribe JSON + capturas de terminal
│   ├── build-report.mjs       # JSON -> Markdown -> PDF
│   ├── capture-wt-runs.ps1    # ejecuta las 3 suites en Windows Terminal real y captura PNG
│   └── run-and-report.mjs     # ejecuta + informa + verifica (--with-captures)
├── categories.json            # manifiesto original -> destino/categoría
├── unit-tests-report.md / .pdf # informe final
├── <app>.json                 # resultado por test (backend/frontend/agent-server)
├── <app>.log                  # salida de terminal de la suite
├── <app>.junit.xml / frontend-results.json   # resultado crudo del runner
├── <app>-screenshot.png / <app>-metadata.json # captura real de WT
├── summary-all.png            # única imagen con las tres capturas
├── run.log
└── history/<timestamp>/{summary.json, <app>.log.gz}
```

Los nombres de categoría de `agent-server` usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

### Ejecución

```sh
node tests/units/scripts/run-unit-tests.mjs
node tests/units/scripts/run-unit-tests.mjs --only=backend
tests\units\run.cmd                       # todo: suites + informe + verificación + capturas WT
tests\units\run.cmd --only=backend        # argumentos reenviados
node tests/units/scripts/run-and-report.mjs --verify
node tests/units/scripts/build-report.mjs
powershell -ExecutionPolicy Bypass -File tests\units\scripts\capture-wt-runs.ps1
node tests/units/scripts/copy-unit-tests.mjs --dry-run          # ver qué incorporaría
```

Cada suite se ejecuta con su runner nativo (node:test/JUnit, vitest/JSON, pytest/JUnit), se muestra en terminal y se captura en `<app>.log`. El resultado por test se escribe en `<app>.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `history/` y conserva los logs comprimidos. Todos los artefactos principales están directamente en esta carpeta, sin subcarpetas intermedias.

`capture-wt-runs.ps1` abre una ventana real de `wt.exe` por suite, ejecuta el comando crudo (`node --import tsx`, `node vitest.mjs`, `uv ... pytest`) y toma una captura PNG final con `PrintWindow(PW_RENDERFULLCONTENT)` **sin enfocar ni minimizar** la ventana. Guarda `<app>-screenshot.png`, `<app>-metadata.json` y un `summary-all.png` con las tres capturas apiladas, todos en esta carpeta. No genera las imágenes a partir de los logs.

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio y `backend` recibe `NODE_PATH` apuntando a su `node_modules`.

## Salidas

Última ejecución registrada en esta carpeta (2026-12-05T02:37:40Z):
**3051 tests · 3004 passed (98,5 %) · 44 failed · 3 skipped**, según
[unit-tests-report.md](unit-tests-report.md).

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON |
|---|---:|---:|---:|---:|---:|---|---|
| backend | 205 | 205 | 0 | 0 | 21,9 | [backend.log](backend.log) | [backend.json](backend.json) |
| frontend | 1125 | 1123 | 2 | 0 | 150,8 | [frontend.log](frontend.log) | [frontend.json](frontend.json) |
| agent-server | 1721 | 1676 | 42 | 3 | 378,4 | [agent-server.log](agent-server.log) | [agent-server.json](agent-server.json) |

Artefactos publicados de esa corrida:

- [unit-tests-report.md](unit-tests-report.md) y
  [unit-tests-report.pdf](unit-tests-report.pdf): informe final con el resultado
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
