# tests/units

Directorio canónico de los tests unitarios de Veraud. Antes estaban repartidos en `backend/src/`, `frontend/src/` y `agent-server/tests/`; ahora están organizados por aplicación y categoría funcional.

## Estructura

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

## Comandos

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

Los tests copiados importan el código fuente desde `backend/src`, `frontend/src` y `agent-server/src`; esos directorios **no** se mueven. `frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio y `backend` recibe `NODE_PATH` apuntando a su `node_modules`.
