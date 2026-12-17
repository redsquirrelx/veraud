# Tests de integración — agent-server

Directorio de los tests de integración de agent-server de Veraud, organizados por categoría funcional. La raíz conserva solo las fuentes y su catálogo de descripciones; todo lo que produce una corrida vive en `artifacts/`.

## Escenario

- Suite de integración de agent-server: 96 casos, agrupados por categoría funcional.
- Escenario de pruebas: los tests (copiados de `agent-server/tests`) ejercitan pipeline, reporting, verification suite, HTTP y análisis de proyecto con pytest vía `uv`, sin depender de las demás suites ni de servicios externos.
- Los tests importan el código desde `agent-server/src`; ese directorio no se mueve.
- Autocontenida: `tests\integration\agent-server\run.cmd` ejecuta solo agent-server; el motor compartido vive en `tests/integration/scripts/` y `tests/integration/runner/`.

## Datos técnicos

### Estructura

```
agent-server/
├── run.cmd
├── README.md
├── descriptions.json          # entrada: descripción de cada test
├── {pipeline,reporting,verification_suite,http,project_analysis}/
└── artifacts/                 # solo salidas generadas
    ├── agent-server.json      # resultado por test
    ├── agent-server.log       # salida de terminal
    ├── agent-server.junit.xml # resultado crudo del runner
    ├── integration-tests-report.md
    ├── integration-tests-report.pdf
    ├── run.log                # línea de tiempo de corridas
    └── history/<nnn>/{summary.json, agent-server.log.gz}
```

Los nombres de categoría usan `_` en el directorio porque Python no admite `-` en los nombres de paquete; el JSON de resultados conserva la etiqueta con guion.

## Ejecución

La suite se ejecuta por sí misma, desde cualquier directorio (el `run.cmd` resuelve rutas con `%~dp0`):

```bat
tests\integration\agent-server\run.cmd
:: argumentos extra se reenvían, p. ej. --reparse (sin volver a ejecutar la suite)
tests\integration\agent-server\run.cmd --reparse
```

Equivalente manual con el motor compartido (`--only` es obligatorio):

```sh
node tests/integration/scripts/run-integration-tests.mjs --only=agent-server
node tests/integration/scripts/build-report.mjs --only=agent-server
node tests/integration/scripts/run-and-report.mjs --only=agent-server --verify
```

- Sin fechas en los artefactos: la fecha de la corrida la da el commit. `history/` se numera `001`, `002`… y el gzip usa `mtime` fijo.
- `descriptions.json` permanece en la raíz porque es entrada, no salida.
- La captura de Windows Terminal (`../scripts/capture-wt-runs.ps1`) ya no se usa: no es determinista y se retiró del flujo.

## Salidas

Última ejecución registrada (2026-12-16), ejecutando `run.cmd`:
**96 tests · 94 passed (97,9 %) · 1 failed · 1 skipped**.

| App | Total | Passed | Failed | Skipped | Log | JSON | Informe |
|---|---:|---:|---:|---:|---|---|---|
| agent-server | 96 | 94 | 1 | 1 | [agent-server.log](artifacts/agent-server.log) | [agent-server.json](artifacts/agent-server.json) | [integration-tests-report.md](artifacts/integration-tests-report.md) |

El fallo es `test_verification_suite_http_lifecycle`, preexistente; el skipped es `test_extract_real_veraud_repository` (graphify), que requiere el repositorio real.

Artefactos (dentro de `artifacts/`):

- `integration-tests-report.md` y `.pdf`: informe de la suite con el
  resultado de cada test, uno por uno.
- `agent-server.json`: resultado por test.
- `agent-server.junit.xml`: resultado crudo del runner (solo la última corrida).
- `agent-server.log` y `run.log`: salida de terminal de la suite y línea de tiempo
  de las corridas.
- `history/<nnn>/`: resumen y log comprimido de corridas anteriores,
  conservado por el runner antes de sobrescribir.
- [../categories.json](../categories.json): manifiesto de clasificación original →
  destino/categoría (compartido, en raíz de `integration/`).
