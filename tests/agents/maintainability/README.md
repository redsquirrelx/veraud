# Pruebas de Maintainability V2

Esta suite comprueba la jerarquía Maintainability V2 (manager → tres
coordinadores → seis investigadores) con repositorios temporales y un modelo
simulado, y acumula aparte las pruebas con modelo real trazadas en LangSmith.

## Contexto

- Sistema bajo prueba: el agente `maintainability_manager` y su jerarquía V2.
- Una ejecución completa recorre las seis ramas; hay pruebas separadas para
  cada investigador y coordinador, y una prueba conjunta que recorre los tres
  coordinadores y los seis investigadores.
- Cada investigador ejecuta su flujo a través de su coordinador y del manager;
  cada coordinador ejecuta a sus dos investigadores registrados.
- Se comprueban la delegación, las herramientas usadas, la evidencia vinculada
  al snapshot y la conservación de los resultados.
- También se verifican los grafos LangGraph, los prompts y el rechazo de
  participantes no registrados.
- Son pruebas de integración de la jerarquía, no de la interfaz HTTP ni de la
  calidad de respuestas de un proveedor real.
- Complementa las pruebas unitarias de `tests/units/agent-server/`; no las
  reemplaza.

## Entorno

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell (`run.cmd`); Windows Terminal para las capturas de la suite |
| Herramientas | Node `v26.12.1`, uv `0.13.5` y git `2.56.0`, comprobadas por `runner/bootstrap.ps1`; si no coinciden usa las copias de `tests/black-box/.runtime/tools/` |
| Python | Entorno del proyecto vía uv (`agent-server/.venv`); la suite no añade dependencias |
| Credenciales | Solo para las pruebas reales: `LLM_API_KEY` y la clave de LangSmith en `agent-server/.env`. La suite con LLM simulado no usa red |
| Capturas | Windows Terminal (suite determinista) y Chrome con sesión en LangSmith (traces); el PDF usa el Chromium de Playwright de `e2e/` |
| Fixtures | Copia empaquetada de **parceldesk** en `fixtures/parceldesk/` (ver `fixtures/PROVENANCE.md`); cada test la copia a un repo temporal y le suma snapshot y modelo simulado en `support/` |
| Dependencias | La suite no usa helpers de `tests/units/` |

## Ejecución

| Comando | Qué hace |
|---|---|
| `tests\agents\maintainability\run.cmd` | Ejecución completa: pytest + captura WT + verificación + informe |
| `uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10` | Solo pytest, sin artefactos |
| `tests\agents\maintainability\run-langsmith.cmd` | Una prueba de la jerarquía con modelo real (acumulativa) |
| `node tests\agents\maintainability\scripts\capture-langsmith-run.mjs --run-id <run_id> --trace-url <trace_url>` | Capturas de la interfaz de LangSmith |
| `uv run --directory agent-server python ../tests/agents/maintainability/scripts/run-verification-suite-agents.py --agent <finding_test_generation\|testability_probe>` | Una corrida de un generador de verificación (acumulativa) |
| `node tests\agents\maintainability\scripts\build-report.mjs` | Regenera el informe desde `agents.json` y los ledgers |

El comando muestra cada prueba y su resultado. Si hay errores, imprime un
traceback breve y al final informa cuáles fueron las diez pruebas más lentas.
También genera el informe y las capturas de la ejecución.

**Descripciones de tests:** cada test tiene una descripción redactada desde su
código en `descriptions.json` (ruta relativa → nombre del test → una frase en
inglés sobre qué se prueba y qué se espera), igual que en las suites unitarias.
El runner la inyecta como campo `description`/`descriptionSource: catalog` en
`agents.json` y el inventario del informe la muestra en la tabla de cada
archivo. Cobertura: **47/47 casos**; `run-and-report.mjs --verify` falla si
falta alguna.

## Resultados

Los archivos de la última ejecución quedan en la raíz de esta carpeta.
Última corrida registrada: **47 tests · 47 passed (100,0 %) · 0 failed ·
0 skipped** en 27,2 s (`agents.json`, 2026-12-14T22:25:16Z), según
[agent-tests-report.md](agent-tests-report.md).

- [agent-tests-report.md](agent-tests-report.md) y
  [agent-tests-report.pdf](agent-tests-report.pdf): informe final. Incluye la
  ficha del informe técnico, un resumen de las dos modalidades (LLM simulado y
  pruebas con modelo real), el detalle de cada una y el inventario de tests.
  El PDF se regenera desde el Markdown con `scripts/build-report.mjs`; no se
  edita a mano.
- [agents.json](agents.json) y [agents.junit.xml](agents.junit.xml): resultados
  estructurados por prueba.
- [descriptions.json](descriptions.json): catálogo de descripciones por test
  (inyectado en `agents.json` como `description`/`descriptionSource`).
- [langsmith-runs.jsonl](langsmith-runs.jsonl) y `langsmith-runs/<run_id>.json`:
  ledger acumulativo y registro por prueba con modelo real (ver abajo).
- [verification-suite-runs.jsonl](verification-suite-runs.jsonl) y
  `verification-suite-runs/<run_id>.json`: ledger acumulativo de las corridas de
  `finding_test_generation` y `testability_probe`, con sus capturas en
  `verification-suite-runs/captures/`.
- `artifacts/polleria-best-audit/`: mejor output de mantenibilidad guardado
  (32 hallazgos), su architecture context, y las entradas/salidas de los dos
  generadores de verificación (ver su `PROVENANCE.md`).
- `../architecture-context/`: suite del agente de contexto de arquitectura, con su
  propio ledger, registros, capturas e informe (este documento solo enlaza a él).
- [agents.log](agents.log) y [run.log](run.log): salida de consola de la última
  ejecución.
- [agents-screenshot.png](agents-screenshot.png) y
  [summary-all.png](summary-all.png): capturas de Windows Terminal.
- [agents-metadata.json](agents-metadata.json): datos de la captura, como el
  comando ejecutado, las horas de inicio y captura, el código de salida y el
  tamaño de la imagen. Sirve para dejar constancia técnica de cómo se obtuvo la
  captura; no es necesario consultarlo para ejecutar o revisar las pruebas.

Arnés de pruebas (todo bajo `tests/agents/`): `run-agent-tests.mjs`,
`run-and-report.mjs`, `build-report.mjs`, `capture-wt-runs.ps1`,
`capture-window.ps1`, `run-langsmith-metrics.py`,
`run-verification-suite-agents.py` y `collect-verification-suite-runs.py` en
`scripts/`; el runner del architecture context en
`../architecture-context/scripts/`.

## Estructura

```
maintainability/
├── README.md
├── run.cmd / run-langsmith.cmd     # determinista / prueba con modelo real (LangSmith)
├── cases/                          # 11 archivos · 47 tests (manager, coordinadores, investigadores)
├── support/                        # modelo simulado, contexto local y helpers (sin red)
├── fixtures/                       # parceldesk empaquetado + contexto + PROVENANCE.md
├── config/categories.json          # manifiesto archivo → categoría del informe
├── descriptions.json               # descripciones redactadas por test (una frase en inglés, por archivo)
├── runner/bootstrap.ps1            # versiones fijadas (node/uv/git) y orquestación
├── scripts/                        # run-agent-tests, run-and-report, build-report, capture-wt-runs, run-langsmith-metrics.py, capture-window, run-verification-suite-agents, collect-verification-suite-runs
├── agents.json / agents.log / agents.junit.xml   # última corrida determinista (resultado, salida, crudo)
├── agents-screenshot.png / agents-metadata.json / summary-all.png / run.log  # captura WT + línea de tiempo
├── agent-tests-report.md / .pdf    # informe final (determinista + LangSmith)
├── langsmith-runs.jsonl            # ledger acumulativo de pruebas con modelo real (sin sobrescribir)
├── langsmith-runs/<run_id>.json (+ capturas -traces/-run/-investigator.png)  # registro por prueba con modelo real
├── verification-suite-runs.jsonl   # ledger acumulativo de finding_test_generation y testability_probe
├── verification-suite-runs/<run_id>.json (+ captures/)  # registro y capturas LangSmith por corrida
└── artifacts/polleria-best-audit/  # mejor output de mantenibilidad (32 hallazgos) + contexto + salidas ftg/probe
```

La suite hermana `../architecture-context/` (pruebas del agente de contexto de arquitectura)
tiene su propio ledger, capturas e informe; `agent-tests-report.md` solo enlaza a él.

## Pruebas del agente con modelo real (métricas)

Separado de las pruebas con LLM simulado, `run-langsmith.cmd` ejecuta **una**
jerarquía completa con el modelo real configurado en
`agent-server/config/dev-agents.yaml` (agente `dummy`) sobre la copia
empaquetada de parceldesk, grabando el árbol en el proyecto
`maintainability-agent-tests` de LangSmith y resumiendo latencias, tokens,
coste estimado, errores y llamadas por agente/nodo. La configuración va en
paridad con los runners históricos de `test-agents`: la política de
presupuestos sale de `agent-server/launch.json` (budgets desactivados, así los
topes de llamadas/herramientas y tokens no cortan la ejecución en el runtime) y
el tope de salida por llamada es 32000 tokens.

| Campo | Valor | Fuente |
|---|---|---|
| Modelo | `google/gemini-3.1-flash-lite` (perfil `dummy` vía `resolve_default_model_settings` + `build_chat_model`) | `model` en cada `langsmith-runs/<run_id>.json` · `agent-server/config/dev-agents.yaml` |
| Proyecto LangSmith | `maintainability-agent-tests` | `scripts/run-langsmith-metrics.py` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`) |
| Fixture/contexto | `parceldesk` + `architecture_context.json` empaquetado rebindeado al snapshot temporal | `fixtures/` · `support/helpers.py` |
| Presupuestos | `budgets_enabled=false` (`agent-server/launch.json` vía `load_runner_config`) | `launch.json` · `runner_config` en cada JSON |
| Salida por llamada | 32000 tokens efectivos (manager y envelope coordinador→investigador) | `runner_config.max_output_tokens_per_call` en cada JSON |
| Topes configurados | `max_total_tokens_config=100000`, `timeout_seconds_config=300` | `runner_config` en cada JSON |

Fuentes de cada métrica del informe: el ledger `langsmith-runs.jsonl` (intentos
y clases), el JSON por prueba `langsmith-runs/<run_id>.json` (resumen del
manager y totales extraídos de LangSmith: latencia del trace raíz y
tokens/coste solo de los spans LLM, para no duplicar el uso propagado por los
padres de cadena; re-extraíble con `--reextract-run-id`), el trace en la nube
(enlace por fila) y las capturas en `langsmith-runs/`. La salida de consola de
cada prueba con modelo real no se archiva en la suite: queda en la terminal que la lanzó;
la evidencia permanente es el JSON/ledger y el trace.

Los resultados son **acumulativos**: cada intento crea
`langsmith-runs/<run_id>.json` y agrega una línea a `langsmith-runs.jsonl` sin
sobrescribir anteriores. Cada intento se clasifica: `ok`, `rate_limit`,
`limit_exceeded`/`token_limit`, `timeout`, `partial_other` o `failed_other`.
Las pruebas fallidas o parciales **quedan guardadas en el ledger y en su JSON,
pero no aparecen en la tabla final del informe**, que solo incluye las `ok` (con
latencia, tokens y coste). Así una prueba cortada por límites no pierde ni las
anteriores ni su propia traza, y se puede re-ejecutar tras esperar la cuota.

## Generadores de verificación (métricas)

Las corridas de `finding_test_generation` y `testability_probe` también son
acumulativas (`verification-suite-runs.jsonl`), sobre el mejor output de
mantenibilidad guardado en `artifacts/polleria-best-audit/` y reutilizado con su
contexto de arquitectura. El runner es
`scripts/run-verification-suite-agents.py --agent <agente>`: importa los agentes
de producción, ejecuta el CLI en el mismo proceso y registra el resultado con
`scripts/collect-verification-suite-runs.py`. Solo los intentos `ok` aparecen en
la tabla final del informe.
