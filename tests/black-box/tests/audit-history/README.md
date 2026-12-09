# Audit history

## Escenario

- Funcionalidad: `audit-history`.
- Escenario: Audit history.
- Spec: `tests/audit-history/audit-history.spec.ts`.
- Condiciones: 4.

| # | Condición | Estado | Duración |
|---|---|---|---:|
| 01 | lists the seeded audit rows with their badges | passed | 3596 ms |
| 02 | filters by status | passed | 4349 ms |
| 03 | audit detail route renders for a completed audit | passed | 3180 ms |
| 04 | hidden revalidation deep link falls back to the general results tab | passed | 3723 ms |

## Datos técnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| Ejecución de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test audit-history` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecución de referencia: **passed** (4 de 4 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [audit-history-01-final-state.png](../../results/screenshots/audit-history-01-final-state.png) · [audit-history-01.log](../../results/logs/audit-history-01.log) |
| 02 | [audit-history-02-completed-audits-filter.png](../../results/screenshots/audit-history-02-completed-audits-filter.png) · [audit-history-02-failed-audits-filter.png](../../results/screenshots/audit-history-02-failed-audits-filter.png) · [audit-history-02-final-state.png](../../results/screenshots/audit-history-02-final-state.png) · [audit-history-02-restored-all-audits.png](../../results/screenshots/audit-history-02-restored-all-audits.png) · [audit-history-02.log](../../results/logs/audit-history-02.log) |
| 03 | [audit-history-03-final-state.png](../../results/screenshots/audit-history-03-final-state.png) · [audit-history-03.log](../../results/logs/audit-history-03.log) |
| 04 | [audit-history-04-final-state.png](../../results/screenshots/audit-history-04-final-state.png) · [audit-history-04.log](../../results/logs/audit-history-04.log) |

- Resumen consolidado: [../../results/results.md](../../results/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../Black_Box_Test_Report.pdf)
