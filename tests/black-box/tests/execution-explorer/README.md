# Execution Explorer

## Escenario

- Funcionalidad: `execution-explorer`.
- Escenario: Execution Explorer.
- Spec: `tests/execution-explorer/execution-explorer.spec.ts`.
- Condiciones: 8.

| # | CondiciÃ³n | Estado | DuraciÃ³n |
|---|---|---|---:|
| 01 | opens with its tabs and the seeded executions | passed | 3351 ms |
| 02 | shows every seeded execution row | passed | 3229 ms |
| 03 | standalone agents tab excludes audits | passed | 3288 ms |
| 04 | failed audit shows its error receipts when selected | passed | 3548 ms |
| 05 | an agent without nested receipts renders detail without a hierarchy | passed | 3344 ms |
| 06 | verification suite renders its generator receipts | passed | 3495 ms |
| 07 | tree pane widens and persists across reloads | passed | 6569 ms |
| 08 | spanish locale renders the explorer in Spanish | passed | 3854 ms |

## Datos tÃ©cnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| EjecuciÃ³n de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test execution-explorer` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintÃ©ticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecuciÃ³n de referencia: **passed** (8 de 8 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [execution-explorer-01-final-state.png](../../artifacts/screenshots/execution-explorer-01-final-state.png) Â· [execution-explorer-01.log](../../artifacts/logs/execution-explorer-01.log) |
| 02 | [execution-explorer-02-final-state.png](../../artifacts/screenshots/execution-explorer-02-final-state.png) Â· [execution-explorer-02.log](../../artifacts/logs/execution-explorer-02.log) |
| 03 | [execution-explorer-03-final-state.png](../../artifacts/screenshots/execution-explorer-03-final-state.png) Â· [execution-explorer-03.log](../../artifacts/logs/execution-explorer-03.log) |
| 04 | [execution-explorer-04-failed-audit-alert.png](../../artifacts/screenshots/execution-explorer-04-failed-audit-alert.png) Â· [execution-explorer-04-final-state.png](../../artifacts/screenshots/execution-explorer-04-final-state.png) Â· [execution-explorer-04.log](../../artifacts/logs/execution-explorer-04.log) |
| 05 | [execution-explorer-05-final-state.png](../../artifacts/screenshots/execution-explorer-05-final-state.png) Â· [execution-explorer-05.log](../../artifacts/logs/execution-explorer-05.log) |
| 06 | [execution-explorer-06-final-state.png](../../artifacts/screenshots/execution-explorer-06-final-state.png) Â· [execution-explorer-06-verification-suite-agent-tree.png](../../artifacts/screenshots/execution-explorer-06-verification-suite-agent-tree.png) Â· [execution-explorer-06.log](../../artifacts/logs/execution-explorer-06.log) |
| 07 | [execution-explorer-07-agent-tree-pane-after-reload.png](../../artifacts/screenshots/execution-explorer-07-agent-tree-pane-after-reload.png) Â· [execution-explorer-07-final-state.png](../../artifacts/screenshots/execution-explorer-07-final-state.png) Â· [execution-explorer-07-resized-agent-tree-pane.png](../../artifacts/screenshots/execution-explorer-07-resized-agent-tree-pane.png) Â· [execution-explorer-07.log](../../artifacts/logs/execution-explorer-07.log) |
| 08 | [execution-explorer-08-final-state.png](../../artifacts/screenshots/execution-explorer-08-final-state.png) Â· [execution-explorer-08.log](../../artifacts/logs/execution-explorer-08.log) |

- Resumen consolidado: [../../artifacts/results.md](../../artifacts/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../artifacts/Black_Box_Test_Report.pdf)
