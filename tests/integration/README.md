# tests/integration

Directorio canónico de los tests de integración de Veraud. Antes estaban repartidos entre `backend/src/tests/` (backend) y `tests/units/` (frontend y agent-server); ahora están organizados por aplicación y categoría funcional, con el mismo andamiaje que `tests/units/`.

Cada aplicación es **ejecutable por sí misma**: `tests/integration/backend/run.cmd`, `tests/integration/frontend/run.cmd` y `tests/integration/agent-server/run.cmd` ejecutan su suite, regeneran su informe y dejan todos sus artefactos dentro de su propia carpeta. No hay `run.cmd` en la raíz.

## Escenario

- Tres suites de integración: `backend/`, `frontend/` y `agent-server/`, cada una
  organizada por categoría funcional e independiente de las demás.
- Escenario de pruebas: cada suite ejercita su aplicación con su runner nativo
  (`node:test`/JUnit con inyección Fastify y SQLite temporal, vitest/JSON,
  pytest/JUnit); los tests copiados importan el código fuente desde
  `backend/src`, `frontend/src` y `agent-server/src`, y esos directorios
  **no** se mueven.
- El catálogo es el histórico de `integration-tests.ps1` (raíz del repo, ya absorbido
  por este runner) más dos archivos de backend que ese script no alcanzaba:
  `projects.integration.test.ts` y `ai-providers.integration.test.ts` (54 archivos en total).
- Cada suite deja su evidencia (JSON, log, crudo, informe) en
  `tests/integration/<app>/artifacts/`.
- El motor compartido (`scripts/` + `runner/`) vive en la raíz de `integration/` y
  valida las versiones fijadas; los `run.cmd` de cada app son wrappers finos
  que lo invocan con `--only=<app>`.
- Los helpers de backend permanecen en `backend/src/tests/helpers/`.
- Frontend y agent-server se extrajeron de `tests/units/` sin duplicar. Los imports
  cruzados restantes entre suites se resuelven con el `sys.path` de ambos
  `conftest.py`/`vite.config.ts`: cada suite prioriza sus propios módulos.

## Datos técnicos

### Estructura

```
integration/
├── runner/bootstrap.ps1       # valida versiones fijadas (con fallback a tests/black-box/.runtime/tools/ si el sistema no coincide)
├── scripts/                   # motor compartido (sin cambios por app)
│   ├── run-integration-tests.mjs   # ejecuta UNA suite (--only obligatorio); JSON + log de terminal
│   ├── build-report.mjs            # JSON -> Markdown -> PDF de esa app (--only obligatorio)
│   ├── capture-wt-runs.ps1         # sin uso: la captura WT no es determinista (retirada del flujo)
│   └── run-and-report.mjs          # suite + informe + verificación (--only=<app>)
├── categories.json            # manifiesto original -> destino/categoría (compartido; marca los tolerados)
├── INTEGRATION_TEST_REPORT.md # informe histórico, previo a la mudanza
├── README.md
├── backend/
│   ├── README.md
│   ├── run.cmd                # doble clic / terminal: ejecuta SOLO backend
│   ├── {project,quality-audit,agent-execution,task,security,config,infrastructure}/
│   ├── descriptions.json      # entrada: descripciones redactadas por test
│   └── artifacts/             # salidas generadas (json, log, junit, informe, history)
├── frontend/
│   ├── README.md
│   ├── run.cmd                # ejecuta SOLO frontend
│   ├── {features,pages,audit-monitor,infrastructure}/
│   ├── descriptions.json
│   └── artifacts/             # salidas generadas (json, log, crudo, informe, history)
└── agent-server/
    ├── README.md
    ├── run.cmd                # ejecuta SOLO agent-server
    ├── {reporting,http,pipeline,verification_suite,project_analysis}/
    ├── descriptions.json
    └── artifacts/             # salidas generadas (json, log, junit, informe, history)
```

Los nombres de categoría de `agent-server` usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

### Entorno y convenciones

| Dato | Valor |
|---|---|
| Entorno | Windows_NT 10.0.19044 (x64) · Node v26.12.1 · uv 0.13.5 · Git 2.56.0 |
| Herramientas | `runner/bootstrap.ps1` usa las versiones fijadas del sistema o las copias portables de `tests/black-box/.runtime/tools/` |
| Orden | Un archivo a la vez en frontend (`--no-file-parallelism`) con orden barajado y semilla fija |
| Determinismo | Artefactos sin fechas ni duraciones: timestamps del crudo y de los logs eliminados, `history/` numérico y gzip con `mtime` fijo, PDF sin `CreationDate`/`ModDate` |

### Fallos tolerados

Tres archivos de backend tienen fallos preexistentes documentados y se ejecutan igual, pero se reportan aparte (`tolerated` en `backend.json` y sección propia en el informe) y **no cuentan** en el resumen ni en el código de salida: `project-sync.integration.test.ts`, `agent-token-persistence.integration.test.ts` y `project-architecture-live.integration.test.ts`. Si alguno empieza a pasar, el runner lo avisa para retirarlo de la lista `BACKEND_TOLERATED` en `run-integration-tests.mjs`. El resto de fallos sí cuenta, como en units.

## Ejecución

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
```

Cada suite se ejecuta con su runner nativo (node:test/JUnit, vitest/JSON, pytest/JUnit), se muestra en terminal y se captura en `artifacts/<app>.log` de su carpeta. El resultado por test se escribe en `artifacts/<app>.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `<app>/artifacts/history/<nnn>/` y conserva los logs comprimidos (máx. 5 por app). Sin fechas en los artefactos: la fecha la da el commit.

**Descripciones de tests:** cada test tiene una descripción redactada desde su código en `<app>/descriptions.json` (archivo → nombre exacto o base → una frase en inglés sobre qué se prueba y qué se espera). El runner la inyecta como campo `description` en `<app>.json` (`descriptionSource: catalog`); el inventario del informe la muestra en la tabla de cada archivo. Si un test no está en el catálogo, se usa un fallback automático humanizado desde el nombre (`descriptionSource: fallback`) y la verificación avisa en cuanto la app tiene catálogo. Cobertura catalogada actual: **backend 104/104 contados + 8/8 tolerados, frontend 158/158 y agent-server 96/96 casos**.

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio (y desde `tests/units/frontend`) y `backend` recibe `NODE_PATH` apuntando a su `node_modules`.

## Salidas

Última ejecución registrada (2026-12-16), ejecutando cada `run.cmd` por separado:
**358 tests contados · 356 passed (99,4 %) · 1 failed · 1 skipped**, más 8 tolerados de backend (5 passed, 3 failed) fuera del resumen.

| App | Total | Passed | Failed | Skipped | Log | JSON | Informe |
|---|---:|---:|---:|---:|---|---|---|
| backend | 104 | 104 | 0 | 0 | [backend.log](backend/artifacts/backend.log) | [backend.json](backend/artifacts/backend.json) | [integration-tests-report.md](backend/artifacts/integration-tests-report.md) |
| frontend | 158 | 158 | 0 | 0 | [frontend.log](frontend/artifacts/frontend.log) | [frontend.json](frontend/artifacts/frontend.json) | [integration-tests-report.md](frontend/artifacts/integration-tests-report.md) |
| agent-server | 96 | 94 | 1 | 1 | [agent-server.log](agent-server/artifacts/agent-server.log) | [agent-server.json](agent-server/artifacts/agent-server.json) | [integration-tests-report.md](agent-server/artifacts/integration-tests-report.md) |

El único fallo contado es `test_verification_suite_http_lifecycle` (agent-server), preexistente: el mismo test ya fallaba en la corrida de units del 2026-12-05. El skipped es `test_extract_real_veraud_repository` (graphify), que requiere el repositorio real.

Artefactos por app (todos dentro de `tests/integration/<app>/artifacts/`):

- `integration-tests-report.md` y `.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `<app>.json`: resultado por test (backend incluye `tolerated` aparte).
- `backend.junit.xml`, `agent-server.junit.xml`, `frontend-results.json`:
  resultado crudo del runner (solo la última corrida).
- `<app>.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas de esa app.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [categories.json](categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz).
- [INTEGRATION_TEST_REPORT.md](INTEGRATION_TEST_REPORT.md): informe histórico
  del 2026-11-18 (línea base y fallos conocidos), previo a esta mudanza.

Determinismo medido: dos corridas consecutivas de cada suite, borrando `artifacts/` entre ambas, producen todos los artefactos idénticos byte a byte (JSON, log, crudo, informe Markdown, PDF y `run.log`).
