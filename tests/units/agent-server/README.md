# Tests unitarios — agent-server

Directorio de los tests unitarios de agent-server de Veraud. Antes estaban en `agent-server/tests/`; ahora están copiados aquí, organizados por categoría funcional.

Esta suite es **ejecutable por sí misma**: `tests/units/agent-server/run.cmd` ejecuta solo agent-server, regenera su informe y deja todos sus artefactos dentro de esta carpeta.

## Escenario

- Suite unitaria de agent-server: 1644 casos, organizados por categoría
  funcional e independiente de las demás suites.
- Escenario de pruebas: los tests (copiados de `agent-server/src`) ejercitan la
  aplicación con pytest sobre fixtures temporales, sin depender de las demás
  suites ni de servicios externos.
- Deja su evidencia (JSON, log, crudo, informe) en
  `tests/units/agent-server/artifacts/`.
- El motor compartido (`../scripts/` + `../runner/`) vive en la raíz de `units/` y
  valida las versiones fijadas; `run.cmd` es un wrapper fino que lo invoca
  con `--only=agent-server`.
- Los tests copiados importan el código fuente desde `agent-server/src`; ese
  directorio **no** se mueve.

## Datos técnicos

### Estructura

```
agent-server/
├── README.md
├── run.cmd                # doble clic / terminal: ejecuta SOLO agent-server
├── conftest.py
├── {pipeline,architecture,security,verification_suite,repository_runtime,reporting,configuration,http,project_analysis}/
├── descriptions.json      # entrada: descripciones redactadas por test
└── artifacts/             # solo salidas generadas
    ├── agent-server.json      # resultado por test
    ├── agent-server.log       # salida de terminal
    ├── agent-server.junit.xml # resultado crudo del runner
    ├── unit-tests-report.md / .pdf
    ├── run.log
    └── history/<nnn>/{summary.json, agent-server.log.gz}
```

Los nombres de categoría usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

## Ejecución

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
node tests/units/scripts/copy-unit-tests.mjs --dry-run          # ver qué incorporaría
```

La suite se ejecuta con su runner nativo (pytest/JUnit vía `uv`), se muestra en terminal y se captura en `artifacts/agent-server.log`. El resultado por test se escribe en `artifacts/agent-server.json`. Antes de sobrescribir, el runner guarda un resumen de la corrida anterior en `artifacts/history/<nnn>/` y conserva los logs comprimidos (máx. 5). Sin fechas en los artefactos: la fecha la da el commit. El archivo obsoleto `test_retry_hints.py` se excluye automáticamente.

**Descripciones de tests:** cada test tiene una descripción redactada desde su código en `descriptions.json` (archivo → nombre base → una frase en inglés sobre qué se prueba y qué se espera; una por función cubre sus casos parametrizados). El runner la inyecta como campo `description` en `agent-server.json` (`descriptionSource: catalog`); el inventario del informe la muestra en la tabla de cada archivo. Cobertura: **1644/1644 casos**.

`agent-server/conftest.py` resuelve los imports cruzados de la suite mediante `sys.path` (packages por categoría, la suite prioriza sus propios módulos).

## Salidas

Última ejecución registrada (2026-12-16), ejecutando `run.cmd`:
**1644 tests · 1603 passed (97,5 %) · 39 failed · 2 skipped**.

| App | Total | Passed | Failed | Skipped | Duración (s) | Log | JSON | Informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| agent-server | 1644 | 1603 | 39 | 2 | 355,5 | [artifacts/agent-server.log](artifacts/agent-server.log) | [artifacts/agent-server.json](artifacts/agent-server.json) | [artifacts/unit-tests-report.md](artifacts/unit-tests-report.md) |

Resultado determinista entre corridas (una vez corregido el test intermitente del blackboard): los 1644 estados coinciden; solo varían las duraciones. Los 39 fallos restantes son estables.

Artefactos (dentro de `artifacts/`):

- `unit-tests-report.md` y `unit-tests-report.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `agent-server.json`: resultado por test.
- `agent-server.junit.xml`: resultado crudo del runner (solo la última corrida).
- `agent-server.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `units/`).
