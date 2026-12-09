# Home

## Escenario

- Funcionalidad: `home`.
- Escenario: Home.
- Spec: `tests/home/home.spec.ts`.
- Condiciones: 5.

| # | Condición | Estado | Duración |
|---|---|---|---:|
| 01 | lists the seeded project with READY badge | passed | 2017 ms |
| 02 | register button is disabled while the URL is empty | passed | 3238 ms |
| 03 | registering an invalid URL reports a backend error as a toast | passed | 3287 ms |
| 04 | pinning persists across a reload | passed | 4678 ms |
| 05 | inspect opens the project detail page | passed | 3145 ms |

## Datos técnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| Ejecución de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test home` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecución de referencia: **passed** (5 de 5 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [home-01-final-state.png](../../results/screenshots/home-01-final-state.png) · [home-01.log](../../results/logs/home-01.log) |
| 02 | [home-02-final-state.png](../../results/screenshots/home-02-final-state.png) · [home-02.log](../../results/logs/home-02.log) |
| 03 | [home-03-final-state.png](../../results/screenshots/home-03-final-state.png) · [home-03-invalid-url-toast.png](../../results/screenshots/home-03-invalid-url-toast.png) · [home-03.log](../../results/logs/home-03.log) |
| 04 | [home-04-final-state.png](../../results/screenshots/home-04-final-state.png) · [home-04-pinned-project-after-reload.png](../../results/screenshots/home-04-pinned-project-after-reload.png) · [home-04.log](../../results/logs/home-04.log) |
| 05 | [home-05-final-state.png](../../results/screenshots/home-05-final-state.png) · [home-05.log](../../results/logs/home-05.log) |

- Resumen consolidado: [../../results/results.md](../../results/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../Black_Box_Test_Report.pdf)
