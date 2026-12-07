# Instalación y reproducibilidad

Este manual describe cómo preparar Veraud de forma repetible, con versiones y dependencias fijadas. Está dirigido a desarrolladores y operadores; para el uso de la aplicación véase [`usuario.md`](usuario.md) y para el despliegue operativo [`despliegue.md`](despliegue.md).

## 1. Alcance

| Se puede reproducir | No se puede reproducir de forma estricta |
| --- | --- |
| Versión de Node y Python. | Salidas de modelos reales: pueden variar entre ejecuciones. |
| Árbol de dependencias (lockfiles). | Repositorios GitHub remotos si no se fija un commit. |
| Esquema y migraciones de la base de datos. | Cambios no confirmados en el código analizado. |
| Puertos y variables de entorno. | Resultados de pruebas *live* que acceden a red o a modelos. |
| Fixtures aislados de E2E (commits y fechas fijos). | — |

Las comprobaciones de este manual no ejecutan modelos reales. Las credenciales de modelo se registran desde la propia interfaz, en *Configuración → Modelos y credenciales*, y se envían en cada ejecución; `LLM_API_KEY` en `.env` solo es necesaria para runners standalone del agent-server. Los resultados que dependen de modelos no son deterministas.

## 2. Fuentes de verdad

| Archivo | Qué fija | Observación |
| --- | --- | --- |
| `.nvmrc` | Node `26` | `fnm install` lo lee desde la raíz. |
| `pyproject.toml` | Python `>=3.13` | Requisito del servicio `agent-server`. |
| `uv.lock` | Versiones exactas de Python y dependencias | Usar `uv sync --locked`. |
| `backend/pnpm-lock.yaml` | Dependencias del backend | Usar `pnpm install --frozen-lockfile`. |
| `frontend/pnpm-lock.yaml` | Dependencias del frontend | Igual. |
| `e2e/pnpm-lock.yaml` | Dependencias de Playwright | El script las instala con `pnpm install --frozen-lockfile`. |
| `backend/package.json`, `frontend/package.json`, `e2e/package.json` | Versión de pnpm | `packageManager: pnpm@12.6.0`, reflejado también en los lockfiles. |
| `.env.template` | Plantilla de configuración | Incluye los valores necesarios para la web; `LLM_API_KEY` y las variables `VITE_*` quedan comentadas. |
| `backend/prisma/` | Esquema y migraciones | `prisma generate` + `prisma migrate dev`. |

## 3. Instalación limpia

### 3.1 Requisitos previos

- `uv`
- `fnm` con integración de shell activa
- `pnpm` en el `PATH`
- Acceso a red para descargar dependencias la primera vez

### 3.2 Preparación

Desde la raíz del repositorio, en PowerShell:

```powershell
.\scripts\setup_env.ps1
```

El script crea `.env` desde `.env.template` si no existe, instala los runtimes fijados, las dependencias con lock estricto, el cliente y las migraciones de la base de datos, y las dependencias y el navegador de E2E. Detiene la ejecución si algún paso falla.

Opciones:

- `-Ci`: usa `prisma migrate deploy` en lugar de `prisma migrate dev`; útil para preparar una demo local de producción.
- `-SkipE2E`: omite dependencias y navegador de Playwright.

La plantilla ya incluye los valores necesarios para la aplicación web, entre ellos `HOST=http://localhost`. `LLM_API_KEY` aparece comentada: es opcional para la web, donde la credencial se registra en *Configuración → Modelos y credenciales*. Solo descoméntala para runners standalone del agent-server.

> Nunca confirmes `.env` ni una clave real en el repositorio.

## 4. Configuración y arranque

### Variables de entorno

| Variable | Obligatoria | Consumida por | Uso |
| --- | --- | --- | --- |
| `PORT_FRONTEND` | Sí en la práctica | frontend | Puerto de Vite; defecto `7500`. |
| `PORT_BACKEND` | Sí | backend | Puerto HTTP del backend. |
| `PORT_AGENTSERVER` | Sí | backend y agent-server | Puerto del servidor de agentes. |
| `DATABASE_URL` | Sí | backend | Ruta de la base SQLite. |
| `HOST` | Sí | backend | Orígenes CORS. |
| `LLM_API_KEY` | No para la web | agent-server | Fallback para runners standalone; la web usa la credencial configurada en la interfaz. |
| `WORKSPACE_DIR` | No | backend | Ubicación alternativa de los checkouts. |
| `PROVIDER_QUOTA_PATH` | No | agent-server | Ledger global de cuotas. |
| `AGENT_SERVER_SMOKE_MODELS` | No | agent-server | Modelos offline solo para pruebas live; nunca en producción. |
| `LANGSMITH_*` | No | agent-server | Trazabilidad opcional. |

Las variables `VITE_BACKEND_URL` y `VITE_AGENT_SERVER_URL` se leen desde `.env` en la raíz; la plantilla las incluye comentadas con los valores por defecto `http://localhost:7501` y `http://localhost:7502`. `vite.config.ts` usa `envDir: ".."`.

### Arranque

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-dev.ps1
```

El script abre tres ventanas y muestra PIDs y URLs. Cierra una ventana para detener ese servicio.

### Demo local en modo producción

Con el entorno ya instalado, detén los servicios de desarrollo antes de ejecutar:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1
```

El script aplica `prisma migrate deploy`, prepara la documentación WebSocket, compila el frontend y abre tres ventanas: Uvicorn sin reload, backend con `tsx` sin watch y frontend compilado con `vite preview`. Muestra PIDs y URLs; cierra cada ventana para detener su servicio. Se usa el mismo `.env` y la misma base de datos que en desarrollo: respalda los datos importantes antes de aplicar migraciones.

Opciones:

- `-SkipMigrate`: omite las migraciones si ya las aplicaste.
- `-SkipBuild`: reutiliza `frontend/dist`; requiere un build existente. No incorpora cambios recientes de código ni de configuración del frontend.

Las direcciones `VITE_BACKEND_URL` y `VITE_AGENT_SERVER_URL` quedan grabadas al compilar. Los valores predeterminados sirven para `localhost:7501` y `localhost:7502`; si cambias esos puertos, define las direcciones antes del build. `HOST` controla los orígenes CORS, no la dirección de escucha; para esta demo local funciona `http://localhost`, pues el backend admite los puertos locales.

No se recarga el código automáticamente: reinicia los servicios y recompila el frontend cuando corresponda. El script rechaza `AGENT_SERVER_SMOKE_MODELS` activo, tanto en el entorno como en `.env`.

Esto es una **demo local del build de producción**, no un despliegue público: `vite preview` no sustituye a un servidor web de producción y el backend todavía necesita `tsx` de las dependencias de desarrollo. No instala servicios de Windows ni reinicia procesos ante fallos.

### Comprobación

```powershell
Invoke-WebRequest http://localhost:7502/api/status
Invoke-WebRequest http://localhost:7501/docs
Invoke-WebRequest http://localhost:7500/
```

Las tres deben responder HTTP 200. Los puertos se leen del `.env`; usa los valores configurados.

## 5. Reproducibilidad de pruebas

### Catálogo de integración

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\integration-tests.ps1
```

Ejecuta backend, agent-server y frontend. El propio script declara fallos preexistentes tolerados; hay que leer el resumen final en lugar de esperar una salida completamente verde. `-Full` añade las suites completas, que también tienen fallos conocidos.

### E2E aislado

```powershell
cd e2e
pnpm test
```

Cada ejecución reconstruye `e2e/.appdata/`: base SQLite sembrada desde migraciones, repositorio sintético con ramas `main` y `feature/sample`, y commits con fechas fijas. Los datos quedan confinados en `e2e/.appdata/`. Los servicios se levantan en `7600/7601/7602`.

Las pruebas *live* son opt-in y no son reproducibles:

```powershell
$env:VERAUD_E2E_LIVE=1
$env:AGENT_SERVER_SMOKE_MODELS=1   # solo smoke offline
pnpm test
```

No habilitar `VERAUD_E2E_LIVE` en CI: accede a GitHub o a rutas de modelos reales.

### Determinismo de artefactos

Los informes Word se generan sin llamadas a modelos: el mismo JSON canónico y la misma versión de presentación producen bytes idénticos. Los resultados de auditoría que dependen de modelos no son deterministas; para comparar, usa los fixtures E2E o el modo smoke.

## 6. Brechas conocidas

No hay brechas pendientes.

## 7. Solución de problemas

| Síntoma | Causa probable | Acción |
| --- | --- | --- |
| `fnm use` no cambia `node --version`. | Integración de shell no instalada. | Según el shell, instalar el hook de fnm o fijar el PATH manualmente. |
| El backend dice que falta una variable mandatory. | `.env` sin `HOST` u otras variables. | Completar `.env` desde la sección 4. |
| Un runner standalone falla por falta de clave. | Falta `LLM_API_KEY` en `.env`. | Añadir la clave solo para ese runner; la app web no la necesita. |
| `pnpm install --frozen-lockfile` falla. | Lockfile desactualizado. | No regenerarlo salvo cambio intencionado; revisa el diff de `package.json`. |
| `uv sync --locked` falla. | `uv.lock` no coincide con `pyproject.toml`. | Revisa el cambio de dependencias antes de actualizar el lock. |
| Prisma no puede ejecutar motores de nativos. | Builds bloqueados por pnpm. | Revisar `backend/pnpm-workspace.yaml` (`allowBuilds`). |
| Un puerto está ocupado. | Servicio previo aún en ejecución. | Cambiar el puerto en `.env` o detener el servicio previo. |
| Las pruebas E2E usan datos fuera del entorno aislado. | Se ejecutaron fuera de `e2e/` o con variables live. | Usar `cd e2e && pnpm test` sin `VERAUD_E2E_LIVE`. |

## 8. Matriz rápida

| Elemento | Valor / comando |
| --- | --- |
| Node | `26` (`.nvmrc`) |
| Python | `3.13` recomendado (`uv python install 3.13`) |
| pnpm | `12.6.0` (`packageManager`) |
| Dependencias Python | `uv sync --locked` |
| Dependencias Node | `pnpm install --frozen-lockfile` |
| Base de datos | `pnpm prisma generate` + `pnpm prisma migrate dev` |
| Arranque | `scripts/run-dev.ps1` |
| Demo local de producción | `scripts/run-prod.ps1` |
| Integración | `integration-tests.ps1` |
| E2E | `cd e2e && pnpm test` |
| Puertos por defecto | `7500` / `7501` / `7502` |
| Puertos E2E | `7600` / `7601` / `7602` |
