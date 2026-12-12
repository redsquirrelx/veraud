# Tests unitarios — agent-server

Directorio de los tests unitarios de agent-server de Veraud. Antes estaban en `agent-server/tests/`; ahora están copiados aquí, organizados por categoría funcional.

Esta suite es **ejecutable por sí misma**: `tests/units/agent-server/run.cmd` ejecuta solo agent-server, regenera su informe y deja todos sus artefactos dentro de esta carpeta.

## Escenario

- Suite unitaria de agent-server: 1644 casos, organizados por categoría
  funcional e independiente de las demás suites.
- Deja su evidencia (JSON, log, crudo, captura WT, informe) en esta misma
  carpeta `tests/units/agent-server/`.
- El motor compartido (`../scripts/` + `../runner/`) vive en la raíz de `units/` y
  valida las versiones fijadas; `run.cmd` es un wrapper fino que lo invoca
  con `--only=agent-server`.
- Los tests copiados importan el código fuente desde `agent-server/src`; ese
  directorio **no** se mueve.
- Los tests de integración de agent-server viven en `tests/integration/`;
  esta carpeta conserva solo pruebas unitarias. El `conftest.py` de la suite
  resuelve los imports cruzados restantes mediante `sys.path` (packages por
  categoría, la suite prioriza sus propios módulos).

## Datos técnicos

### Estructura

```
agent-server/
├── README.md
├── run.cmd                # doble clic / terminal: ejecuta SOLO agent-server
├── {pipeline,architecture,security,verification_suite,repository_runtime,reporting,configuration,http,project_analysis}/
├── agent-server.json      # resultado por test
├── agent-server.log       # salida de terminal
├── agent-server.junit.xml # resultado crudo del runner
├── descriptions.json      # descripciones redactadas por test (una frase en inglés, por archivo)
├── agent-server-screenshot.png / agent-server-metadata.json  # captura real de WT
├── unit-tests-report.md / .pdf
├── run.log
└── history/<timestamp>/{summary.json, agent-server.log.gz}
```

Los nombres de categoría usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

### Ejecución

La suite se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\units\agent-server\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\units\agent-server\run.cmd --reparse
```

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/units/scripts/run-unit-tests.mjs --only=agent-server
node tests/units/scripts/run-and-report.mjs --only=agent-server --verify
node tests/units/scripts/build-report.mjs --only=agent-server
powershell -ExecutionPolicy Bypass -File tests\units\scripts\capture-wt-runs.ps1 -Only agent-server
node tests/units/scripts/copy-unit-tests.mjs --dry-run          # ver qué incorporaría
```

La suite se ejecuta con su runner nativo (pytest/JUnit vía `uv`), se muestra en terminal y se captura en `agent-server.log`. El resultado por test se escribe en `agent-server.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `history/` y conserva los logs comprimidos (máx. 5). El archivo obsoleto `test_retry_hints.py` se excluye automáticamente.

**Descripciones de tests:** cada test tiene una descripción redactada desde su código en `descriptions.json` (archivo → nombre base → una frase en inglés sobre qué se prueba y qué se espera; una por función cubre sus casos parametrizados). El runner la inyecta como campo `description` en `agent-server.json` (`descriptionSource: catalog`); el inventario del informe la muestra en la tabla de cada archivo. Cobertura: **1644/1644 casos**.

`capture-wt-runs.ps1 -Only agent-server` abre una ventana real de `wt.exe`, ejecuta el comando crudo (`uv … pytest …`) y toma una captura PNG final con `PrintWindow(PW_RENDERFULLCONTENT)` **sin enfocar ni minimizar** la ventana. Guarda `agent-server-screenshot.png` y `agent-server-metadata.json` en esta carpeta. No genera las imágenes a partir de los logs.

## Salidas

Última ejecución registrada (2026-12-12), ejecutando `run.cmd`:
**1644 tests · 1602 passed (97,4 %) · 40 failed · 2 skipped**.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| agent-server | 1644 | 1602 | 40 | 2 | 434,7 | [agent-server.log](agent-server.log) | [agent-server.json](agent-server.json) | [unit-tests-report.md](unit-tests-report.md) |

Artefactos de esta carpeta:

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `agent-server.json`: resultado por test.
- `agent-server.junit.xml`: resultado crudo del runner (solo la última corrida).
- `agent-server.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `agent-server-screenshot.png` con `agent-server-metadata.json`: captura real de Windows
  Terminal de la suite.
- `history/<timestamp>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `units/`).
