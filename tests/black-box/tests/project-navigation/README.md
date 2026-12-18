# Project detail navigation

## Escenario

- Funcionalidad: `project-navigation`.
- Escenario: Project detail navigation.
- Spec: `tests/project-navigation/project-navigation.spec.ts`.
- Condiciones: 4.

| # | CondiciÃ³n | Estado | DuraciÃ³n |
|---|---|---|---:|
| 01 | sidebar switches between sections | passed | 3719 ms |
| 02 | an unknown section falls back to the overview | passed | 3299 ms |
| 03 | opening a file shows its content | passed | 3485 ms |
| 04 | the files section shows src/index.ts content | passed | 3463 ms |

## Datos tÃ©cnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| EjecuciÃ³n de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test project-navigation` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintÃ©ticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecuciÃ³n de referencia: **passed** (4 de 4 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [project-navigation-01-final-state.png](../../artifacts/screenshots/project-navigation-01-final-state.png) Â· [project-navigation-01.log](../../artifacts/logs/project-navigation-01.log) |
| 02 | [project-navigation-02-final-state.png](../../artifacts/screenshots/project-navigation-02-final-state.png) Â· [project-navigation-02.log](../../artifacts/logs/project-navigation-02.log) |
| 03 | [project-navigation-03-final-state.png](../../artifacts/screenshots/project-navigation-03-final-state.png) Â· [project-navigation-03.log](../../artifacts/logs/project-navigation-03.log) |
| 04 | [project-navigation-04-final-state.png](../../artifacts/screenshots/project-navigation-04-final-state.png) Â· [project-navigation-04.log](../../artifacts/logs/project-navigation-04.log) |

- Resumen consolidado: [../../artifacts/results.md](../../artifacts/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../artifacts/Black_Box_Test_Report.pdf)
