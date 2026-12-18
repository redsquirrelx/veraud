# Veraud

Veraud is a tool for exploring and assessing the quality of software projects. It lets you register GitHub repositories, analyze their structure, and run maintainability, security, and functional adequacy audits. You can review findings and their evidence, then create verification suites to check findings against other revisions.

Veraud brings project management, audits, and results together in a web interface. Its findings are intended to support code review and understanding; they do not replace the judgment of the people developing or maintaining the project.

## Requirements
- [pnpm](https://github.com/pnpm/pnpm)
- [fnm](https://github.com/Schniz/fnm)
- [uv](https://github.com/astral-sh/uv)

#### Troubleshooting
- If you have any issues with fnm, follow the [shell setup guide](https://github.com/Schniz/fnm#shell-setup)

## Preparation

**Windows:** from the repository root, prepare the shared environment once. This setup is used for both development and the local production-mode demo:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1
```

It creates `.env` from `.env.template` if needed, installs the pinned Node/Python runtimes and dependencies, generates the Prisma client and applies migrations. Run it once, then repeat it only when dependencies or the environment need refreshing. Use `-SkipE2E` to skip Playwright dependencies. Use `-Ci` to apply migrations with `prisma migrate deploy` instead of `migrate dev` (recommended when preparing a local production-mode demo).

### Start the services

From the repository root, open one terminal and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-dev.ps1
```

It opens three windows (agent-server, backend, frontend), reads their ports from `.env` and prints the URLs. Close a window to stop that service.

For a local demo of the production build, you can prepare with `-Ci` as shown above, then run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1
```

It applies pending migrations, prepares the WebSocket docs, builds the frontend and starts Uvicorn (no reload), the backend (no watch) and `vite preview` on `frontend/dist`. Options: `-SkipMigrate`, `-SkipBuild`. It reuses the same `.env` and database as development; back up important data before running migrations. This is for a local demo, not a public production deployment.

Both scripts use the ports in `.env`: frontend `7500`, backend `7501`, agent-server `7502` by default. If you change the ports, set `VITE_BACKEND_URL` and `VITE_AGENT_SERVER_URL` in `.env` before building the frontend.

### Run manually (optional)

You can also start each service from its own directory:

```bash
cd agent-server && uv run dev     # http://localhost:7502
cd backend && pnpm run dev        # http://localhost:7501/docs (predev prepares WS docs)
cd frontend && pnpm run dev       # http://localhost:7500
```

## API documentation

Exported OpenAPI/AsyncAPI specifications are in [`docs/api/`](docs/api/README.md); regenerate them with `scripts/export-api-specs.ps1` while the services are running.

- Backend: `http://localhost:7501/docs` (Swagger UI), `/docs/json` (OpenAPI), `/docs/asyncapi` (WebSocket portal). See [`docs/backend/README.md`](docs/backend/README.md).
- Agent-server: `http://localhost:7502/docs` (Swagger UI), `/redoc`, `/openapi.json`. See [`docs/agent-server/README.md`](docs/agent-server/README.md).

The frontend header has **Backend docs** and **Agent-server docs** links; they use `VITE_BACKEND_URL` and `VITE_AGENT_SERVER_URL` from the repository `.env` (defaults to the ports above).

## Adecuación Funcional: ejecución reproducible (entrega EP-004)

Esta sección basta para reproducir los resultados entregados del agente de
Adecuación Funcional (`agent-server/src/server/agents/functional_adequacy`).
No hace falta levantar frontend, backend ni base de datos, y no se usa ningún LLM:
la verificación es **determinista** (misma entrada ⇒ mismos bytes de salida).

### 1. Requisitos previos

| Herramienta | Versión usada | Nota |
|---|---|---|
| [uv](https://github.com/astral-sh/uv) | 0.13.0 | Instala Python y las dependencias fijadas en `agent-server/uv.lock` |
| Python | 3.13 (CPython) | uv lo descarga automáticamente si no está instalado |
| git | 2.53 | Para descargar el repositorio de prueba en su commit fijo |
| make | opcional | Solo atajos; todos los pasos tienen su comando `uv` equivalente |

Se necesita acceso a internet la primera vez: GitHub (repositorios de prueba) y
Hugging Face (modelo `sentence-transformers/all-MiniLM-L6-v2`, ~90 MB, revisión
fijada). Las ejecuciones siguientes reutilizan ambas cachés.

**Variables de entorno:** ninguna es obligatoria. En concreto **no** se necesita
`LLM_API_KEY` ni `PYTHONHASHSEED` (la verificación de determinismo prueba
precisamente que la salida no depende de él). Opcional: `HF_HOME` para cambiar
la ubicación de la caché del modelo.

### 2. Instalación

Desde la raíz del repositorio:

```bash
uv sync --project agent-server        # equivalente: make fa-install
```

### 3. Casos de prueba fijados

Cada caso está en `datasets/functional_adequacy/<caso>/`, con tres archivos:

- `case.json`: repositorio público, tag y **commit exacto**, más los parámetros del
  agente (verificador determinista, modelo y revisión SBERT, CPU, top-k 5,
  similitudes redondeadas a 4 decimales).
- `requirements.json`: 9 requisitos funcionales con sus términos de aceptación.
- `ground_truth.json`: etiqueta manual de cada requisito (implementado / parcial /
  no implementado), justificada con `archivo:línea` del repositorio. Las etiquetas
  se fijaron antes de ejecutar el agente y no se modificaron después.

| Caso | Repositorio | Commit | Origen | Duración aprox. (CPU) |
|---|---|---|---|---|
| `flask-3.1.0` | [pallets/flask](https://github.com/pallets/flask) 3.1.0 | `ab8149664182b662453a563161aa89013c806dc9` | Protocolo experimental, REP-002 | ~40 s |
| `fastapi-0.143.0` | [fastapi/fastapi](https://github.com/fastapi/fastapi) 0.143.0 | `f5c6e9b4f9cadc1bf0f9a1fd672e621206b63007` | Protocolo experimental, REP-001 | ~3,5 min |
| `itsdangerous-2.2.0` | [pallets/itsdangerous](https://github.com/pallets/itsdangerous) 2.2.0 | `096c8d42545d3b68ea21a4f890fb2b2d8979c0bd` | Repositorio Python pequeño (REP-003) | ~10 s |
| `django-5.1.4` | [django/django](https://github.com/django/django) 5.1.4 | `2d4add11fd57b05f7ea48e8b3e89e743c9871aa3` | Repositorio Python grande | ~4,5 min |
| `requests-2.32.3` | [psf/requests](https://github.com/psf/requests) v2.32.3 | `0e322af87745eff34caffe4df68456ebc20d9068` | Repositorio Python pequeño | ~25 s |

En FastAPI, `case.json` sube `max_fragments` a 3000 porque, con el límite por
defecto de 500, los archivos de `docs_src/` (que van antes en orden alfabético)
lo llenaban antes de llegar al paquete `fastapi/`.

Django es el caso más grande (6827 archivos versionados). Su `case.json` declara
`repository.exclude_paths: ["docs/", "tests/"]`: esos directorios se sacan del árbol
de trabajo con `git sparse-checkout`, así que no se analizan ni entran en el hash
del árbol (se analizan 3701 archivos). Además sube `max_fragments` a 4000 (genera
2417 fragmentos). Ambos ajustes solo afectan a este caso; los otros tres no
declaran exclusiones y su salida no cambia.

### 4. Ejecutar todos los casos (un solo comando)

```bash
uv run --project agent-server python scripts/functional_adequacy/run_all_cases.py
# equivalente: make fa-run-all
```

Ejecuta los 5 casos, compara cada uno con `expected/`, genera
`results/summary_metrics.json`, lo compara con `expected/summary_metrics.json` y
termina con `RESULTADO: TODOS LOS CASOS COINCIDEN con expected/` (código 0).
Tarda unos 9 minutos en CPU (538 s en la ejecución de referencia).

Para un solo caso:

```bash
uv run --project agent-server python scripts/functional_adequacy/run_functional_adequacy.py --case <caso>
# equivalente: make fa-run CASE=<caso>
```

Cada ejecución genera:

| Archivo | Contenido |
|---|---|
| `logs/run_<caso>.log` | Log completo (INFO): parámetros, commit de VERAUD, versiones de Python y paquetes, SHA256 de la entrada (árbol del repositorio, requisitos, caso) y de la salida, clasificación de cada requisito y métricas |
| `results/<caso>.json` | Resultado completo, claves ordenadas: modo basado en requisitos y modo exploratorio |
| `results/<caso>_metrics.json` | Métricas del caso, claves ordenadas |

El log incluye marcas de tiempo y duraciones, por lo que **no** se compara byte
a byte. Los archivos de `results/` sí son deterministas. Los logs de las
ejecuciones de referencia están versionados en `logs/` (solo informativos: una
ejecución nueva los sobrescribe y `git diff logs/` muestra las diferencias).

### 5. Métricas

Por caso, en `results/<caso>_metrics.json`:

- `requirements_coverage`: requisitos implementados (`cumple`), parciales
  (`evidencia_insuficiente`) y no implementados (`no_cumple`), con sus proporciones.
- `findings.by_severity`: hallazgos por severidad. Requisito `no_cumple` ⇒ alta,
  `evidencia_insuficiente` ⇒ media. Hallazgos exploratorios: `no_verificado` ⇒ media,
  `probable` ⇒ baja, `confirmado` ⇒ informativa.
- `traceability.ratio`: hallazgos con evidencia `archivo:línea` / total de hallazgos.
- `ground_truth`: accuracy, precision, recall y F1 (clase positiva `implementado`),
  sus macro-promedios, métricas por clase, matriz de confusión y detalle por requisito.

Agregadas, en `results/summary_metrics.json` (`make fa-summary`): métricas de cada
caso y, sobre los 45 requisitos juntos, la matriz de confusión combinada, accuracy,
P/R/F1 micro (con una etiqueta por requisito coinciden con la accuracy), macro por
clase y de la clase `implementado`, la media de cada métrica entre casos, la
trazabilidad y los hallazgos por severidad sumados.

Las reglas exactas están en cada archivo, bajo `definitions`. Resultados de la
ejecución de referencia (copiados de `expected/`):

| Caso | Accuracy | P / R / F1 (`implementado`) | Macro-F1 | Trazabilidad | Hallazgos alta / media / baja / informativa |
|---|---|---|---|---|---|
| `django-5.1.4` | 1.0 | 1.0 / 1.0 / 1.0 | 1.0 | 1.0 | 2 / 5 / 283 / 184 |
| `fastapi-0.143.0` | 1.0 | 1.0 / 1.0 / 1.0 | 1.0 | 1.0 | 2 / 46 / 1817 / 4999 |
| `flask-3.1.0` | 0.8889 | 1.0 / 0.8333 / 0.9091 | 0.8586 | 1.0 | 2 / 11 / 276 / 855 |
| `itsdangerous-2.2.0` | 0.8889 | 1.0 / 1.0 / 1.0 | 0.7778 | 1.0 | 1 / 9 / 45 / 131 |
| `requests-2.32.3` | 1.0 | 1.0 / 1.0 / 1.0 | 1.0 | 1.0 | 2 / 15 / 63 / 115 |
| **Agregado (45 req.)** | 0.9556 | 1.0 / 0.9667 / 0.9831 | 0.9213 | 1.0 | 9 / 86 / 2484 / 6284 |

Hay dos errores, los dos en requisitos difíciles conservados a propósito:
`REQ-FL-009` (Flask) no declara términos de aceptación y se clasifica solo por
similitud (implementado ⇒ parcial), y `REQ-ITS-009` (itsdangerous) encuentra la
excepción residual `BadHeader` de la antigua JWS, eliminada en 2.1.0
(no implementado ⇒ parcial).

Todos los hallazgos citan archivo y línea. Los puntos de entrada de paquete o
módulo (`public_api`, `application`, `cli`), que el analizador registra solo con el
archivo, citan el archivo completo (`1-N`) o, en un manifiesto (`pyproject.toml`,
`package.json`), la línea que declara el punto de entrada.

### 6. Comparar con los resultados entregados

`expected/<caso>/` contiene la referencia de cada caso (`<caso>.json` y
`<caso>_metrics.json`) y `expected/summary_metrics.json` la del resumen. El
paso 4 ya compara todo; para comparar un solo caso después de ejecutarlo:

```bash
uv run --project agent-server python scripts/functional_adequacy/compare_expected.py --case <caso>
# equivalente: make fa-compare CASE=<caso>
```

Muestra el SHA256 de cada archivo y termina con `RESULTADO: COINCIDE con expected/`
(código de salida 0). Si algo difiere, lista las rutas JSON distintas (código 1).
No depende de la carpeta `tests/`.

SHA256 de referencia:

```text
expected/django-5.1.4/django-5.1.4.json              cccf50c7e82141549e316e45eb03f616438f11f0c8c4b3b273be86daed5940d9
expected/django-5.1.4/django-5.1.4_metrics.json      33d43ed5d490f755064f43d7ef589a91954b0143427fb5add6e13623065d6a9f
expected/fastapi-0.143.0/fastapi-0.143.0.json        afe5fbbfc65d6ed4d40613e4f1c7ed364b2a76f78e754404bd093dcfffb07276
expected/fastapi-0.143.0/fastapi-0.143.0_metrics.json d4450bf3602ffa9b92551df799acf7d9a33b1feadc27f17d6fc7b996718e94d0
expected/flask-3.1.0/flask-3.1.0.json                82e5911ad14e8e55df134dcdd70fe9b59f00c50f5bfbe17995d3e480df75c28d
expected/flask-3.1.0/flask-3.1.0_metrics.json        ca916b21ced284e5b4ef97e0109d261c08454d4935ed34b66ebeb614642e1ba7
expected/itsdangerous-2.2.0/itsdangerous-2.2.0.json  df91b67f4aaff6e644a4bd7e0e210354213bfb9841f765f555bc596d0d411691
expected/itsdangerous-2.2.0/itsdangerous-2.2.0_metrics.json 185a68e5da3970b56ea3eb6bbd37547c85bc0e42cfb6d8fe35fdd05d591cc237
expected/requests-2.32.3/requests-2.32.3.json        3e64ac926027fee8e5402ba6f2a12ba545a488220180e89aa1a336e9498023c2
expected/requests-2.32.3/requests-2.32.3_metrics.json 94aee5b6fac9e9ebd9fe9419508ebd2e8acc6d0457e92be734469fa4cfe51a06
expected/summary_metrics.json                        6ebef510d919e6309f233986ce848ca3d6e68ade32438a8ccf57b7dbc73a56ac
```

### 7. Verificar el determinismo

```bash
uv run --project agent-server python scripts/functional_adequacy/verify_determinism.py --case <caso> --runs 3 --against-expected
# equivalente: make fa-verify CASE=<caso>, o make fa-verify-all para los 5 casos
```

Ejecuta el caso 3 veces en procesos independientes, cada uno con un
`PYTHONHASHSEED` distinto, compara los SHA256 entre sí y contra `expected/`, y
escribe el informe en `logs/verify_determinism_<caso>.log`. Termina con
`RESULTADO: DETERMINISTA` (código 0).

### Cómo se garantiza el determinismo

- Sin LLM: el verificador determinista (`deterministic_verifier.py`) clasifica con
  reglas explícitas: los términos de aceptación se buscan como palabras completas
  fuera de archivos de prueba; sin términos se usan umbrales de similitud SBERT.
- SBERT en CPU, con revisión del modelo fijada, `torch.use_deterministic_algorithms`,
  semilla 0 y 1 hilo; las similitudes se redondean a 4 decimales antes de ordenar
  y los empates se resuelven por posición del fragmento.
- Entrada fijada por commit; `core.autocrlf=false` para obtener los mismos bytes en
  cualquier sistema operativo; recorrido de archivos y salidas siempre ordenados.
- JSON con `sort_keys`, saltos de línea `\n` y sin marcas de tiempo, UUID ni rutas
  absolutas (las rutas son relativas al repositorio analizado).
- Hash de los requisitos y del caso sobre su contenido JSON canónico, no sobre los
  bytes del archivo.

Limitación conocida: en otra arquitectura de CPU (p. ej. ARM frente a x86) una
similitud situada justo en el límite de redondeo podría cambiar en el cuarto
decimal. Si `compare_expected.py` informa una diferencia, la lista de rutas
muestra exactamente qué valor cambió.

El CLI anterior (`uv run functional-adequacy`, modo con LLM) sigue disponible; ahora
fuerza `temperature=0` y semilla fija en Gemini, pero un LLM remoto no garantiza
salidas idénticas, así que no es el camino reproducible.

## Testing

- [`TESTING.md`](TESTING.md) — how to run tests per layer.
- [`tests/integration/`](tests/integration/README.md) — integration suite (backend, frontend, agent-server).
- [`e2e/README.md`](e2e/README.md) — black-box Playwright suite (isolated `.appdata`).

## Documentation

- [`manual/README.md`](manual/README.md) — manuals index and generation instructions.
- [`manual/fuentes/instalacion.md`](manual/fuentes/instalacion.md) — reproducible installation, local operation and troubleshooting manual.
- [`manual/fuentes/usuario.md`](manual/fuentes/usuario.md) — user manual (also available in the in-app help).
- [`manual/`](manual/) — generated user, installation and combined PDFs (editable DOCX versions are generated on demand and not versioned); build with `scripts/build-manual.ps1`.
- [`docs/data-dictionary.md`](docs/data-dictionary.md) — data dictionary; PDF at [`docs/data-dictionary.pdf`](docs/data-dictionary.pdf), built with `scripts/build-data-dictionary.ps1`.
