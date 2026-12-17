# Tests de integración — backend

Directorio de los tests de integración de backend de Veraud, organizados por categoría funcional. La raíz conserva solo las fuentes y su catálogo de descripciones; todo lo que produce una corrida vive en `artifacts/`.

## Escenario

- Suite de integración de backend: 104 tests contados en 28 archivos, agrupados por categoría funcional.
- Escenario de pruebas: los tests (copiados de `backend/src`) ejercitan la API con inyección Fastify y SQLite temporal, sin depender de las demás suites ni de servicios externos.
- Los 8 tests de los archivos tolerados (`project-sync`, `agent-token-persistence` y `project-architecture-live`) se ejecutan igual, se reportan aparte en `tolerated` y no cuentan en el resumen.
- Los tests importan el código desde `backend/src`; ese directorio no se mueve.
- Autocontenida: `tests\integration\backend\run.cmd` ejecuta solo backend; el motor compartido vive en `tests/integration/scripts/` y `tests/integration/runner/`.

## Datos técnicos

### Estructura

```
backend/
├── run.cmd
├── README.md
├── descriptions.json          # entrada: descripción de cada test
├── {project,quality-audit,agent-execution,task,security,config,infrastructure}/
└── artifacts/                 # solo salidas generadas
    ├── backend.json           # resultado por test (sin tolerados)
    ├── backend.log            # salida de terminal
    ├── backend.junit.xml      # resultado crudo del runner
    ├── integration-tests-report.md
    ├── integration-tests-report.pdf
    ├── run.log                # línea de tiempo de corridas
    └── history/<nnn>/{summary.json, backend.log.gz}
```

## Ejecución

La suite se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\integration\backend\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\integration\backend\run.cmd --reparse
```

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/integration/scripts/run-integration-tests.mjs --only=backend
node tests/integration/scripts/build-report.mjs --only=backend
node tests/integration/scripts/run-and-report.mjs --only=backend --verify
```

- Sin fechas en los artefactos: la fecha de la corrida la da el commit. `history/` se numera `001`, `002`… y el gzip usa `mtime` fijo.
- `descriptions.json` permanece en la raíz porque es entrada, no salida.
- La captura de Windows Terminal (`../scripts/capture-wt-runs.ps1`) ya no se usa: no es determinista y se retiró del flujo.
- `backend` recibe `NODE_PATH` apuntando a su `node_modules`.

## Salidas

Última ejecución registrada (2026-12-16), ejecutando `run.cmd`:
**104 tests contados · 104 passed (100,0 %) · 0 failed · 0 skipped**, más 8 tolerados (5 passed, 3 failed) fuera del resumen.

| App | Total | Passed | Failed | Skipped | Log | JSON | Informe |
|---|---:|---:|---:|---:|---|---|---|
| backend | 104 | 104 | 0 | 0 | [backend.log](artifacts/backend.log) | [backend.json](artifacts/backend.json) | [integration-tests-report.md](artifacts/integration-tests-report.md) |

Artefactos (dentro de `artifacts/`):

- `integration-tests-report.md` y `.pdf`: informe de la suite con el
  resultado de cada test, uno por uno (y los tolerados en su subsección).
- `backend.json`: resultado por test (`tests` contados + `tolerated` aparte).
- `backend.junit.xml`: resultado crudo del runner (solo la última corrida).
- `backend.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `integration/`).
