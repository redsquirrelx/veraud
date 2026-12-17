# Audit history

## Escenario

- Funcionalidad: `audit-history`.
- Escenario: Audit history.
- Spec: `tests/audit-history/audit-history.spec.ts`.
- Condiciones: 4.

| # | CondiciÃ³n | Estado | DuraciÃ³n |
|---|---|---|---:|
| 01 | lists the seeded audit rows with their badges | passed | 3596 ms |
| 02 | filters by status | passed | 4349 ms |
| 03 | audit detail route renders for a completed audit | passed | 3180 ms |
| 04 | hidden revalidation deep link falls back to the general results tab | passed | 3723 ms |

## Datos tÃ©cnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| EjecuciÃ³n de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test audit-history` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintÃ©ticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecuciÃ³n de referencia: **passed** (4 de 4 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [audit-history-01-final-state.png](../../artifacts/screenshots/audit-history-01-final-state.png) Â· [audit-history-01.log](../../artifacts/logs/audit-history-01.log) |
| 02 | [audit-history-02-completed-audits-filter.png](../../artifacts/screenshots/audit-history-02-completed-audits-filter.png) Â· [audit-history-02-failed-audits-filter.png](../../artifacts/screenshots/audit-history-02-failed-audits-filter.png) Â· [audit-history-02-final-state.png](../../artifacts/screenshots/audit-history-02-final-state.png) Â· [audit-history-02-restored-all-audits.png](../../artifacts/screenshots/audit-history-02-restored-all-audits.png) Â· [audit-history-02.log](../../artifacts/logs/audit-history-02.log) |
| 03 | [audit-history-03-final-state.png](../../artifacts/screenshots/audit-history-03-final-state.png) Â· [audit-history-03.log](../../artifacts/logs/audit-history-03.log) |
| 04 | [audit-history-04-final-state.png](../../artifacts/screenshots/audit-history-04-final-state.png) Â· [audit-history-04.log](../../artifacts/logs/audit-history-04.log) |

- Resumen consolidado: [../../artifacts/results.md](../../artifacts/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../artifacts/Black_Box_Test_Report.pdf)
