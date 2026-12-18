# Manual de instalación reproducible y operación local de Veraud

Esta guía te lleva desde cero hasta tener Veraud abierto en el navegador de tu propio equipo Windows. Está pensada para **probar la aplicación en local**: no publica Veraud en Internet y no explica cómo modificar su código (eso último queda en un recuadro de la §3).

Al terminar la instalación y la comprobación (§§2–4), tendrás Veraud funcionando en `http://localhost:7500`. Registrar modelos, credenciales y el primer repositorio ya es uso de la aplicación, y lo cubre el Manual de usuario (§5).

Los comandos aparecen en bloques como este; cópialos tal cual, sin las líneas que empiezan por `#`.

## Índice

1. [Antes de empezar](#1-antes-de-empezar)
2. [Instala Veraud](#2-instala-veraud)
3. [Arranca Veraud](#3-arranca-veraud)
4. [Comprueba que funciona](#4-comprueba-que-funciona)
5. [Primer uso](#5-primer-uso)
6. [Si algo sale mal](#6-si-algo-sale-mal)
7. [Anexo A: Configuración avanzada](#anexo-a-configuración-avanzada)
8. [Anexo B: Saber más](#anexo-b-saber-más)
9. [Anexo C: Copia de seguridad](#anexo-c-copia-de-seguridad)

---

## 1. Antes de empezar

Necesitas esto ya instalado en el equipo; el instalador de la §2 no lo coloca por ti:

- Windows con PowerShell.
- [Git](https://git-scm.com/downloads)
- [uv](https://docs.astral.sh/uv/)
- [fnm](https://github.com/Schniz/fnm), con su integración de shell activada
- [pnpm](https://pnpm.io/) en el `PATH`

En cambio, **no necesitas instalar Node ni Python a mano**: el instalador descarga las versiones fijadas del proyecto (Node según `.nvmrc` y Python 3.13) usando las herramientas anteriores.

Comprueba que las herramientas responden. En una ventana de PowerShell:

```powershell
uv --version
fnm --version
pnpm --version
git --version
```

Cada comando debe mostrar una versión sin dar error. Si alguno falla, instala esa herramienta desde su enlace y vuelve a comprobarlo antes de seguir; la §6 describe el mensaje exacto que verás si te saltas este paso.

![Comprobaciones de versión de las herramientas previas en PowerShell](../../frontend/public/manual/instalacion-versiones.png)

*Figura 1. Las cuatro comprobaciones responden con su versión, sin errores.*

Dos cosas más antes de empezar:

- **La carpeta del proyecto.** Abre PowerShell en la carpeta raíz de Veraud —es la que contiene `scripts\setup_env.ps1`—. Si puedes elegir dónde va, usa una ruta sencilla y sin espacios, como `C:\Veraud`.
- **Conexión a Internet y espacio.** La primera instalación descarga los runtimes y las dependencias; deja también espacio libre para la base de datos y los repositorios que analices después.

- [ ] Las cuatro comprobaciones de versión no dan error.
- [ ] Estoy en la carpeta raíz de Veraud (veo `scripts\setup_env.ps1`).
- [ ] Tengo conexión a Internet para la primera descarga.

## 2. Instala Veraud

1. Abre una ventana de PowerShell en la carpeta raíz de Veraud.
2. Ejecuta el instalador con las opciones recomendadas para probar la aplicación:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1 -Ci -SkipE2E
```

La opción `-SkipE2E` evita descargar las herramientas de pruebas y el navegador Chromium, que no necesitas para usar Veraud. Si algún día quieres ejecutar esas pruebas, repite el comando sin `-SkipE2E`. La instalación se puede repetir sin daño: si ya existe un archivo `.env`, el instalador lo conserva tal cual.

3. Espera a que termine sin cerrar la ventana. Verás cómo van pasando los pasos (runtimes, dependencias de cada componente y preparación de la base de datos). En la primera instalación puede tardar unos minutos, según tu conexión y tu equipo.

Sabrás que ha terminado cuando veas este mensaje:

```text
#### Entorno listo. ####
```

![Final del instalador con el mensaje Entorno listo](../../frontend/public/manual/instalacion-entorno-listo.png)

*Figura 2. El instalador termina con «#### Entorno listo. ####».*

Debajo, el script sugiere arrancar en modo desarrollo; en esta guía seguiremos con el arranque recomendado de la §3, así que no hace falta ejecutar ese comando ahora.

> Si el instalador se detiene con un error, no lo reintentes a ciegas: busca tu caso en la §6.

## 3. Arranca Veraud

1. En la misma ventana de PowerShell, ejecuta:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1
```

La primera vez compila la parte web antes de abrir los servicios, así que puede tardar un poco. Después se abren tres ventanas, una por servicio, y la consola muestra sus direcciones:

| Ventana | Dirección | Qué es |
| --- | --- | --- |
| Frontend | `http://localhost:7500` | La aplicación Veraud en el navegador |
| Backend | `http://localhost:7501/docs` | Documentación de la API del backend |
| Agent-server | `http://localhost:7502/docs` | Documentación del servidor de agentes |

2. Espera unos segundos y abre `http://localhost:7500` en tu navegador.

![Salida del arranque con las tres ventanas y sus direcciones](../../frontend/public/manual/instalacion-servicios.png)

*Figura 3. Salida real de `run-prod.ps1`: tres ventanas abiertas y la dirección de cada servicio.*

**Para detener Veraud**, cierra esas tres ventanas. Cada ventana es un servicio: al cerrarla, ese servicio se detiene. Para volver a arrancarlo, repite el comando de esta sección.

**Para actualizar**, detén los servicios, sustituye el código por la versión nueva, repite la instalación de la §2 y arranca de nuevo con esta sección. Si la versión nueva trae cambios de base de datos, el arranque los aplica; antes de actualizar una instalación con datos, haz la copia del anexo C.

> **Si vas a modificar el código** de Veraud, usa en su lugar `scripts\run-dev.ps1`: recarga automáticamente al cambiar archivos. Las direcciones son las mismas.

> **Precaución si ya usabas Veraud en modo desarrollo:** la demo de esta sección usa la misma base de datos. Haz antes la copia del anexo C.

## 4. Comprueba que funciona

La instalación ha funcionado si se cumple todo esto:

- [ ] `http://localhost:7500` carga la aplicación Veraud.
- [ ] En la cabecera de la aplicación, **«Backend: En línea»** y **«Servidor de agentes: En línea»** aparecen en verde.
- [ ] Opcionalmente, las tres direcciones responden: en otra ventana de PowerShell, cada comando debe devolver `HTTP 200`:

```powershell
Invoke-WebRequest http://localhost:7500/
Invoke-WebRequest http://localhost:7501/docs
Invoke-WebRequest http://localhost:7502/api/status
```

![Comprobación de las tres direcciones con Invoke-WebRequest](../../frontend/public/manual/instalacion-comprobacion.png)

*Figura 4. Las tres direcciones responden con `StatusCode 200`.*

![Cabecera de Veraud con los indicadores de servicios en línea](../../frontend/public/manual/cabecera-servicios.png)

*Figura 5. Los dos indicadores de la cabecera («Backend: En línea» y «Servidor de agentes: En línea») confirman que los servicios responden.*

Si la página no carga o algún indicador no está en verde, pasa a la §6.

## 5. Primer uso

Instalar no incluye ninguna clave de modelo: las credenciales se registran desde la propia aplicación y son necesarias antes de lanzar el primer análisis. En resumen:

1. Ve a **Configuración → Modelos y credenciales** y registra tu proveedor, modelo y credencial.

![Pestaña Modelos y credenciales de Configuración](../../frontend/public/manual/modelos-credenciales.png)

*Figura 6. Pestaña «Modelos y credenciales»: modelos registrados y botón para añadir uno.*

2. Sigue el **Manual de usuario** para registrar tu primer repositorio y analizarlo: empieza por sus secciones «Cómo empezar» y «Registrar un proyecto».

![Pantalla de inicio con el campo Repository URL](../../frontend/public/manual/registro.png)

*Figura 7. El registro de un repositorio empieza en la pantalla de inicio.*

## 6. Si algo sale mal

Busca lo que ves en pantalla y sigue la acción de su fila:

| Qué ves | Qué hacer |
| --- | --- |
| «No se encontró 'uv' / 'fnm' / 'pnpm' en PATH» al ejecutar el instalador | Falta una herramienta previa. Instálala siguiendo la §1 (tiene los enlaces) y comprueba que su comando de versión ya responde. |
| `fnm use` no cambia la versión de Node | Falta la integración de shell de fnm. Activa el hook de shell de [fnm](https://github.com/Schniz/fnm#shell-setup) o ajusta el `PATH`, y vuelve a comprobar `node --version` en una ventana nueva. |
| Un puerto está ocupado (7500, 7501 o 7502) | Suele ser una ventana de Veraud abierta de una sesión anterior: ciérrala y reinténtalo. Si el puerto lo usa otro programa, cambia el que no necesites según el anexo A. |
| La página no carga aunque las ventanas están abiertas | Espera unos segundos tras el arranque. Si sigue sin cargar, abre cada dirección de la tabla de la §3 y anota cuál falla; esa ventana te dirá el error. |
| La aplicación carga, pero un indicador no está en verde | Mira la ventana de ese servicio (backend o agent-server): el error está en sus últimas líneas. Corrige la causa si la ves; si el mensaje es de configuración, revisa el anexo A. |
| El backend indica una variable obligatoria ausente | Tu `.env` quedó incompleto. Compáralo con `.env.template` de la carpeta raíz y completa lo que falte, sin borrar tus valores actuales. |
| El frontend no encuentra el backend tras cambiar puertos o usar Caddy | Las direcciones del frontend se fijan al compilar: define `VITE_BACKEND_URL` y `VITE_AGENT_SERVER_URL` antes de arrancar (anexo A) y vuelve a ejecutar la §3. |

![Error real al arrancar sin el archivo .env](../../frontend/public/manual/instalacion-error-env.png)

*Figura 8. Arranque sin `.env`: el script pide ejecutar primero el instalador.*

Si el problema persiste, guarda la salida completa de la ventana que falla (desde el primer error hasta el final) antes de reintentar: es lo que necesitará quien te ayude a resolverlo. No borres la carpeta del proyecto a ciegas: dentro guarda tu base de datos y tus repositorios analizados.

## Anexo A: Configuración avanzada

Esto no es necesario para una instalación normal. Solo lo necesitarás si un puerto está ocupado, si cambias las direcciones o si optas por publicar la aplicación tras Caddy en tu red local.

La configuración vive en el archivo `.env` de la carpeta raíz. La plantilla `.env.template` ya trae valores correctos para empezar; no hace falta que la modifiques. Trata tu `.env` como un archivo privado: no lo subas a Git ni compartas las claves que pueda contener.

- **Puertos.** Si el 7500, 7501 o 7502 están ocupados, cambia `PORT_FRONTEND`, `PORT_BACKEND` o `PORT_AGENTSERVER` en `.env` por puertos libres antes de arrancar (§3).
- **Direcciones del frontend.** Si cambias puertos o usas Caddy, define también `VITE_BACKEND_URL` y `VITE_AGENT_SERVER_URL` en `.env` **antes** de arrancar: quedan grabadas durante la compilación del frontend y cambiarlas después obliga a recompilar.
- **Opciones del arranque de demo.** `run-prod.ps1 -SkipMigrate` omite aplicar migraciones si ya están aplicadas, y `-SkipBuild` reutiliza el frontend ya compilado si no ha cambiado.
- **Caddy (opcional).** Con los servicios arrancados según la §3, instala Caddy fuera del proyecto y ejecútalo desde la carpeta raíz con `caddy run`; el repositorio trae un `Caddyfile` de ejemplo que publica Veraud en `http://localhost:8080`. Si quieres que el frontend hable a través de Caddy, define antes del arranque `VITE_BACKEND_URL=http://localhost:8080/api/backend` y `VITE_AGENT_SERVER_URL=http://localhost:8080/api/agent-server` en `.env`. Este ejemplo no configura dominio ni TLS, y los puertos 7500–7502 siguen siendo accesibles directamente en tu red: no lo presentes como despliegue público.

## Anexo B: Saber más

- **Qué se instala.** Tres servicios en un único equipo: la interfaz web (puerto 7500), el backend (7501) y el agent-server (7502), con una base de datos SQLite y los repositorios analizados guardados en disco dentro de la carpeta del proyecto. No se reparten datos entre máquinas.
- **Reproducibilidad.** El instalador usa versiones fijadas (Node desde `.nvmrc`, Python 3.13 y dependencias con lockfiles estrictos) para que la instalación sea repetible entre equipos. Las credenciales de modelos, en cambio, no forman parte de la instalación: se registran desde la interfaz (§5) y las salidas de los modelos reales pueden variar entre ejecuciones.
- **Limitaciones conocidas.** Veraud en local no incluye servicio de Windows, Docker, TLS ni autenticación de acceso, y la demo de la §3 usa herramientas de demostración local (`vite preview` y ejecución de TypeScript sin compilar del lado del backend). Publicarlo en Internet requiere añadir todo eso, además de bloquear el acceso directo a los puertos 7500–7502 y proteger los datos.
- **Para desarrollar o ejecutar pruebas** sobre el propio código, consulta el `README.md` del repositorio y `TESTING.md`; no son necesarios para usar Veraud.

## Anexo C: Copia de seguridad

Haz una copia antes de actualizar (§3) o de restaurar otra instalación. Con los servicios detenidos (ventanas cerradas, §3), copia como mínimo, dentro de la carpeta del proyecto:

- `appdata/database.db`
- `appdata/workspace/`
- `appdata/provider-quotas.sqlite3`, si existe
- `.veraud-artifacts/`, si tu configuración lo usa
- `.env`, porque puede contener secretos

Para restaurar: sustituye esos elementos por tu copia, aplica las migraciones y arranca según la §3:

```powershell
cd backend
pnpm prisma migrate deploy
```

Después repite la comprobación de la §4. Si una actualización ya modificó la base de datos, la copia es la vía segura de vuelta: no improvises migraciones inversas.
