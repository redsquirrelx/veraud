# Settings

## Escenario

- Funcionalidad: `settings`.
- Escenario: Settings.
- Spec: `tests/settings/settings.spec.ts`.
- Condiciones: 3.

| # | CondiciÃ³n | Estado | DuraciÃ³n |
|---|---|---|---:|
| 01 | opens with the settings tablist and all four tabs | passed | 3297 ms |
| 02 | models editor lists the seeded providers through the API | passed | 3343 ms |
| 03 | agents pane shows the seeded maintainability agent | passed | 3469 ms |

## Datos tÃ©cnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| EjecuciÃ³n de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test settings` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintÃ©ticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecuciÃ³n de referencia: **passed** (3 de 3 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [settings-01-final-state.png](../../artifacts/screenshots/settings-01-final-state.png) Â· [settings-01.log](../../artifacts/logs/settings-01.log) |
| 02 | [settings-02-final-state.png](../../artifacts/screenshots/settings-02-final-state.png) Â· [settings-02-model-editor-providers.png](../../artifacts/screenshots/settings-02-model-editor-providers.png) Â· [settings-02.log](../../artifacts/logs/settings-02.log) |
| 03 | [settings-03-final-state.png](../../artifacts/screenshots/settings-03-final-state.png) Â· [settings-03.log](../../artifacts/logs/settings-03.log) |

- Resumen consolidado: [../../artifacts/results.md](../../artifacts/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../artifacts/Black_Box_Test_Report.pdf)
