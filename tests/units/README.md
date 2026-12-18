# tests/units

Directorio canónico de los tests unitarios de Veraud. Antes estaban repartidos en `backend/src/`, `frontend/src/` y `agent-server/tests/`; ahora están organizados por aplicación y categoría funcional.

Cada aplicación es **ejecutable por sí misma**: `tests/units/backend/run.cmd`, `tests/units/frontend/run.cmd` y `tests/units/agent-server/run.cmd` ejecutan su suite, regeneran su informe y dejan todos sus artefactos dentro de su propia carpeta. No hay `run.cmd` en la raíz.

## Escenario

- Tres suites unitarias: `backend/`, `frontend/` y `agent-server/`, cada una
  organizada por categoría funcional e independiente de las demás.
- Escenario de pruebas: cada suite ejercita su aplicación con su runner nativo
  (`node:test`/JUnit, vitest/JSON, pytest/JUnit) sobre fixtures temporales; los
  tests copiados importan el código fuente desde `backend/src`, `frontend/src` y
  `agent-server/src`, y esos directorios **no** se mueven.
- Cada suite deja su evidencia (JSON, log, crudo, informe) en su propia carpeta
  `tests/units/<app>/` (backend, en `artifacts/`).
- El motor compartido (`scripts/` + `runner/`) vive en la raíz de `units/` y
  valida las versiones fijadas; los `run.cmd` de cada app son wrappers finos
  que lo invocan con `--only=<app>`.

## Datos técnicos

### Estructura

```
units/
├── runner/bootstrap.ps1       # valida versiones fijadas (con fallback a tests/black-box/.runtime/tools/ si el sistema no coincide)
├── scripts/                   # motor compartido (sin cambios por app)
│   ├── copy-unit-tests.mjs    # bootstrap idempotente; clasificación y reescritura de imports
│   ├── run-unit-tests.mjs     # ejecuta UNA suite (--only obligatorio); JSON + log de terminal
│   ├── build-report.mjs       # JSON -> Markdown -> PDF de esa app (--only obligatorio)
│   ├── capture-wt-runs.ps1    # sin uso: la captura WT no es determinista (retirada del flujo)
│   └── run-and-report.mjs     # suite + informe + verificación (--only=<app>)
├── categories.json            # manifiesto original -> destino/categoría (compartido)
├── README.md
├── backend/
│   ├── run.cmd                # doble clic / terminal: ejecuta SOLO backend
│   ├── {project,quality-audit,agent-execution,task,security,config,infrastructure}/
│   ├── descriptions.json      # entrada: descripciones redactadas por test
│   └── artifacts/             # salidas generadas (json, log, junit, informe, history)
├── frontend/
│   ├── run.cmd                # ejecuta SOLO frontend
│   ├── {ui-kit,pages,features,audit-monitor,agent-monitor,task-manager,i18n,infrastructure}/
│   ├── descriptions.json
│   └── artifacts/             # salidas generadas (json, log, crudo, informe, history)
└── agent-server/
    ├── run.cmd                # ejecuta SOLO agent-server
    ├── conftest.py
    ├── {pipeline,architecture,security,verification_suite,repository_runtime,reporting,configuration,http,project_analysis}/
    ├── descriptions.json
    └── artifacts/             # salidas generadas (json, log, junit, informe, history)
```

Los nombres de categoría de `agent-server` usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

## Ejecución

Cada app se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\units\backend\run.cmd
tests\units\frontend\run.cmd
tests\units\agent-server\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\units\backend\run.cmd --reparse
```

Requisitos en Windows: Node v26.12.1 exacto (el bootstrap rechaza otra versión), uv 0.13.5, Git 2.56.0, pnpm y PowerShell. `.\scripts\setup_env.ps1` instala las dependencias de backend, frontend, agent-server y `e2e/`; las de `e2e/` son necesarias para generar el PDF del informe.

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/units/scripts/run-unit-tests.mjs --only=backend
node tests/units/scripts/run-and-report.mjs --only=backend --verify
node tests/units/scripts/build-report.mjs --only=backend
node tests/units/scripts/copy-unit-tests.mjs --dry-run          # ver qué incorporaría
```

Cada suite se ejecuta con su runner nativo (node:test/JUnit, vitest/JSON, pytest/JUnit), se muestra en terminal y se captura en `artifacts/<app>.log` de su carpeta. El resultado por test se escribe en `artifacts/<app>.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `<app>/artifacts/history/<nnn>/` y conserva los logs comprimidos (máx. 5 por app). Sin fechas en los artefactos: la fecha la da el commit.

**Descripciones de tests:** cada test puede tener una descripción redactada desde su código en `<app>/descriptions.json` (archivo → nombre exacto → una frase en inglés sobre qué se prueba y qué se espera). El runner la inyecta como campo `description` en `<app>.json` (`descriptionSource: catalog`); el inventario del informe la muestra como línea `Descripción:` bajo cada test catalogado. Si un test no está en el catálogo, se usa un fallback automático humanizado desde el nombre (`descriptionSource: fallback`) y la verificación avisa en cuanto la app tiene catálogo. Cobertura catalogada actual: **backend 205/205, frontend 970/970 y agent-server 1644/1644 casos** (en agent-server, una descripción por función base cubre sus casos parametrizados).

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio y `backend` recibe `NODE_PATH` apuntando a su `node_modules`.

## Salidas

Última ejecución registrada (2026-12-17), ejecutando cada `run.cmd` por separado:
**2819 tests · 2776 passed (98,5 %) · 41 failed · 2 skipped**.

Verificado en un clon limpio (2026-12-17): tras `setup_env.ps1`, las tres suites producen
exactamente el mismo conjunto test → estado que los artefactos registrados (0 diferencias).

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| backend | 205 | 205 | 0 | 0 | 20,8 | [artifacts/backend.log](backend/artifacts/backend.log) | [artifacts/backend.json](backend/artifacts/backend.json) | [artifacts/unit-tests-report.md](backend/artifacts/unit-tests-report.md) |
| frontend | 970 | 968 | 2 | 0 | 134,6 | [artifacts/frontend.log](frontend/artifacts/frontend.log) | [artifacts/frontend.json](frontend/artifacts/frontend.json) | [artifacts/unit-tests-report.md](frontend/artifacts/unit-tests-report.md) |
| agent-server | 1644 | 1603 | 39 | 2 | 355,5 | [artifacts/agent-server.log](agent-server/artifacts/agent-server.log) | [artifacts/agent-server.json](agent-server/artifacts/agent-server.json) | [artifacts/unit-tests-report.md](agent-server/artifacts/unit-tests-report.md) |

Artefactos por app (todos dentro de `tests/units/<app>/artifacts/`):

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `<app>.json`: resultado por test.
- `backend.junit.xml`, `agent-server.junit.xml`, `frontend-results.json`:
  resultado crudo del runner (solo la última corrida).
- `<app>.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas de esa app.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores, conservado
  por el runner antes de sobrescribir.
- [categories.json](categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz).
