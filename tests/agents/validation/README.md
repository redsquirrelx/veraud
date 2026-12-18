# Validación de agentes

Validaciones reproducibles de los investigators document-driven. Esta carpeta
reúne los notebooks y bundles de validación; cada agente tiene su sección.

## Contexto

- **ArchitectureBoundary v2:** validación del investigator
  `architecture_boundary` sobre tres repositorios, uno por lenguaje.
  - Civicmesh (Python): 12 defectos estructurales; contexto 216 claims, 7/7.
  - RouteWell (JavaScript): 10 estructurales; contexto 174 claims, 7/7.
  - LedgerLeaf (TypeScript): 10 estructurales; contexto 128 claims, 5/7.
  - Los oráculos JS/TS tienen 60 casos (10 por agente); solo cuentan los
    estructurales de ArchitectureBoundaryAgent. Los demás no son FN.
- **TestIsolation:** validación del investigator `test_isolation`
  (doc-driven) sobre tres repositorios, uno por lenguaje.
  - Harborcold (Python): 8 defectos de aislamiento; contexto 119 claims.
  - ParcelDesk (JavaScript): 8 de aislamiento; contexto 101 claims.
  - ClinicQueue (TypeScript): 8 de aislamiento; contexto 112 claims.
  - Cada fixture trae su oráculo de defectos y su contexto documental
    precomputado y verificado (límite de generación 32000).
  - Los oráculos de ParcelDesk y ClinicQueue tienen 13 casos (8 de
    TestIsolationAgent y 1 por cada uno de los otros cinco agentes); solo
    cuentan los de TestIsolationAgent. Los hallazgos atribuidos a otros
    agentes se muestran aparte como FP(other agent) y no son FN de aislamiento.

Ambas validaciones reutilizan contextos empaquetados verificados contra el
código del commit exacto: no se vuelve a ejecutar architecture-context al
correr los notebooks. Las corridas fallidas o degradadas se conservan en la
evidencia y se excluyen de los agregados.

## Entorno y ejecución

### ArchitectureBoundary v2 doc-driven

#### Entorno

- Notebooks: `notebooks/architecture_boundary_v2_local.ipynb` y
  `notebooks/architecture_boundary_v2_colab.ipynb`.
- Bundle junto a los notebooks: `notebooks/architectureboundary-v2-bundle.zip`
  (uso opcional; también puede indicarse con `BOUNDARY_FIXTURES_ZIP`).
- Modelo `dummy` (gemini-3.1-flash-lite); límite efectivo de salida 32000.

#### Código que se ejecuta

Todo el código vive en `agent-server/` del mismo repositorio. El notebook no
contiene una implementación paralela: invoca los scripts y el paquete del
agente tal como están versionados.

- **Runner de auditoría:** `agent-server/src/test-agents/run_architecture_boundary_doc_driven.py`.
  Lee la configuración `dummy` de `agent-server/config/dev-agents.yaml`, construye
  el snapshot del repositorio y ejecuta el grafo completo del agente. El notebook
  lo invoca con un envoltorio en memoria que eleva el límite de salida a 32000.
- **Agente:** `agent-server/src/server/agents/maintainability/v2/modularity/architecture_boundary_doc_driven/`
  - `agent.py` — entrada del investigator (`ArchitectureBoundaryAgent`).
  - `execution.py` — grafo: `plan_investigation -> investigate <-> tools -> synthesis -> finalize`.
  - `planning.py` — proyecciones estructurales acotadas del índice y selección
    de investigaciones.
  - `investigation.py` — bucle `investigate`/`tools`, navegación de código y
    citas de evidencia.
  - `documentation.py` / `document_investigation.py` — preparación de la
    documentación, claims documentales y cobertura por alcance.
  - `document_mapping.py` / `owner_resolution.py` — resolución de propietarios
    documentales contra los espacios de nombres indexados reales.
  - `synthesis.py` / `final_verification.py` — consolidación determinista de
    conclusiones ya validadas y metadatos de salida (sin LLM).
  - `schemas.py`, `state.py`, `config.py` — contratos, estado y configuración.
  - `prompts/plan_investigation.md`, `prompts/investigate.md` — prompts de las
    dos etapas que usan LLM; síntesis y cierre son deterministas.
- **Matcher léxico:** `agent-server/evaluation/architecture_boundary_v2/score.py`
  (copia en el bundle como `lexical_matcher.py`); clasifica por mecanismo +
  dirección de capa + símbolo/p ruta. Es una preclasificación, no el veredicto
  del agente.
- **Contextos:** generados previamente con
  `agent-server/src/server/run_architecture_context.py --agent-config dummy`
  y 32000 tokens de salida; el notebook no vuelve a ejecutar ese script.
- **Fixtures y oráculos** (uno por lenguaje):
  - Civicmesh (Python): `agent-server/examples/all/civicmesh-platform/`
    (`repository/`, `civicmesh-platform-defects.json`).
  - RouteWell (JavaScript): `agent-server/examples/architectureboundary/routewell-js-01/`
    (`repository/`, `routewell-js-01-defects.json`).
  - LedgerLeaf (TypeScript): `agent-server/examples/architectureboundary/ledgerleaf-ts-01/`
    (`repository/`, `ledgerleaf-ts-01-defects.json`).
  Los oráculos son `evaluator_only` y nunca llegan al agente.

Secuencia por repositorio:

1. Localiza el checkout (o clona el branch en Colab), resuelve el bundle
   opcional y verifica el SHA-256 del bundle y de cada asset.
2. Restaura cada fixture desde su `repository.bundle` en el commit exacto.
3. Verifica los contextos empaquetados contra los documentos (sin llamadas
   a architecture-context), reconstruye la procedencia local y construye el
   inventario de contexto.
4. Ejecuta el runner del agente 3 veces por repositorio con su contexto.
5. Puntúa con el matcher léxico (mecanismo + dirección + símbolo), atribuye
   los hallazgos de otros agentes por separado, exporta CSV/JSON y muestra
   la tabla.

### TestIsolation doc-driven

#### Entorno

- Notebooks: `notebooks/test_isolation_local.ipynb` y
  `notebooks/test_isolation_colab.ipynb`.
- Bundle junto a los notebooks: `notebooks/testisolation-bundle-3lang.zip`.
  En local es opcional (`USE_BUNDLED_FIXTURES`); si está presente se verifica
  su SHA-256 y se usa como entrada. En Colab se sube a Drive y se indica con
  `FIXTURES_ZIP_URL` o `GDRIVE_FILE_ID`.
- Modelo `dummy` (gemini-3.1-flash-lite); límite de salida por respuesta 4000
  en local y en Colab. La generación de contexto usó 32000.
- Se ejecuta desde el checkout local con `uv`; en Colab se clona el branch
  configurado y se instala Python 3.13 con `uv`.

#### Código que se ejecuta

Todo el código vive en `agent-server/` del mismo repositorio. El notebook no
contiene una implementación paralela: invoca los scripts y el paquete del
agente tal como están versionados.

- **Runner de auditoría:** `agent-server/src/test-agents/run_test_isolation_doc_driven.py`.
  Lee la configuración `dummy` de `agent-server/config/dev-agents.yaml`, construye
  el snapshot del repositorio y ejecuta el grafo completo del agente.
- **Agente:** `agent-server/src/server/agents/maintainability/v2/testability/test_isolation_doc_driven/`
  - `agent.py` — entrada del investigator (`TestIsolationAgent`).
  - `execution.py` — grafo: `plan_investigation -> investigate <-> tools -> synthesis -> finalize`.
  - `planning.py` — selección determinista de candidatos y ranking con LLM.
  - `investigation.py` — bucle `investigate`/`tools`, validación de evidencia y claims.
  - `documentary.py` — entrega de claims documentales con procedencia verificada.
  - `synthesis.py` — consolidación determinista de candidatos (sin LLM).
  - `schemas.py`, `state.py`, `config.py` — contratos, estado y configuración del agente.
  - `prompts/plan_investigation.md`, `prompts/investigate.md` — prompts de las dos
    etapas que usan LLM; síntesis y cierre son deterministas.
- **Evaluador:** `agent-server/src/test-agents/evaluate_test_isolation.py`
  (matcher léxico componente + mecanismo que usa el notebook).
- **Contextos:** generados previamente con
  `agent-server/src/server/run_architecture_context.py --agent-config architecture_context`
  y 32000 tokens de salida; el notebook no vuelve a ejecutar ese script.
- **Fixtures y oráculos** (uno por lenguaje):
  - Harborcold (Python): `agent-server/examples/testisolation/harborcold-01/`.
  - ParcelDesk (JavaScript): `agent-server/examples/testisolation/parceldesk-01/`.
  - ClinicQueue (TypeScript): `agent-server/examples/testisolation/clinicqueue-01/`.
  Cada fixture trae `repository/`, `<repo>-01-defects.json` y
  `architecture_context.json`. Los oráculos son `evaluator_only` y nunca
  llegan al agente.

Secuencia por repositorio:

1. Localiza el checkout (o clona el branch en Colab), resuelve el bundle
   opcional y verifica el SHA-256 del bundle y de cada asset.
2. Restaura cada fixture desde su `repository.bundle` en el commit exacto.
3. Verifica los contextos empaquetados contra los documentos (sin llamadas
   a architecture-context), reconstruye la procedencia local y construye el
   inventario de contexto.
4. Ejecuta el runner del agente 3 veces por repositorio con su contexto.
5. Puntúa con el evaluador léxico (componente + mecanismo, FP en mundo
   cerrado), atribuye los hallazgos de otros agentes por separado, exporta
   CSV/JSON y muestra la tabla.

## Resultados

### ArchitectureBoundary v2 doc-driven

Los TP/FP/FN del notebook son propuestas léxicas, no adjudicación semántica.

**Resultados (última corrida local, 3 por repositorio)**

| Repositorio | TP | FP | FN | P | R | F1 |
|---|---:|---:|---:|---:|---:|---:|
| civicmesh | 10.33 | 0.00 | 1.67 | 1.0000 | 0.8611 | 0.9249 |
| routewell-js | 4.33 | 2.33 | 5.67 | 0.6270 | 0.4333 | 0.5018 |
| ledgerleaf-ts | 7.33 | 1.33 | 2.67 | 0.8500 | 0.7333 | 0.7852 |
| Pooled/micro | 66 | 11 | 30 | 0.8571 | 0.6875 | 0.7630 |

FP(other agent) fue 1 en total (routewell-js-001).

Artefactos en esta carpeta:

- `notebooks/architecture_boundary_v2_local.ipynb`: notebook local con las
  salidas guardadas de la última corrida local.
- `notebooks/architecture_boundary_v2_colab.ipynb`: variante para Google Colab.
- `notebooks/architectureboundary-v2-bundle.zip` (~580 KB, 27 entradas):
  `cases.json`, `evaluation-config.json` y, por repositorio, oráculo, contexto
  arquitectónico precomputado y `repository.bundle`.
- El paso 5 de la secuencia exporta además CSV/JSON por repositorio durante la
  corrida; la evidencia de sesión no se versiona en esta carpeta.

### TestIsolation doc-driven

Los TP/FP/FN del notebook son propuestas léxicas, no adjudicación semántica.

**Resultados (última corrida local, 3 por repositorio)**

| Repositorio | TP | FP | FP(other agent) | FN | P | R | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| harborcold | 8.00 | 2.00 | 0.00 | 0.00 | 0.8000 | 1.0000 | 0.8889 |
| parceldesk | 6.33 | 1.00 | 1.67 | 1.67 | 0.8963 | 0.7917 | 0.7918 |
| clinicqueue | 8.00 | 0.67 | 2.00 | 0.00 | 0.9333 | 1.0000 | 0.9630 |
| Pooled/micro | 67 | 11 | 11 | 5 | 0.8590 | 0.9306 | 0.8933 |

Histórico de referencia del notebook (25 corridas de lotes anteriores,
Harborcold/Lumenlib/Stagecraft): TP 192, FP 40, FN 8 en pooled; es un
apéndice comparativo, no el resultado de los tres repositorios actuales.

Artefactos en esta carpeta:

- `notebooks/test_isolation_local.ipynb` y
  `notebooks/test_isolation_colab.ipynb`: variantes local y de Google Colab.
- `notebooks/testisolation-bundle-3lang.zip` (~697 KB, 38 entradas): por
  repositorio, `repository.bundle`, `<repo>-01-defects.json` y el contexto
  arquitectónico precomputado.
- El paso 5 de la secuencia exporta además CSV/JSON por repositorio durante la
  corrida; la evidencia de sesión no se versiona en esta carpeta.
