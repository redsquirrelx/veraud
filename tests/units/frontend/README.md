# Tests unitarios — frontend

Directorio de los tests unitarios de frontend de Veraud. Antes estaban en `frontend/src/`; ahora están copiados aquí, organizados por categoría funcional.

Esta suite es **ejecutable por sí misma**: `tests/units/frontend/run.cmd` ejecuta solo frontend, regenera su informe y deja todos sus artefactos dentro de esta carpeta.

## Escenario

- Suite unitaria de frontend: 970 tests en 119 archivos, organizados por categoría
  funcional e independiente de las demás suites.
- Deja su evidencia (JSON, log, crudo, captura WT, informe) en esta misma
  carpeta `tests/units/frontend/`.
- El motor compartido (`../scripts/` + `../runner/`) vive en la raíz de `units/` y
  valida las versiones fijadas; `run.cmd` es un wrapper fino que lo invoca
  con `--only=frontend`.
- Los tests copiados importan el código fuente desde `frontend/src`; ese
  directorio **no** se mueve.
- Los tests de integración de frontend viven en `tests/integration/`;
  esta carpeta conserva solo pruebas unitarias.

## Datos técnicos

### Estructura

```
frontend/
├── README.md
├── run.cmd                # doble clic / terminal: ejecuta SOLO frontend
├── {ui-kit,pages,features,audit-monitor,agent-monitor,task-manager,i18n,infrastructure}/
├── frontend.json          # resultado por test
├── frontend.log           # salida de terminal
├── frontend-results.json  # resultado crudo del runner
├── descriptions.json      # descripciones redactadas por test (una frase en inglés, por archivo)
├── frontend-screenshot.png / frontend-metadata.json  # captura real de WT
├── unit-tests-report.md / .pdf
├── run.log
└── history/<timestamp>/{summary.json, frontend.log.gz}
```

### Ejecución

La suite se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\units\frontend\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\units\frontend\run.cmd --reparse
```

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/units/scripts/run-unit-tests.mjs --only=frontend
node tests/units/scripts/run-and-report.mjs --only=frontend --verify
node tests/units/scripts/build-report.mjs --only=frontend
powershell -ExecutionPolicy Bypass -File tests\units\scripts\capture-wt-runs.ps1 -Only frontend
node tests/units/scripts/copy-unit-tests.mjs --dry-run          # ver qué incorporaría
```

La suite se ejecuta con su runner nativo (vitest/JSON), se muestra en terminal y se captura en `frontend.log`. El resultado por test se escribe en `frontend.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `history/` y conserva los logs comprimidos (máx. 5).

**Descripciones de tests:** cada test tiene una descripción redactada desde su código en `descriptions.json` (archivo → nombre exacto → una frase en inglés sobre qué se prueba y qué se espera). El runner la inyecta como campo `description` en `frontend.json` (`descriptionSource: catalog`); el inventario del informe la muestra en la tabla de cada archivo. Cobertura: **970/970**.

`capture-wt-runs.ps1 -Only frontend` abre una ventana real de `wt.exe`, ejecuta el comando crudo (`node vitest.mjs …`) y toma una captura PNG final con `PrintWindow(PW_RENDERFULLCONTENT)` **sin enfocar ni minimizar** la ventana. Guarda `frontend-screenshot.png` y `frontend-metadata.json` en esta carpeta. No genera las imágenes a partir de los logs.

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio.

## Salidas

Última ejecución registrada (2026-12-12), ejecutando `run.cmd`:
**970 tests · 968 passed (99,8 %) · 2 failed · 0 skipped**.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| frontend | 970 | 968 | 2 | 0 | 168,9 | [frontend.log](frontend.log) | [frontend.json](frontend.json) | [unit-tests-report.md](unit-tests-report.md) |

Artefactos de esta carpeta:

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `frontend.json`: resultado por test.
- `frontend-results.json`: resultado crudo del runner (solo la última corrida).
- `frontend.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `frontend-screenshot.png` con `frontend-metadata.json`: captura real de Windows
  Terminal de la suite.
- `history/<timestamp>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `units/`).
