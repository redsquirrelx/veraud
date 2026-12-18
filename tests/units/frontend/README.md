# Tests unitarios — frontend

Directorio de los tests unitarios de frontend de Veraud. Antes estaban en `frontend/src/`; ahora están copiados aquí, organizados por categoría funcional.

Esta suite es **ejecutable por sí misma**: `tests/units/frontend/run.cmd` ejecuta solo frontend, regenera su informe y deja todos sus artefactos dentro de esta carpeta.

## Escenario

- Suite unitaria de frontend: 970 tests en 119 archivos, organizados por categoría
  funcional e independiente de las demás suites.
- Escenario de pruebas: los tests (copiados de `frontend/src`) ejercitan la
  aplicación con vitest sobre fixtures temporales.
- Deja su evidencia (JSON, log, crudo, informe) en
  `tests/units/frontend/artifacts/`.
- El motor compartido (`../scripts/` + `../runner/`) vive en la raíz de `units/` y
  valida las versiones fijadas; `run.cmd` es un wrapper fino que lo invoca
  con `--only=frontend`.
- Los tests copiados importan el código fuente desde `frontend/src`; ese
  directorio **no** se mueve.

## Datos técnicos

### Estructura

```
frontend/
├── README.md
├── run.cmd                # doble clic / terminal: ejecuta SOLO frontend
├── {ui-kit,pages,features,audit-monitor,agent-monitor,task-manager,i18n,infrastructure}/
├── descriptions.json      # entrada: descripciones redactadas por test
└── artifacts/             # solo salidas generadas
    ├── frontend.json          # resultado por test
    ├── frontend.log           # salida de terminal
    ├── frontend-results.json  # resultado crudo del runner
    ├── unit-tests-report.md / .pdf
    ├── run.log
    └── history/<nnn>/{summary.json, frontend.log.gz}
```

## Ejecución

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
node tests/units/scripts/copy-unit-tests.mjs --dry-run          # ver qué incorporaría
```

La suite se ejecuta con su runner nativo (vitest/JSON), se muestra en terminal y se captura en `artifacts/frontend.log`. El resultado por test se escribe en `artifacts/frontend.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `artifacts/history/<nnn>/` y conserva los logs comprimidos (máx. 5). Sin fechas en los artefactos: la fecha la da el commit.

**Descripciones de tests:** cada test tiene una descripción redactada desde su código en `descriptions.json` (archivo → nombre exacto → una frase en inglés sobre qué se prueba y qué se espera). El runner la inyecta como campo `description` en `frontend.json` (`descriptionSource: catalog`); el inventario del informe la muestra en la tabla de cada archivo. Cobertura: **970/970**.

`frontend/vite.config.ts` permite resolver dependencias desnudas desde este directorio.

## Salidas

Última ejecución registrada (2026-12-16), ejecutando `run.cmd`:
**970 tests · 968 passed (99,8 %) · 2 failed · 0 skipped**.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| frontend | 970 | 968 | 2 | 0 | 134,6 | [artifacts/frontend.log](artifacts/frontend.log) | [artifacts/frontend.json](artifacts/frontend.json) | [artifacts/unit-tests-report.md](artifacts/unit-tests-report.md) |

Resultado determinista entre corridas (una vez corregido el test intermitente del `Drawer`): los 970 estados coinciden; solo varían las duraciones. Los dos fallos de `ProjectDetailPage` son estables.

Artefactos (dentro de `artifacts/`):

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `frontend.json`: resultado por test.
- `frontend-results.json`: resultado crudo del runner (solo la última corrida).
- `frontend.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `units/`).
