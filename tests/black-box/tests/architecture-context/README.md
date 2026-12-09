# Architecture context alternatives

## Escenario

- Funcionalidad: `architecture-context`.
- Escenario: Architecture context alternatives.
- Spec: `tests/architecture-context/architecture-context.spec.ts`.
- Condiciones: 1.

| # | Condición | Estado | Duración |
|---|---|---|---:|
| 01 | renders partial coverage distinctly from completed coverage assessment | passed | 4854 ms |

## Datos técnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Caja negra de interfaz, automatizada con Playwright |
| Ejecución de referencia | `2026-12-04T19-30-17-703Z` |
| Comando | `tests\black-box\run.cmd --test architecture-context` (o `tests\black-box\run.cmd` para la suite completa) |
| Entorno | Windows_NT 10.0.19044 (x64); Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600`, backend `127.0.0.1:7601`, agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` no se incluyen |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Salidas

Resultado de la ejecución de referencia: **passed** (1 de 1 condiciones aprobadas).

| # | Evidencia |
|---|---|
| 01 | [architecture-context-01-final-state.png](../../results/screenshots/architecture-context-01-final-state.png) · [architecture-context-01.log](../../results/logs/architecture-context-01.log) |

- Resumen consolidado: [../../results/results.md](../../results/results.md)
- Informe final: [`Black_Box_Test_Report.pdf`](../../Black_Box_Test_Report.pdf)
