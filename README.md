# Veraud

## Requirements
- [pnpm](https://github.com/pnpm/pnpm)
- [fnm](https://github.com/Schniz/fnm)
- [uv](https://github.com/astral-sh/uv)

#### Troubleshooting
- If you have any issues with fnm, follow the [shell setup guide](https://github.com/Schniz/fnm#shell-setup)

## Preparation
**Windows only**: Run `scripts/setup_dev_env.ps1` from the project root to install the required Node.js and Python versions and download all dependencies.

Once the setup is complete, you can start the services:
#### Frontend
```bash
cd frontend
pnpm run dev
```

#### Backend
```bash
cd backend
pnpm run dev
```

#### Agent server
```bash
cd agent-server
uv run dev
```

#### Agent benchmark
See [the workspace benchmark guide](docs/agent-server/benchmark.md) to evaluate
the analyzer, architect and judge on pinned repositories from `appdata/workspace`.

#### Repository analysis
See [the in-memory repository analysis guide](docs/agent-server/repository-analysis.md)
for deterministic structural analysis and source queries without model calls.

#### Repository agents
See [project orientation](docs/agent-server/project-orientation.md) and
[project architecture](docs/agent-server/project-architecture.md) for the focused
LangGraph agents, dedicated runners, evidence contracts, and offline protocol checks.
Their snapshot-bound execution primitives are described in
[the shared runtime guide](docs/agent-server/repository-runtime.md).
See [semantic validation](docs/agent-server/project-semantic-validation.md) for
independent claim review and the bounded architectural feedback cycle.
The [project architecture pipeline](docs/agent-server/project-architecture-pipeline.md)
exposes that composition for backend integration with typed results and stage hooks.
It also exposes [source-linked component diagrams](docs/agent-server/architecture-diagrams.md)
as structured data and deterministic Mermaid.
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

Se necesita acceso a internet la primera vez: GitHub (repositorio de prueba) y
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

### 3. Caso de prueba fijado

`datasets/functional_adequacy/flask-3.1.0/`:

- `case.json`: repositorio público [pallets/flask](https://github.com/pallets/flask),
  etiqueta 3.1.0, **commit `ab8149664182b662453a563161aa89013c806dc9`**, y los
  parámetros del agente (verificador determinista, modelo y revisión SBERT, CPU,
  top-k 5, similitudes redondeadas a 4 decimales).
- `requirements.json`: 9 requisitos funcionales con sus términos de aceptación.
- `ground_truth.json`: etiqueta manual de cada requisito (implementado / parcial /
  no implementado) con la evidencia que la justifica.

### 4. Ejecutar

```bash
uv run --project agent-server python scripts/functional_adequacy/run_functional_adequacy.py --case flask-3.1.0
# equivalente: make fa-run
```

Tarda ~40 s en CPU (más la descarga inicial). Genera:

| Archivo | Contenido |
|---|---|
| `logs/run_flask-3.1.0.log` | Log completo (INFO): parámetros, commit de VERAUD, versiones de Python y paquetes, SHA256 de la entrada (árbol del repositorio, requisitos, caso) y de la salida, clasificación de cada requisito y métricas |
| `results/flask-3.1.0.json` | Resultado completo, claves ordenadas: modo basado en requisitos y modo exploratorio |
| `results/flask-3.1.0_metrics.json` | Métricas, claves ordenadas |

El log incluye marcas de tiempo y duraciones, por lo que **no** se compara byte
a byte. Los archivos de `results/` sí son deterministas.

### 5. Métricas (`results/<caso>_metrics.json`)

- `requirements_coverage`: requisitos implementados (`cumple`), parciales
  (`evidencia_insuficiente`) y no implementados (`no_cumple`), con sus proporciones.
- `findings.by_severity`: hallazgos por severidad. Requisito `no_cumple` ⇒ alta,
  `evidencia_insuficiente` ⇒ media. Hallazgos exploratorios: `no_verificado` ⇒ media,
  `probable` ⇒ baja, `confirmado` ⇒ informativa.
- `traceability.ratio`: hallazgos con evidencia `archivo:línea` / total de hallazgos.
- `ground_truth`: accuracy, precision, recall y F1 (clase positiva `implementado`),
  sus macro-promedios, métricas por clase, matriz de confusión y detalle por requisito.

Las reglas exactas están en el propio archivo, bajo `definitions`.

### 6. Comparar con los resultados entregados

`expected/` contiene los resultados de referencia (`flask-3.1.0.json`,
`flask-3.1.0_metrics.json`). El log de la ejecución de referencia está versionado
en `logs/run_flask-3.1.0.log` (solo informativo; su ejecución lo sobrescribe y
`git diff logs/` muestra las diferencias). Después del paso 4:

```bash
uv run --project agent-server python scripts/functional_adequacy/compare_expected.py --case flask-3.1.0
# equivalente: make fa-compare
```

Muestra el SHA256 de cada archivo y termina con `RESULTADO: COINCIDE con expected/`
(código de salida 0). Si algo difiere, lista las rutas JSON distintas (código 1).
No depende de la carpeta `tests/`.

SHA256 de referencia:

```text
expected/flask-3.1.0.json          7cf8d93362a65c9792eb07c9cf9bc3d689af13c439b832bdf6d46fbff546f314
expected/flask-3.1.0_metrics.json  c3c70d6d9c03298ecfa068323d6f5b496f13728b045e9e1f65bd89bb460ecba2
```

### 7. Verificar el determinismo

```bash
uv run --project agent-server python scripts/functional_adequacy/verify_determinism.py --case flask-3.1.0 --runs 3 --against-expected
# equivalente: make fa-verify
```

Ejecuta el caso 3 veces en procesos independientes, cada uno con un
`PYTHONHASHSEED` distinto, compara los SHA256 entre sí y contra `expected/`, y
escribe el informe en `logs/verify_determinism_flask-3.1.0.log`. Termina con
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

## Backend API documentation

With the backend running, open `http://<backend-host>:<backend-port>/docs` for
Swagger UI, or `/docs/json` for the OpenAPI specification. Use the backend port
configured for your environment, rather than the frontend port.

The portal documents all 31 backend HTTP operations and supports "Try it out".
See [the backend documentation index](docs/backend/README.md) for HTTP contracts,
architecture notes and WebSocket lifecycle documentation.

## Agent-server API documentation

With the agent-server running, open
`http://<agent-server-host>:<agent-server-port>/docs` for Swagger UI, `/redoc` for
ReDoc, or `/openapi.json` for its OpenAPI 3.1.0 specification. Use the agent-server
port configured for your environment.

The portal documents all four agent-server HTTP operations. See
[the agent-server documentation index](docs/agent-server/README.md) for agent
discovery, execution examples, configuration and backend callback flows.

### Documentation links in the frontend

The frontend header includes **Backend docs** and **Agent-server docs**, opening
each service's `/docs` portal in a new tab. Configure their service URLs in
`frontend/.env.local`, using `frontend/.env.example` as a reference:

```dotenv
VITE_BACKEND_URL=http://localhost:7501
VITE_AGENT_SERVER_URL=http://localhost:7502
```

These are also the default URLs when the variables are omitted.
`VITE_BACKEND_URL` is shared with the frontend's backend API requests. Restart
the frontend dev server after changing these variables, or rebuild for deployment.
