# User manual

## Escenario

- Funcionalidad: `user-manual`.
- Escenario: User manual.
- Spec: `tests/user-manual/user-manual.spec.ts`.
- Condiciones: 2.

| # | Condición | Estado | Duración |
|---|---|---|---:|
| 01 | empty search shows a recoverable no-results state | passed | 3680 ms |
| 02 | searches the user guide by section and opens the full page | passed | 3741 ms |

## Datos técnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| Ejecución de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test user-manual` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecución de referencia: **passed** (2 de 2 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [user-manual-01-final-state.png](../../results/screenshots/user-manual-01-final-state.png) · [user-manual-01-search-cleared-recovery.png](../../results/screenshots/user-manual-01-search-cleared-recovery.png) · [user-manual-01-search-no-results.png](../../results/screenshots/user-manual-01-search-no-results.png) · [user-manual-01.log](../../results/logs/user-manual-01.log) |
| 02 | [user-manual-02-filtered-manual-section.png](../../results/screenshots/user-manual-02-filtered-manual-section.png) · [user-manual-02-final-state.png](../../results/screenshots/user-manual-02-final-state.png) · [user-manual-02-full-manual-page.png](../../results/screenshots/user-manual-02-full-manual-page.png) · [user-manual-02.log](../../results/logs/user-manual-02.log) |

- Resumen consolidado: [../../results/results.md](../../results/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../Black_Box_Test_Report.pdf)
