# Manual de despliegue de Veraud

Este manual describe cómo preparar, ejecutar, verificar y operar Veraud en un equipo Windows. Distingue entre el entorno de desarrollo, la demo local con perfil de producción y una exposición mediante Caddy.

> **Alcance:** el repositorio soporta desarrollo local, demo local con build de producción y proxy inverso opcional con Caddy. No incluye Docker, systemd, servicio de Windows, TLS automático, alta disponibilidad ni un proceso de release publicado.

## 1. Estado del soporte

| Escenario | Estado | Qué ofrece |
| --- | --- | --- |
| Desarrollo local | Soportado | Vite con recarga, backend con watch y agent-server con recarga. |
| Demo local en modo producción | Soportado | Migraciones `deploy`, build del frontend y servicios sin watch. |
| Reverse proxy con Caddy | Incluido, no automatizado | `Caddyfile` de ejemplo en el puerto `8080`. |
| Servidor público | No soportado por scripts | Requiere TLS, gestión de procesos, backups y endurecimiento adicional. |
| Docker / systemd / servicio Windows | No incluido | No hay artefactos de despliegue en el repositorio. |

## 2. Arquitectura de referencia

| Componente | Tecnología | Puerto por defecto | Función |
| --- | --- | ---: | --- |
| Frontend | Vite + React | `7500` | Interfaz web. |
| Backend | Fastify + TypeScript | `7501` | API HTTP, WebSocket, acceso a SQLite y orquestación. |
| Agent-server | FastAPI + Python | `7502` | Pipelines de análisis y ejecución de agentes. |
| Caddy | Proxy inverso opcional | `8080` | Publica frontend y enruta `/api/backend/*` y `/api/agent-server/*`. |

La base de datos es SQLite y las copias de trabajo de los repositorios se guardan en disco. El despliegue está pensado para un único host; no reparte estado entre varias máquinas.

## 3. Requisitos

- Windows con PowerShell.
- [uv](https://docs.astral.sh/uv/)
- [fnm](https://github.com/Schniz/fnm) con integración de shell.
- [pnpm](https://pnpm.io/) en el `PATH`.
- Git.
- Acceso a red la primera vez que se descargan dependencias.
- Espacio suficiente para checkouts, base de datos, artefactos y logs.

Versiones fijadas por el repositorio:

| Archivo | Qué fija |
| --- | --- |
| `.nvmrc` | Node `26`. |
| `agent-server/pyproject.toml` | Python `>=3.13`. |
| `agent-server/uv.lock` | Dependencias Python exactas. |
| `backend/pnpm-lock.yaml` | Dependencias del backend. |
| `frontend/pnpm-lock.yaml` | Dependencias del frontend. |
| `e2e/pnpm-lock.yaml` | Dependencias de Playwright y del generador de manuales. |

## 4. Preparación del entorno

Desde la raíz del repositorio:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1
```

El script:

1. crea `.env` desde `.env.template` si no existe;
2. instala los runtimes fijados;
3. instala dependencias con lockfiles estrictos;
4. genera el cliente Prisma y aplica migraciones;
5. instala Playwright y el navegador Chromium.

Opciones:

```powershell
# Migraciones con prisma migrate deploy, útil para una demo de producción local.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1 -Ci

# Omitir Playwright si no se van a ejecutar pruebas E2E ni generar manuales.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1 -SkipE2E
```

## 5. Configuración

`.env` se lee desde la raíz. La plantilla `.env.template` contiene los valores mínimos.

| Variable | Obligatoria | Componente | Uso |
| --- | :---: | --- | --- |
| `PORT_FRONTEND` | Práctica | Frontend | Puerto de Vite. Defecto: `7500`. |
| `PORT_BACKEND` | Sí | Backend | Puerto HTTP. Defecto: `7501`. |
| `PORT_AGENTSERVER` | Sí | Backend y agent-server | Puerto del agent-server. Defecto: `7502`. |
| `DATABASE_URL` | Sí | Backend | Ruta SQLite. Defecto: `file:../appdata/database.db`. |
| `HOST` | Sí | Backend | Orígenes CORS permitidos. No es la dirección de escucha. |
| `VITE_BACKEND_URL` | Condicional | Frontend | URL del backend embebida en el build. |
| `VITE_AGENT_SERVER_URL` | Condicional | Frontend | URL del agent-server embebida en el build. |
| `LLM_API_KEY` | No para la web | Agent-server | Solo runners standalone. La web usa credenciales de la interfaz. |
| `WORKSPACE_DIR` | No | Backend y agent-server | Ubicación alternativa de los checkouts. |
| `PROVIDER_QUOTA_PATH` | No | Agent-server | Ledger persistente de cuotas RPM/TPM. |
| `AGENT_SERVER_SMOKE_MODELS` | Solo pruebas | Agent-server | Modelos offline para E2E live. Nunca en producción. |
| `LANGSMITH_*` | No | Agent-server | Trazas opcionales. |

> **Importante:** `VITE_BACKEND_URL` y `VITE_AGENT_SERVER_URL` se graban durante el build del frontend. Si cambias puertos o usas Caddy, defínelas antes de compilar.

> **Nunca** confirmes `.env` ni claves reales en el repositorio.

## 6. Arranque en desarrollo

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-dev.ps1
```

El script abre tres ventanas y muestra PIDs y URLs. Cerrar una ventana detiene ese servicio.

Arranque manual alternativo:

```powershell
cd agent-server
uv run dev

cd ..\backend
pnpm run dev

cd ..\frontend
pnpm run dev
```

## 7. Demo local con perfil de producción

Prepara el entorno con migraciones de despliegue:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1 -Ci
```

Después:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1
```

El script:

- aplica `prisma migrate deploy`;
- prepara y valida la documentación WebSocket;
- compila el frontend;
- abre Uvicorn sin reload, backend con `tsx` sin watch y `vite preview`.

Opciones:

```powershell
# Si las migraciones ya se aplicaron.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1 -SkipMigrate

# Si frontend/dist ya está actualizado.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1 -SkipBuild
```

> **Precaución:** `run-prod.ps1` usa el mismo `.env` y la misma base de datos que desarrollo. Haz backup antes de aplicar migraciones. `vite preview` no es un servidor web de producción.

## 8. Exposición con Caddy

El repositorio incluye un `Caddyfile` de ejemplo en el puerto `8080`:

```text
:8080 {
    handle_path /api/agent-server/* {
        reverse_proxy localhost:7502
    }

    handle_path /api/backend/* {
        reverse_proxy localhost:7501
    }

    handle {
        reverse_proxy localhost:7500
    }
}
```

Para usarlo:

1. Levanta los tres servicios de Veraud.
2. Instala Caddy de forma externa al repositorio.
3. Ejecuta Caddy desde la raíz:

```powershell
caddy run
```

4. Comprueba `http://localhost:8080/`.

Si el frontend debe hablar a través de Caddy, define las URLs antes del build:

```dotenv
VITE_BACKEND_URL=http://localhost:8080/api/backend
VITE_AGENT_SERVER_URL=http://localhost:8080/api/agent-server
```

Después recompila:

```powershell
cd frontend
pnpm build
```

> **Nota:** este `Caddyfile` no configura un dominio ni TLS. Para exposición pública hay que añadir el bloqueo de acceso directo a `7500/7501/7502`, reglas de firewall, TLS y gestión de procesos.

## 9. Base de datos, migraciones y backup

### Migraciones

Desarrollo:

```powershell
cd backend
pnpm prisma migrate dev
```

Despliegue:

```powershell
cd backend
pnpm prisma migrate deploy
```

### Backup

Con los servicios detenidos, copia como mínimo:

- `appdata/database.db`;
- `appdata/workspace/`;
- `appdata/provider-quotas.sqlite3`, si existe;
- `.veraud-artifacts/`, si tu configuración lo usa;
- `.env` o los secretos equivalentes.

Para una copia consistente de SQLite, usa la copia online de SQLite o detén el backend antes de copiar el archivo.

### Restauración

1. Detén los servicios.
2. Restaura la base de datos, el workspace y los artefactos.
3. Ejecuta `pnpm prisma migrate deploy`.
4. Arranca y verifica las URLs de la sección 10.

## 10. Comprobación del despliegue

Con los puertos por defecto:

```powershell
Invoke-WebRequest http://localhost:7502/api/status
Invoke-WebRequest http://localhost:7501/docs
Invoke-WebRequest http://localhost:7500/
```

Las tres deben responder `HTTP 200`. Si cambiaste puertos, usa los valores de `.env`.

Checklist mínima:

- [ ] El frontend carga.
- [ ] El backend responde en `/docs`.
- [ ] El agent-server responde en `/api/status`.
- [ ] El indicador de servicios de la interfaz está en verde.
- [ ] Se puede registrar un repositorio.
- [ ] Se puede analizar una versión.
- [ ] La base de datos y el workspace apuntan a rutas persistentes.
- [ ] Existe un backup reciente.
- [ ] `.env` no está en Git.

## 11. Actualización y rollback

Procedimiento recomendado:

1. Haz backup.
2. Detén los servicios.
3. Actualiza el código.
4. Instala dependencias con lockfile.
5. Aplica migraciones.
6. Recompila el frontend.
7. Arranca los servicios.
8. Ejecuta la checklist de la sección 10.

Comandos orientativos:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1 -Ci
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1
```

Rollback: restaura el backup, vuelve a la revisión anterior del código, instala sus dependencias con lockfile y arranca. Si una migración ya modificó la base de datos, el backup es la vía segura; no ejecutes migraciones inversas improvisadas.

## 12. Seguridad operativa

- No expongas `7501` ni `7502` directamente a Internet.
- Usa Caddy o un proxy equivalente como única entrada.
- Configura TLS si habrá acceso fuera de `localhost`.
- Restringe `HOST` a los orígenes reales.
- No uses `AGENT_SERVER_SMOKE_MODELS` fuera de pruebas.
- Protege `.env`, la base de datos y el workspace.
- En Windows, las credenciales de proveedor usan cifrado DPAPI; no copies el workspace o los secretos entre usuarios o máquinas sin un plan de migración.
- Revisa el tamaño de logs, checkouts y artefactos; añade una política de retención.

## 13. Solución de problemas

| Síntoma | Causa probable | Acción |
| --- | --- | --- |
| `fnm use` no cambia Node | Falta integración de shell | Configurar el hook de fnm o ajustar `PATH`. |
| El backend indica una variable obligatoria ausente | `.env` incompleto | Completar desde `.env.template`. |
| Un runner standalone falla por falta de clave | `LLM_API_KEY` ausente | Añadirla solo para ese runner; la web no la necesita. |
| `pnpm install --frozen-lockfile` falla | Lockfile desactualizado | Revisar el diff antes de regenerarlo. |
| `uv sync --locked` falla | `uv.lock` no coincide | Revisar el cambio de dependencias. |
| Prisma no puede ejecutar motores nativos | Builds bloqueados por pnpm | Revisar `backend/pnpm-workspace.yaml` (`allowBuilds`). |
| Un puerto está ocupado | Servicio previo activo | Detenerlo o cambiar el puerto en `.env`. |
| El frontend apunta al backend equivocado | `VITE_*` no se definió antes del build | Recompilar con las URLs correctas. |
| Las pruebas E2E usan datos del entorno real | Se ejecutaron con variables live | Usar `cd e2e && pnpm test` sin `VERAUD_E2E_LIVE`. |

## 14. Limitaciones conocidas

- No hay un servicio de Windows, unidad systemd ni manifiesto de contenedores.
- No hay TLS ni autenticación de proxy configurados por defecto.
- `vite preview` es una demo local, no un servidor de producción.
- El backend se ejecuta con `tsx` incluso en la demo de producción.
- SQLite y el workspace local implican un único host y una única copia de datos.
- Las salidas de modelos no son deterministas; los resultados de auditoría pueden variar.

## 15. Referencias

- `README.md`
- `manual/fuentes/instalacion-y-reproducibilidad.md`
- `docs/backend/README.md`
- `docs/agent-server/README.md`
- `docs/frontend/project-detail-navigation.md`
- `frontend/public/manual/`
