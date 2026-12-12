# tests/units

Directorio canónico de los tests unitarios de Veraud. Antes estaban repartidos en `backend/src/`, `frontend/src/` y `agent-server/tests/`; ahora están organizados por aplicación y categoría funcional.

Cada aplicación es **ejecutable por sí misma**: `tests/units/backend/run.cmd`, `tests/units/frontend/run.cmd` y `tests/units/agent-server/run.cmd` ejecutan su suite, regeneran su informe y dejan todos sus artefactos dentro de su propia carpeta. No hay `run.cmd` en la raíz.

## Escenario

- Tres suites unitarias: `backend/`, `frontend/` y `agent-server/`, cada una
  organizada por categoría funcional e independiente de las demás.
- Cada suite deja su evidencia (JSON, log, crudo, captura WT, informe) en su
  propia carpeta `tests/units/<app>/`.
- El motor compartido (`scripts/` + `runner/`) vive en la raíz de `units/` y
  valida las versiones fijadas; los `run.cmd` de cada app son wrappers finos
  que lo invocan con `--only=<app>`.
- Los tests copiados importan el código fuente desde `backend/src`,
  `frontend/src` y `agent-server/src`; esos directorios **no** se mueven.
- Los archivos que el catálogo histórico declaraba de integración (18 de frontend
  y 8 de agent-server, que la copia inicial había barrido a esta carpeta) viven
  ahora en `tests/integration/`; units conserva solo pruebas unitarias. Los
  `conftest.py` de ambas suites resuelven los imports cruzados restantes mediante
  `sys.path` (packages por categoría, cada suite prioriza sus propios módulos).

## Datos técnicos

### Estructura

```
units/
├── runner/bootstrap.ps1       # valida versiones fijadas (con fallback a tests/black-box/.runtime/tools/ si el sistema no coincide)
├── scripts/                   # motor compartido (sin cambios por app)
│   ├── copy-unit-tests.mjs    # bootstrap idempotente; clasificación y reescritura de imports
│   ├── run-unit-tests.mjs     # ejecuta UNA suite (--only obligatorio); JSON + capturas de terminal
│   ├── build-report.mjs       # JSON -> Markdown -> PDF de esa app (--only obligatorio)
│   ├── capture-wt-runs.ps1    # ejecuta la suite en Windows Terminal real y captura PNG (-Only obligatorio)
│   └── run-and-report.mjs     # suite + informe + verificación (--only=<app>)
├── categories.json            # manifiesto original -> destino/categoría (compartido)
├── README.md
├── backend/
│   ├── run.cmd                # doble clic / terminal: ejecuta SOLO backend
│   ├── {project,quality-audit,agent-execution,task,security,config,infrastructure}/
│   ├── backend.json           # resultado por test
│   ├── backend.log            # salida de terminal
│   ├── backend.junit.xml      # resultado crudo del runner
│   ├── descriptions.json      # descripciones redactadas por test (una frase en inglés, por archivo)
│   ├── backend-screenshot.png / backend-metadata.json  # captura real de WT
│   ├── unit-tests-report.md / .pdf
│   ├── run.log
│   └── history/<timestamp>/{summary.json, backend.log.gz}
├── frontend/
│   ├── run.cmd                # ejecuta SOLO frontend
│   ├── {ui-kit,pages,features,audit-monitor,agent-monitor,task-manager,i18n,infrastructure}/
│   ├── frontend.json / frontend.log / frontend-results.json
│   ├── frontend-screenshot.png / frontend-metadata.json
│   ├── unit-tests-report.md / .pdf
│   ├── run.log
│   └── history/<timestamp>/{summary.json, frontend.log.gz}
└── agent-server/
    ├── run.cmd                # ejecuta SOLO agent-server
    ├── {pipeline,architecture,security,verification_suite,repository_runtime,reporting,configuration,http,project_analysis}/
    ├── agent-server.json / agent-server.log / agent-server.junit.xml
    ├── agent-server-screenshot.png / agent-server-metadata.json
    ├── unit-tests-report.md / .pdf
    ├── run.log
    └── history/<timestamp>/{summary.json, agent-server.log.gz}
```

Los nombres de categoría de `agent-server` usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

### Ejecución

Cada app se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\units\backend\run.cmd
tests\units\frontend\run.cmd
tests\units\agent-server\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\units\backend\run.cmd --reparse
```

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/units/scripts/run-unit-tests.mjs --only=backend
node tests/units/scripts/run-and-report.mjs --only=backend --verify
node tests/units/scripts/build-report.mjs --only=backend
powershell -ExecutionPolicy Bypass -File tests\units\scripts\capture-wt-runs.ps1 -Only backend
node tests/units/scripts/copy-unit-tests.mjs --dry-run          # ver qué incorporaría
```

Cada suite se ejecuta con su runner nativo (node:test/JUnit, vitest/JSON, pytest/JUnit), se muestra en terminal y se captura en `<app>.log` de su carpeta. El resultado por test se escribe en `<app>.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `<app>/history/` y conserva los logs comprimidos (máx. 5 por app).

**Descripciones de tests:** cada test puede tener una descripción redactada desde su código en `<app>/descriptions.json` (archivo → nombre exacto → una frase en inglés sobre qué se prueba y qué se espera). El runner la inyecta como campo `description` en `<app>.json` (`descriptionSource: catalog`); el inventario del informe la muestra como línea `Descripción:` bajo cada test catalogado. Si un test no está en el catálogo, se usa un fallback automático humanizado desde el nombre (`descriptionSource: fallback`) y la verificación avisa en cuanto la app tiene catálogo. Cobertura catalogada actual: **backend 205/205, frontend 970/970 y agent-server 1644/1644 casos** (en agent-server, una descripción por función base cubre sus casos parametrizados).

`capture-wt-runs.ps1 -Only <app>` abre una ventana real de `wt.exe`, ejecuta el comando crudo (`node --import tsx`, `node vitest.mjs`, `uv ... pytest`) y toma una captura PNG final con `PrintWindow(PW_RENDERFULLCONTENT)` **sin enfocar ni minimizar** la ventana. Guarda `<app>-screenshot.png` y `<app>-metadata.json` en la carpeta de la app (sin `summary-all.png`). No genera las imágenes a partir de los logs.

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio y `backend` recibe `NODE_PATH` apuntando a su `node_modules`.

## Salidas

Última ejecución registrada (2026-12-12), ejecutando cada `run.cmd` por separado:
**2819 tests · 2775 passed (98,4 %) · 42 failed · 2 skipped**.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| backend | 205 | 205 | 0 | 0 | 31,2 | [backend.log](backend/backend.log) | [backend.json](backend/backend.json) | [unit-tests-report.md](backend/unit-tests-report.md) |
| frontend | 970 | 968 | 2 | 0 | 149,3 | [frontend.log](frontend/frontend.log) | [frontend.json](frontend/frontend.json) | [unit-tests-report.md](frontend/unit-tests-report.md) |
| agent-server | 1644 | 1602 | 40 | 2 | 407,1 | [agent-server.log](agent-server/agent-server.log) | [agent-server.json](agent-server/agent-server.json) | [unit-tests-report.md](agent-server/unit-tests-report.md) |

Artefactos por app (dentro de `tests/units/<app>/`):

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `<app>.json`: resultado por test.
- `backend.junit.xml`, `agent-server.junit.xml`, `frontend-results.json`:
  resultado crudo del runner (solo la última corrida).
- `<app>.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas de esa app.
- `<app>-screenshot.png` con `<app>-metadata.json`: captura real de Windows
  Terminal de la suite.
- `history/<timestamp>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [categories.json](categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz).
