# Tests unitarios — backend

Directorio de los tests unitarios de backend de Veraud, organizados por categoría funcional. La raíz conserva solo las fuentes y su catálogo de descripciones; todo lo que produce una corrida vive en `artifacts/`.

## Escenario

- Suite unitaria de backend: 205 tests en 38 archivos, agrupados por categoría funcional.
- Escenario de pruebas: los tests (copiados de `backend/src`) ejercitan servicios, controladores, repositorios e infraestructura con `node:test` + `tsx` sobre fixtures temporales, sin depender de las demás suites ni de servicios externos.
- Los tests importan el código desde `backend/src`; ese directorio no se mueve.
- Autocontenida: `tests\units\backend\run.cmd` ejecuta solo backend; el motor compartido vive en `tests/units/scripts/` y `tests/units/runner/`.

## Datos técnicos

### Estructura

```
backend/
├── run.cmd
├── README.md
├── descriptions.json          # entrada: descripción de cada test
├── {project,quality-audit,agent-execution,task,security,config,infrastructure}/
└── artifacts/                 # solo salidas generadas
    ├── backend.json           # resultado por test
    ├── backend.log            # salida de terminal
    ├── backend.junit.xml      # resultado crudo del runner
    ├── unit-tests-report.md   # informe
    ├── unit-tests-report.pdf  # informe imprimible
    ├── run.log                # línea de tiempo de corridas
    └── history/<nnn>/{summary.json, backend.log.gz}
```

## Ejecución

```bat
tests\units\backend\run.cmd            :: suite + informe + verificación
tests\units\backend\run.cmd --reparse  :: solo regenera el informe desde lo ya ejecutado
```

Pasos individuales con el motor compartido (`--only` es obligatorio):

```sh
node tests/units/scripts/run-unit-tests.mjs --only=backend
node tests/units/scripts/build-report.mjs --only=backend
node tests/units/scripts/run-and-report.mjs --only=backend --verify
```

- Sin fechas en los artefactos: la fecha de la corrida la da el commit. `history/` se numera `001`, `002`… y el gzip usa `mtime` fijo.
- Resultado determinista: cada test conserva su estado entre corridas; solo varían las duraciones.
- `descriptions.json` permanece en la raíz porque es entrada, no salida.

## Salidas

Última ejecución registrada (2026-12-16), ejecutando `run.cmd`:
**205 tests · 205 passed (100,0 %) · 0 failed · 0 skipped**.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---|---:|---:|---:|---:|---|---|---|
| backend | 205 | 205 | 0 | 0 | 20,8 | [backend.log](artifacts/backend.log) | [backend.json](artifacts/backend.json) | [unit-tests-report.md](artifacts/unit-tests-report.md) |

Artefactos (dentro de `artifacts/`):

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `backend.json`: resultado por test.
- `backend.junit.xml`: resultado crudo del runner (solo la última corrida).
- `backend.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `units/`).
