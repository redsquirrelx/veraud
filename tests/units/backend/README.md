# Tests unitarios — backend

Directorio de los tests unitarios de backend de Veraud. Antes estaban en `backend/src/`; ahora están copiados aquí, organizados por categoría funcional.

Esta suite es **ejecutable por sí misma**: `tests/units/backend/run.cmd` ejecuta solo backend, regenera su informe y deja todos sus artefactos dentro de esta carpeta.

## Escenario

- Suite unitaria de backend: 205 tests en 38 archivos, organizados por categoría
  funcional e independiente de las demás suites.
- Deja su evidencia (JSON, log, crudo, captura WT, informe) en esta misma
  carpeta `tests/units/backend/`.
- El motor compartido (`../scripts/` + `../runner/`) vive en la raíz de `units/` y
  valida las versiones fijadas; `run.cmd` es un wrapper fino que lo invoca
  con `--only=backend`.
- Los tests copiados importan el código fuente desde `backend/src`; ese
  directorio **no** se mueve.
- Los tests de integración de backend viven en `tests/integration/backend/`;
  esta carpeta conserva solo pruebas unitarias.

## Datos técnicos

### Estructura

```
backend/
├── README.md
├── run.cmd                # doble clic / terminal: ejecuta SOLO backend
├── {project,quality-audit,agent-execution,task,security,config,infrastructure}/
├── backend.json           # resultado por test
├── backend.log            # salida de terminal
├── backend.junit.xml      # resultado crudo del runner
├── descriptions.json      # descripciones redactadas por test (una frase en inglés, por archivo)
├── backend-screenshot.png / backend-metadata.json  # captura real de WT
├── unit-tests-report.md / .pdf
├── run.log
└── history/<timestamp>/{summary.json, backend.log.gz}
```

### Ejecución

La suite se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\units\backend\run.cmd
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

La suite se ejecuta con su runner nativo (node:test/JUnit), se muestra en terminal y se captura en `backend.log`. El resultado por test se escribe en `backend.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `history/` y conserva los logs comprimidos (máx. 5).

**Descripciones de tests:** cada test tiene una descripción redactada desde su código en `descriptions.json` (archivo → nombre exacto → una frase en inglés sobre qué se prueba y qué se espera). El runner la inyecta como campo `description` en `backend.json` (`descriptionSource: catalog`); el inventario del informe la muestra en la tabla de cada archivo. Cobertura: **205/205**.

`capture-wt-runs.ps1 -Only backend` abre una ventana real de `wt.exe`, ejecuta el comando crudo (`node --import tsx …`) y toma una captura PNG final con `PrintWindow(PW_RENDERFULLCONTENT)` **sin enfocar ni minimizar** la ventana. Guarda `backend-screenshot.png` y `backend-metadata.json` en esta carpeta. No genera las imágenes a partir de los logs.

`backend` recibe `NODE_PATH` apuntando a su `node_modules`.

## Salidas

Última ejecución registrada (2026-12-12), ejecutando `run.cmd`:
**205 tests · 205 passed (100,0 %) · 0 failed · 0 skipped**.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| backend | 205 | 205 | 0 | 0 | 31,2 | [backend.log](backend.log) | [backend.json](backend.json) | [unit-tests-report.md](unit-tests-report.md) |

Artefactos de esta carpeta:

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `backend.json`: resultado por test.
- `backend.junit.xml`: resultado crudo del runner (solo la última corrida).
- `backend.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `backend-screenshot.png` con `backend-metadata.json`: captura real de Windows
  Terminal de la suite.
- `history/<timestamp>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `units/`).
