# Project overview

## Escenario

- Funcionalidad: `project-overview`.
- Escenario: Project overview.
- Spec: `tests/project-overview/project-overview.spec.ts`.
- Condiciones: 3.

| # | Condición | Estado | Duración |
|---|---|---|---:|
| 01 | shows repository identity, sync and analysis controls | passed | 3507 ms |
| 02 | applied version line identifies main at its short hash | passed | 3797 ms |
| 03 | audit summary routes to the audits section | passed | 3226 ms |

## Datos técnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| Ejecución de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test project-overview` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecución de referencia: **passed** (3 de 3 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [project-overview-01-final-state.png](../../results/screenshots/project-overview-01-final-state.png) · [project-overview-01.log](../../results/logs/project-overview-01.log) |
| 02 | [project-overview-02-final-state.png](../../results/screenshots/project-overview-02-final-state.png) · [project-overview-02.log](../../results/logs/project-overview-02.log) |
| 03 | [project-overview-03-final-state.png](../../results/screenshots/project-overview-03-final-state.png) · [project-overview-03.log](../../results/logs/project-overview-03.log) |

- Resumen consolidado: [../../results/results.md](../../results/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../Black_Box_Test_Report.pdf)
