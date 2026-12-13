# tests/integration

Directorio canónico de los tests de integración de Veraud. Antes estaban repartidos entre `backend/src/tests/` (backend) y `tests/units/` (frontend y agent-server); ahora están organizados por aplicación y categoría funcional, con el mismo andamiaje que `tests/units/`.

Cada aplicación es **ejecutable por sí misma**: `tests/integration/backend/run.cmd`, `tests/integration/frontend/run.cmd` y `tests/integration/agent-server/run.cmd` ejecutan su suite, regeneran su informe y dejan todos sus artefactos dentro de su propia carpeta. No hay `run.cmd` en la raíz.

## Escenario

- Tres suites de integración: `backend/`, `frontend/` y `agent-server/`, cada una
  organizada por categoría funcional e independiente de las demás.
- El catálogo es el histórico de `integration-tests.ps1` (raíz del repo, ya absorbido
  por este runner) más dos archivos de backend que ese script no alcanzaba:
  `projects.integration.test.ts` y `ai-providers.integration.test.ts` (54 archivos en total).
- Cada suite deja su evidencia (JSON, log, crudo, captura WT, informe) en su
  propia carpeta `tests/integration/<app>/`.
- El motor compartido (`scripts/` + `runner/`) vive en la raíz de `integration/` y
  valida las versiones fijadas; los `run.cmd` de cada app son wrappers finos
  que lo invocan con `--only=<app>`.
- Los tests importan el código fuente desde `backend/src`, `frontend/src` y
  `agent-server/src`; esos directorios **no** se mueven. Los helpers de backend
  permanecen en `backend/src/tests/helpers/`.
- Frontend y agent-server se extrajeron de `tests/units/` sin duplicar. Los imports
  cruzados restantes entre suites se resuelven con el `sys.path` de ambos
  `conftest.py`/`vite.config.ts`: cada suite prioriza sus propios módulos.

## Datos técnicos

### Estructura

```
integration/
├── runner/bootstrap.ps1       # valida versiones fijadas (con fallback a tests/black-box/.runtime/tools/ si el sistema no coincide)
├── scripts/                   # motor compartido (sin cambios por app)
│   ├── copy-integration-tests.mjs  # bootstrap idempotente; clasificación y reescritura de imports
│   ├── run-integration-tests.mjs   # ejecuta UNA suite (--only obligatorio); JSON + capturas de terminal
│   ├── build-report.mjs            # JSON -> Markdown -> PDF de esa app (--only obligatorio)
│   ├── capture-wt-runs.ps1         # ejecuta la suite en Windows Terminal real y captura PNG (-Only obligatorio)
│   └── run-and-report.mjs          # suite + informe + verificación (--only=<app>)
├── categories.json            # manifiesto original -> destino/categoría (compartido; marca los tolerados)
├── INTEGRATION_TEST_REPORT.md # informe histórico (2026-11-18), previo a la mudanza
├── README.md
├── backend/
│   ├── README.md
│   ├── run.cmd                # doble clic / terminal: ejecuta SOLO backend
│   ├── {project,quality-audit,agent-execution,task,security,config,infrastructure}/
│   ├── backend.json           # resultado por test (sin tolerados)
│   ├── backend.log            # salida de terminal
│   ├── backend.junit.xml      # resultado crudo del runner
│   ├── descriptions.json      # descripciones redactadas por test (una frase en inglés, por archivo)
│   ├── backend-screenshot.png / backend-metadata.json  # captura real de WT
│   ├── integration-tests-report.md / .pdf
│   ├── run.log
│   └── history/<timestamp>/{summary.json, backend.log.gz}
├── frontend/
│   ├── README.md
│   ├── run.cmd                # ejecuta SOLO frontend
│   ├── {features,pages,audit-monitor,infrastructure}/
│   ├── frontend.json / frontend.log / frontend-results.json
│   ├── frontend-screenshot.png / frontend-metadata.json
│   ├── integration-tests-report.md / .pdf
│   ├── run.log
│   └── history/<timestamp>/{summary.json, frontend.log.gz}
└── agent-server/
    ├── README.md
    ├── run.cmd                # ejecuta SOLO agent-server
    ├── {reporting,http,pipeline,verification_suite,project_analysis}/
    ├── agent-server.json / agent-server.log / agent-server.junit.xml
    ├── agent-server-screenshot.png / agent-server-metadata.json
    ├── integration-tests-report.md / .pdf
    ├── run.log
    └── history/<timestamp>/{summary.json, agent-server.log.gz}
```

Los nombres de categoría de `agent-server` usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

### Ejecución

Cada app se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\integration\backend\run.cmd
tests\integration\frontend\run.cmd
tests\integration\agent-server\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\integration\backend\run.cmd --reparse
```

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/integration/scripts/run-integration-tests.mjs --only=backend
node tests/integration/scripts/run-and-report.mjs --only=backend --verify
node tests/integration/scripts/build-report.mjs --only=backend
powershell -ExecutionPolicy Bypass -File tests\integration\scripts\capture-wt-runs.ps1 -Only backend
node tests/integration/scripts/copy-integration-tests.mjs --dry-run          # ver qué incorporaría
```

Cada suite se ejecuta con su runner nativo (node:test/JUnit, vitest/JSON, pytest/JUnit), se muestra en terminal y se captura en `<app>.log` de su carpeta. El resultado por test se escribe en `<app>.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `<app>/history/` y conserva los logs comprimidos (máx. 5 por app).

**Descripciones de tests:** cada test tiene una descripción redactada desde su código en `<app>/descriptions.json` (archivo → nombre exacto o base → una frase en inglés sobre qué se prueba y qué se espera). El runner la inyecta como campo `description` en `<app>.json` (`descriptionSource: catalog`); el inventario del informe la muestra en la tabla de cada archivo. Si un test no está en el catálogo, se usa un fallback automático humanizado desde el nombre (`descriptionSource: fallback`) y la verificación avisa en cuanto la app tiene catálogo. Cobertura catalogada actual: **backend 104/104 contados + 8/8 tolerados, frontend 158/158 y agent-server 96/96 casos**.

`capture-wt-runs.ps1 -Only <app>` abre una ventana real de `wt.exe` por suite, ejecuta el comando crudo (`node --import tsx`, `node vitest.mjs`, `uv ... pytest`) y toma una captura PNG final con `PrintWindow(PW_RENDERFULLCONTENT)` **sin enfocar ni minimizar** la ventana. Guarda `<app>-screenshot.png` y `<app>-metadata.json` en la carpeta de la app (sin `summary-all.png`). No genera las imágenes a partir de los logs.

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio (y desde `tests/units/frontend`) y `backend` recibe `NODE_PATH` apuntando a su `node_modules`.

### Fallos tolerados

Tres archivos de backend tienen fallos preexistentes documentados y se ejecutan igual, pero se reportan aparte (`tolerated` en `backend.json` y sección propia en el informe) y **no cuentan** en el resumen ni en el código de salida: `project-sync.integration.test.ts`, `agent-token-persistence.integration.test.ts` y `project-architecture-live.integration.test.ts`. Si alguno empieza a pasar, el runner lo avisa para retirarlo de la lista `BACKEND_TOLERATED` en `run-integration-tests.mjs`. El resto de fallos sí cuenta, como en units.

## Salidas

Última ejecución registrada (2026-12-13), ejecutando cada `run.cmd` por separado:
**358 tests contados · 356 passed (99,4 %) · 1 failed · 1 skipped**, más 8 tolerados de backend (5 passed, 3 failed) fuera del resumen.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| backend | 104 | 104 | 0 | 0 | 150,6 | [backend.log](backend/backend.log) | [backend.json](backend/backend.json) | [integration-tests-report.md](backend/integration-tests-report.md) |
| frontend | 158 | 158 | 0 | 0 | 30,1 | [frontend.log](frontend/frontend.log) | [frontend.json](frontend/frontend.json) | [integration-tests-report.md](frontend/integration-tests-report.md) |
| agent-server | 96 | 94 | 1 | 1 | 48,7 | [agent-server.log](agent-server/agent-server.log) | [agent-server.json](agent-server/agent-server.json) | [integration-tests-report.md](agent-server/integration-tests-report.md) |

El único fallo contado es `test_verification_suite_http_lifecycle` (agent-server), preexistente: el mismo test ya fallaba en la corrida de units del 2026-12-05. El skipped es `test_extract_real_veraud_repository` (graphify), que requiere el repositorio real.

Artefactos por app (dentro de `tests/integration/<app>/`):

- `integration-tests-report.md` y `.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `<app>.json`: resultado por test (backend incluye `tolerated` aparte).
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
- [INTEGRATION_TEST_REPORT.md](INTEGRATION_TEST_REPORT.md): informe histórico
  del 2026-11-18 (línea base y fallos conocidos), previo a esta mudanza.
