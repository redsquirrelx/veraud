# Tests de integración — frontend

Directorio de los tests de integración de frontend de Veraud, organizados por categoría funcional. La raíz conserva solo las fuentes y su catálogo de descripciones; todo lo que produce una corrida vive en `artifacts/`.

## Escenario

- Suite de integración de frontend: 158 tests en 18 archivos, agrupados por categoría funcional.
- Escenario de pruebas: los tests (copiados de `frontend/src`) ejercitan páginas, features, monitores de auditoría e infraestructura con vitest sobre jsdom, sin depender de las demás suites ni de servicios externos.
- Los tests importan el código desde `frontend/src`; ese directorio no se mueve.
- Autocontenida: `tests\integration\frontend\run.cmd` ejecuta solo frontend; el motor compartido vive en `tests/integration/scripts/` y `tests/integration/runner/`.

## Datos técnicos

### Estructura

```
frontend/
├── run.cmd
├── README.md
├── descriptions.json          # entrada: descripción de cada test
├── {features,pages,audit-monitor,infrastructure}/
└── artifacts/                 # solo salidas generadas
    ├── frontend.json          # resultado por test
    ├── frontend.log           # salida de terminal
    ├── frontend-results.json  # resultado crudo del runner
    ├── integration-tests-report.md
    ├── integration-tests-report.pdf
    ├── run.log                # línea de tiempo de corridas
    └── history/<nnn>/{summary.json, frontend.log.gz}
```

## Ejecución

La suite se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\integration\frontend\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\integration\frontend\run.cmd --reparse
```

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/integration/scripts/run-integration-tests.mjs --only=frontend
node tests/integration/scripts/build-report.mjs --only=frontend
node tests/integration/scripts/run-and-report.mjs --only=frontend --verify
```

- Sin fechas en los artefactos: la fecha de la corrida la da el commit. `history/` se numera `001`, `002`… y el gzip usa `mtime` fijo.
- `descriptions.json` permanece en la raíz porque es entrada, no salida.
- La captura de Windows Terminal (`../scripts/capture-wt-runs.ps1`) ya no se usa: no es determinista y se retiró del flujo.
- `frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio.

## Salidas

Última ejecución registrada (2026-12-16), ejecutando `run.cmd`:
**158 tests · 158 passed (100,0 %) · 0 failed · 0 skipped**.

| App | Total | Passed | Failed | Skipped | Log | JSON | Informe |
|---|---:|---:|---:|---:|---|---|---|
| frontend | 158 | 158 | 0 | 0 | [frontend.log](artifacts/frontend.log) | [frontend.json](artifacts/frontend.json) | [integration-tests-report.md](artifacts/integration-tests-report.md) |

Artefactos (dentro de `artifacts/`):

- `integration-tests-report.md` y `.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `frontend.json`: resultado por test.
- `frontend-results.json`: resultado crudo del runner (solo la última corrida).
- `frontend.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `integration/`).
