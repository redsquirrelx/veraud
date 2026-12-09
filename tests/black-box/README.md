# Veraud Black-Box Tests

## Escenario

- Suite completa de caja negra de la interfaz web, automatizada con Playwright sobre Chromium.
- Nueve funcionalidades: `home`, `project-overview`, `project-navigation`, `architecture-context`, `audit-history`, `audit-cancellation`, `execution-explorer`, `settings` y `user-manual`; 34 condiciones en la ejecución de referencia.
- Las pruebas `live` no se incluyen y no se requieren credenciales reales de proveedores.
- Cada funcionalidad documenta su propio escenario en `tests/<feature>/README.md`.

## Datos técnicos

| Dato | Valor |
|---|---|
| Comando | `tests\black-box\run.cmd` para la suite completa; `tests\black-box\run.cmd --test <feature>` para una funcionalidad |
| Ejecución de referencia | `2026-12-04T19-30-17-703Z` |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline |
| Dependencias | El lanzador prepara el toolchain y las dependencias bloqueadas, instala Chromium si falta y genera el PDF; la primera ejecución puede requerir Internet |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

Estructura:

- `tests/`: specs de Playwright agrupados por funcionalidad, con un `README.md` por funcionalidad.
- `runner/`: bootstrap, fixtures, arranque de servicios, captura de evidencia y publicación de resultados.
- `runner/reporting/`: generador del PDF, fuentes con nombres en inglés, contenido editorial en español y análisis por funcionalidad.
- `results/`: resultados publicados de la última ejecución.
- `.runtime/`: herramientas, cachés, entorno Python aislado, datos de base y workspace, trazas y staging; ignorado por Git.

## Salidas

Resultado de la ejecución de referencia: **34 de 34 condiciones aprobadas**, 0 fallidas, 0 omitidas, 0 interrumpidas; código de salida 0.

| Salida | Ubicación |
|---|---|
| Resumen consolidado | [`results/results.md`](results/results.md) |
| Capturas por funcionalidad y condición | [`results/screenshots/`](results/screenshots/) |
| Logs y trazas | `results/logs/` y `results/traces/` (solo cuando la ejecución los publica) |
| Manifiesto y reportes | [`results/execution.json`](results/execution.json), [`results/environment.json`](results/environment.json), [`results/playwright-results.json`](results/playwright-results.json) |
| Informe final | [`Black_Box_Test_Report.pdf`](Black_Box_Test_Report.pdf) |
| Reporte por funcionalidad | `results/partial-<feature>-report.pdf`, cuando se ejecuta una sola funcionalidad; no reemplaza al informe completo |

READMEs por funcionalidad:

- [`tests/home/README.md`](tests/home/README.md)
- [`tests/project-overview/README.md`](tests/project-overview/README.md)
- [`tests/project-navigation/README.md`](tests/project-navigation/README.md)
- [`tests/architecture-context/README.md`](tests/architecture-context/README.md)
- [`tests/audit-history/README.md`](tests/audit-history/README.md)
- [`tests/audit-cancellation/README.md`](tests/audit-cancellation/README.md)
- [`tests/execution-explorer/README.md`](tests/execution-explorer/README.md)
- [`tests/settings/README.md`](tests/settings/README.md)
- [`tests/user-manual/README.md`](tests/user-manual/README.md)

El runner prepara la invocación en `.runtime/` y publica en `results/` al terminar; un fallo de arranque no reemplaza el último informe publicado. Una ejecución completa reemplaza toda la evidencia; una de una sola funcionalidad actualiza solo sus archivos y escribe un PDF parcial.

Los nombres de archivo comparten la funcionalidad y el número de condición, así que la evidencia se puede emparejar sin carpetas anidadas. Las capturas exitosas se toman cuando las animaciones finitas relevantes terminan; los checkpoints preservan estados intermedios significativos. Una captura muestra el estado visible; no demuestra aserciones que la prueba no ejecutó. Revisa logs y trazas antes de compartirlos externamente.

Guía de documentación: [`../GUIA_DOCUMENTACION_CAJA_NEGRA.md`](../GUIA_DOCUMENTACION_CAJA_NEGRA.md).
