# Veraud Black-Box Tests

Suite automatizada de caja negra de la interfaz web de Veraud, ejecutada con Playwright sobre Chromium. Cada funcionalidad agrupa sus **condiciones** (casos de prueba) en un spec; la ejecución de referencia cubre 34.

## Ejecución

```powershell
tests\black-box\run.cmd                    # suite completa (9 funcionalidades)
tests\black-box\run.cmd --test <feature>   # una sola funcionalidad
```

Requisitos:

- Windows con PowerShell; puertos **7600, 7601 y 7602 libres**.
- Sin credenciales de proveedores: la fixture usa una clave offline y las pruebas `live` están excluidas.
- Primera ejecución: puede requerir Internet para descargar toolchains y dependencias fijadas.

Qué ocurre al ejecutar:

1. `runner/bootstrap.ps1` prepara el entorno en `.runtime/`: verifica o descarga Node v26.12.1, uv 0.13.5, Git 2.56.0 y pnpm 12.15.0; instala las dependencias bloqueadas de black-box, backend y frontend; instala Chromium si falta; sincroniza el entorno Python 3.13 del agent-server y regenera el cliente Prisma si cambió el schema.
2. `runner/run.mjs` crea el staging en `.runtime/current/` y toma un lock: una segunda corrida simultánea se rechaza sin tocar los resultados publicados.
3. `global-setup` reconstruye la fixture en `.runtime/appdata`: repositorio Git sintético, SQLite migrada (`prisma migrate deploy`) y seed.
4. Se levantan frontend (:7600), backend (:7601) y agent-server (:7602), y se espera a que los tres servicios respondan antes del primer test.
5. Playwright ejecuta las condiciones en un solo worker, sin reintentos y en el orden del spec (ver el comportamiento de estado compartido en *Datos técnicos*).
6. Al terminar, publica la evidencia en `results/` y genera el PDF (ver *Salidas*).

> No uses `playwright test` directamente como vía principal: asume las dependencias ya preparadas y no publica en `results/` ni genera el PDF.

## Cobertura

Nueve funcionalidades — [`home`](tests/home/README.md), [`project-overview`](tests/project-overview/README.md), [`project-navigation`](tests/project-navigation/README.md), [`architecture-context`](tests/architecture-context/README.md), [`audit-history`](tests/audit-history/README.md), [`audit-cancellation`](tests/audit-cancellation/README.md), [`execution-explorer`](tests/execution-explorer/README.md), [`settings`](tests/settings/README.md) y [`user-manual`](tests/user-manual/README.md) —; cada una documenta su escenario en su propio `README.md`.

## Datos técnicos

| Dato | Valor |
|---|---|
| Ejecución de referencia | `2026-12-04T19-30-17-703Z` |
| Entorno | Windows_NT 10.0.19044 (x64) · Node v26.12.1 · pnpm 12.15.0 · Playwright 1.65.1 · Chromium 159.0.8154.6 |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Servicios locales | frontend `127.0.0.1:7600` · backend `127.0.0.1:7601` · agent-server `127.0.0.1:7602` |
| Proveedores externos | Ninguno; la clave de la fixture es offline |
| Dependencias | El lanzador prepara el toolchain y las dependencias bloqueadas, instala Chromium si falta y genera el PDF (ver *Ejecución*) |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |

## Estructura

- `tests/`: specs de Playwright agrupados por funcionalidad, con un `README.md` por funcionalidad.
- `runner/`: bootstrap, fixtures, arranque de servicios, captura de evidencia y publicación de resultados.
- `runner/reporting/`: generador del PDF, fuentes con nombres en inglés, contenido editorial en español y análisis por funcionalidad.
- `results/`: resultados publicados de la última ejecución.
- `.runtime/`: herramientas, cachés, entorno Python aislado, datos de base y workspace, trazas y staging; ignorado por Git.

## Salidas

Resultado de la ejecución de referencia: **34 de 34 condiciones aprobadas**, 0 fallidas, 0 omitidas, 0 interrumpidas; código de salida 0.

| Salida | Ubicación |
|---|---|
| Resumen consolidado | [`results/results.md`](results/results.md) |
| Capturas por funcionalidad y condición | [`results/screenshots/`](results/screenshots/) |
| Logs y trazas | `results/logs/` y `results/traces/` (solo cuando la ejecución los publica) |
| Manifiesto de ejecución | [`results/execution.json`](results/execution.json) |
| Entorno de ejecución | [`results/environment.json`](results/environment.json) |
| Reporte de Playwright | [`results/playwright-results.json`](results/playwright-results.json) |
| Informe final | [`Black_Box_Test_Report.pdf`](Black_Box_Test_Report.pdf) |
| Reporte por funcionalidad | `results/partial-<feature>-report.pdf`, cuando se ejecuta una sola funcionalidad; no reemplaza al informe completo |

## Comportamiento y evidencia

- El runner prepara la invocación en `.runtime/` y publica en `results/` al terminar.
- Si el arranque falla, se conserva el último informe publicado.
- Una ejecución completa reemplaza toda la evidencia; una por funcionalidad actualiza solo sus archivos y escribe un PDF parcial.
- Los nombres de archivo comparten la funcionalidad y el número de condición, así que la evidencia se puede emparejar sin carpetas anidadas.
- Las capturas exitosas se toman cuando las animaciones finitas relevantes terminan; los checkpoints preservan estados intermedios significativos.
- Una captura muestra el estado visible: no demuestra aserciones que la prueba no ejecutó. Revisa logs y trazas antes de compartirlos externamente.
