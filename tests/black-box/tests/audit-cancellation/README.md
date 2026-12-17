# Cancel audit from the explorer

## Escenario

- Funcionalidad: `audit-cancellation`.
- Escenario: Cancel audit from the explorer.
- Spec: `tests/audit-cancellation/audit-cancellation.spec.ts`.
- Condiciones: 4.

| # | CondiciÃ³n | Estado | DuraciÃ³n |
|---|---|---|---:|
| 01 | keeping a running audit dismisses confirmation without requesting cancellation | passed | 3890 ms |
| 02 | a running audit shows the cancel action and asks for confirmation | passed | 4519 ms |
| 03 | agents cannot be cancelled | passed | 3420 ms |
| 04 | completed audits are not cancellable | passed | 3476 ms |

## Datos tÃ©cnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| EjecuciÃ³n de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test audit-cancellation` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintÃ©ticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecuciÃ³n de referencia: **passed** (4 de 4 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [audit-cancellation-01-cancellation-confirmation.png](../../artifacts/screenshots/audit-cancellation-01-cancellation-confirmation.png) Â· [audit-cancellation-01-final-state.png](../../artifacts/screenshots/audit-cancellation-01-final-state.png) Â· [audit-cancellation-01-running-audit-cancellation-dismissed.png](../../artifacts/screenshots/audit-cancellation-01-running-audit-cancellation-dismissed.png) Â· [audit-cancellation-01.log](../../artifacts/logs/audit-cancellation-01.log) |
| 02 | [audit-cancellation-02-cancellation-confirmation.png](../../artifacts/screenshots/audit-cancellation-02-cancellation-confirmation.png) Â· [audit-cancellation-02-confirmed-cancellation-action-removed.png](../../artifacts/screenshots/audit-cancellation-02-confirmed-cancellation-action-removed.png) Â· [audit-cancellation-02-final-state.png](../../artifacts/screenshots/audit-cancellation-02-final-state.png) Â· [audit-cancellation-02.log](../../artifacts/logs/audit-cancellation-02.log) |
| 03 | [audit-cancellation-03-final-state.png](../../artifacts/screenshots/audit-cancellation-03-final-state.png) Â· [audit-cancellation-03.log](../../artifacts/logs/audit-cancellation-03.log) |
| 04 | [audit-cancellation-04-final-state.png](../../artifacts/screenshots/audit-cancellation-04-final-state.png) Â· [audit-cancellation-04.log](../../artifacts/logs/audit-cancellation-04.log) |

- Resumen consolidado: [../../artifacts/results.md](../../artifacts/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../artifacts/Black_Box_Test_Report.pdf)
