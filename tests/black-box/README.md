# Tests de caja negra

Suite automatizada de caja negra de la interfaz web de Veraud, ejecutada con Playwright sobre Chromium. Cada funcionalidad agrupa sus **condiciones** (casos de prueba) en un spec; la ejecución de referencia cubre 34.

## Escenario

- Suite de caja negra de la interfaz web: 34 condiciones en 9 funcionalidades.
- Escenario de pruebas: Playwright sobre Chromium ejercita la interfaz real del frontend contra un backend y un agent-server locales, con una fixture aislada (SQLite migrada y sembrada, workspace y repositorio Git sintéticos) bajo `.runtime/appdata`; sin proveedores externos ni datos reales.
- Deja su evidencia en `tests/black-box/artifacts/`.
- `run.cmd` es la entrada de la suite; `runner/bootstrap.ps1` prepara el entorno fijado y `runner/run.mjs` orquesta la ejecución y publica la evidencia.

## Datos técnicos

### Estructura

```
black-box/
├── README.md
├── run.cmd
├── playwright.config.ts
├── tests/                       # specs por funcionalidad, con un README por funcionalidad
├── runner/                      # bootstrap, fixtures, servicios, evidencia e informe
└── artifacts/                   # solo salidas generadas
    ├── results.md
    ├── execution.json
    ├── environment.json
    ├── playwright-results.json
    ├── screenshots/<feature>-<nn>-<checkpoint>.png
    ├── logs/<feature>-<nn>.log + execution.log
    ├── traces/                  # solo fallos
    └── Black_Box_Test_Report.pdf
```

`node_modules/` y `.runtime/` (toolchain, cachés, entorno Python, appdata y staging) son locales y están ignorados por Git.

### Entorno y convenciones

| Dato | Valor |
|---|---|
| Entorno | Windows_NT 10.0.19044 (x64) · Node v26.12.1 · pnpm 12.15.0 · Playwright 1.65.1 · Chromium 159.0.8154.6 |
| Servicios locales | frontend `127.0.0.1:7600` · backend `127.0.0.1:7601` · agent-server `127.0.0.1:7602` |
| Fixture | SQLite, workspace y repositorio Git sintéticos bajo `.runtime/appdata`; no se usan datos reales |
| Proveedores externos | Ninguno; la clave de la fixture es offline y las pruebas `live` quedan excluidas |
| Orden | Un solo worker ejecuta las condiciones en el orden del spec; algunas comparten estado modificado por pruebas anteriores |
| Determinismo | Artefactos sin fechas ni duraciones: reloj del navegador fijo, fechas del seed fijas, animaciones desactivadas y elementos `<time>` enmascarados en las capturas. El resultado medido está en *Salidas* |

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
6. Al terminar, publica la evidencia en `artifacts/` y genera el PDF (ver *Salidas*).

> No uses `playwright test` directamente como vía principal: asume las dependencias ya preparadas y no publica en `artifacts/` ni genera el PDF.

## Salidas

Última ejecución registrada (2026-12-16), ejecutando `run.cmd`:
**34 condiciones · 34 passed · 0 failed · 0 skipped · exit code 0**.

| Salida | Ubicación |
|---|---|
| Resumen consolidado | [`artifacts/results.md`](artifacts/results.md) |
| Capturas por funcionalidad y condición | [`artifacts/screenshots/`](artifacts/screenshots/) |
| Logs por condición y de ejecución | [`artifacts/logs/`](artifacts/logs/) |
| Trazas de fallos | `artifacts/traces/` (solo cuando la ejecución las publica) |
| Manifiesto de ejecución | [`artifacts/execution.json`](artifacts/execution.json) |
| Entorno de ejecución | [`artifacts/environment.json`](artifacts/environment.json) |
| Reporte de Playwright | [`artifacts/playwright-results.json`](artifacts/playwright-results.json) |
| Informe final | [`artifacts/Black_Box_Test_Report.pdf`](artifacts/Black_Box_Test_Report.pdf) |
| Reporte por funcionalidad | `artifacts/partial-<feature>-report.pdf`, cuando se ejecuta una sola funcionalidad; no reemplaza al informe completo |

Comportamiento y evidencia:

- El runner prepara la invocación en `.runtime/` y publica en `artifacts/` al terminar.
- Si el arranque falla, se conserva el último informe publicado.
- Una ejecución completa reemplaza toda la evidencia; una por funcionalidad actualiza solo sus archivos y escribe un PDF parcial.
- Los nombres de archivo comparten la funcionalidad y el número de condición, así que la evidencia se puede emparejar sin carpetas anidadas.
- Las capturas exitosas se toman cuando las animaciones finitas relevantes terminan; los checkpoints preservan estados intermedios significativos.
- Una captura muestra el estado visible: no demuestra aserciones que la prueba no ejecutó. Revisa logs y trazas antes de compartirlos externamente.
- Determinismo medido: dos corridas consecutivas producen `results.md`, `execution.json`, `environment.json`, `playwright-results.json` y logs idénticos byte a byte. De las 52 capturas, entre 43 y 47 coinciden; el resto puede variar en unos pocos píxeles por el rasterizado de Chromium, y el PDF, que incrusta las capturas, hereda esa variación.
