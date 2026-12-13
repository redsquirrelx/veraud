# Informe de tests de integración — Veraud

Generado: 2026-12-13T13:30:32.938Z

Ejecución de la suite de integración `backend` desde `tests/integration/backend/`, con el resultado de cada test.

## Índice

- [Cómo se ejecutaron los tests](#como-se-ejecutaron-los-tests)
- [Resultado de la corrida](#resultado-de-la-corrida)
  - [Captura de la corrida](#captura-de-la-corrida)
- [Detalle de la suite: backend](#detalle-de-la-suite-backend)
  - [Por categoría](#por-categoria)
  - [Fallos: 0](#fallos-0)
  - [Tolerados preexistentes: 3 fallidos de 8 tests (no cuentan en el resumen)](#tolerados-preexistentes-3-fallidos-de-8-tests-no-cuentan-en-el-resumen)
- [Inventario de tests](#inventario-de-tests)
  - [Fuentes de los tests](#fuentes-de-los-tests)
  - [Inventario: backend](#inventario-backend)
    - [agent-execution (9 archivos · 38 tests)](#agent-execution-9-archivos-38-tests)
      - [agent-execution/agent-execution.integration.test.ts](#agent-execution-agent-execution-integration-test-ts)
      - [agent-execution/execution-error-details.integration.test.ts](#agent-execution-execution-error-details-integration-test-ts)
      - [agent-execution/agent-catalog.integration.test.ts](#agent-execution-agent-catalog-integration-test-ts)
      - [agent-execution/agent-category-settings.integration.test.ts](#agent-execution-agent-category-settings-integration-test-ts)
      - [agent-execution/agent-configuration-execution.integration.test.ts](#agent-execution-agent-configuration-execution-integration-test-ts)
      - [agent-execution/agent-settings.integration.test.ts](#agent-execution-agent-settings-integration-test-ts)
      - [agent-execution/audit-cancellation.integration.test.ts](#agent-execution-audit-cancellation-integration-test-ts)
      - [agent-execution/execution-events.integration.test.ts](#agent-execution-execution-events-integration-test-ts)
      - [agent-execution/trace.integration.test.ts](#agent-execution-trace-integration-test-ts)
    - [config (1 archivos · 5 tests)](#config-1-archivos-5-tests)
      - [config/ai-providers.integration.test.ts](#config-ai-providers-integration-test-ts)
    - [infrastructure (1 archivos · 1 tests)](#infrastructure-1-archivos-1-tests)
      - [infrastructure/openapi.integration.test.ts](#infrastructure-openapi-integration-test-ts)
    - [project (7 archivos · 40 tests)](#project-7-archivos-40-tests)
      - [project/architecture-context.integration.test.ts](#project-architecture-context-integration-test-ts)
      - [project/project-architecture.integration.test.ts](#project-project-architecture-integration-test-ts)
      - [project/project-git.integration.test.ts](#project-project-git-integration-test-ts)
      - [project/project-listing.integration.test.ts](#project-project-listing-integration-test-ts)
      - [project/projects.integration.test.ts](#project-projects-integration-test-ts)
      - [project/project-deletion.integration.test.ts](#project-project-deletion-integration-test-ts)
      - [project/project-graph.integration.test.ts](#project-project-graph-integration-test-ts)
    - [quality-audit (5 archivos · 17 tests)](#quality-audit-5-archivos-17-tests)
      - [quality-audit/maintainability-context.integration.test.ts](#quality-audit-maintainability-context-integration-test-ts)
      - [quality-audit/maintainability-v2.integration.test.ts](#quality-audit-maintainability-v2-integration-test-ts)
      - [quality-audit/quality-audit-list.integration.test.ts](#quality-audit-quality-audit-list-integration-test-ts)
      - [quality-audit/quality-audit.integration.test.ts](#quality-audit-quality-audit-integration-test-ts)
      - [quality-audit/verification-suite.integration.test.ts](#quality-audit-verification-suite-integration-test-ts)
    - [security (1 archivos · 2 tests)](#security-1-archivos-2-tests)
      - [security/credential-boot.integration.test.ts](#security-credential-boot-integration-test-ts)
    - [task (1 archivos · 1 tests)](#task-1-archivos-1-tests)
      - [task/tasks.integration.test.ts](#task-tasks-integration-test-ts)

## Cómo se ejecutaron los tests

La suite se ejecuta con `tests/integration/backend/run.cmd`, que puede lanzarse desde cualquier carpeta:

`backend/run.cmd → runner/bootstrap.ps1 → run-and-report.mjs → run-integration-tests.mjs → backend.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.

1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.
2) **Ejecución.** `run-integration-tests.mjs` corre el comando `node --import tsx --test --test-reporter=spec --test-reporter=junit --test-reporter-destination=stdout --test-reporter-destination=tests/integration/backend/backend.junit.xml tests/integration/backend/agent-execution/agent-catalog.integration.test.ts tests/integration/backend/agent-execution/agent-c… (2276 caracteres)` desde el directorio de la app, con la salida visible en terminal. El resultado queda en tres archivos: `backend.log` (salida), `backend.junit.xml` (crudo) y `backend.json` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). Antes de sobrescribir, la corrida anterior se archiva en `history/`. Los tests de los archivos tolerados se reportan aparte y no cuentan en el resumen.
3) **Informe.** `build-report.mjs` lee `backend.json` y genera este documento en Markdown y PDF (Chromium).
4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow` sin enfocarla ni minimizarla. Guarda `backend-screenshot.png` y su `backend-metadata.json` (con el código de salida de la captura), y cierra la ventana.
5) **Verificación y cierre.** Se comprueban enlaces, conteos contra el crudo y limpieza de artefactos. El código de salida del `run.cmd` refleja la orquestación; en esta corrida la suite terminó con código 1.

## Resultado de la corrida

**104 tests · 104 passed (100.0 %) · 0 failed · 0 skipped.**

Los fallos se detallan por aplicación. Versión imprimible: [integration-tests-report.pdf](./integration-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| backend | 104 | 104 | 0 | 0 | 150.6 | [backend.log](./backend.log) | [backend.json](./backend.json) |

### Captura de la corrida

Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Captura de la corrida en Windows Terminal](./backend-screenshot.png)

| app | captura final | metadatos |
| --- | --- | --- |
| backend | [backend-screenshot.png](./backend-screenshot.png) | [backend-metadata.json](./backend-metadata.json) |

## Detalle de la suite: backend

Comando: `node --import tsx --test --test-reporter=spec --test-reporter=junit --test-reporter-destination=stdout --test-reporter-destination=tests/integration/backend/backend.junit.xml tests/integration/backend/agent-execution/agent-catalog.integration.test.ts tests/integration/backend/agent-execution/agent-c… (2276 caracteres)`

Captura de consola: [backend.log](./backend.log) · Resultado crudo: [backend.junit.xml](./backend.junit.xml)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| agent-execution | 38 | 38 | 0 | 0 |
| config | 5 | 5 | 0 | 0 |
| infrastructure | 1 | 1 | 0 | 0 |
| project | 40 | 40 | 0 | 0 |
| quality-audit | 17 | 17 | 0 | 0 |
| security | 2 | 2 | 0 | 0 |
| task | 1 | 1 | 0 | 0 |

### Fallos: 0

Sin fallos.

### Tolerados preexistentes: 3 fallidos de 8 tests (no cuentan en el resumen)

- [failed] project architecture live pipeline::runs three stages over real HTTP closing every row — tests/integration/backend/project/project-architecture-live.integration.test.ts — Verifies that three live pipeline stages run over real HTTP and close every row; tolerated failure: opening returns 422 with agents undeclared.
- [passed] project sync API::pulls an existing checkout and returns the updated project — tests/integration/backend/project/project-sync.integration.test.ts — Verifies that syncing an existing checkout returns 200 with the project READY and lastSyncedAt set.
- [passed] project sync API::rejects unknown projects with 404 — tests/integration/backend/project/project-sync.integration.test.ts — Verifies that syncing an unknown project returns 404.
- [passed] project sync API::rejects non-numeric ids with 400 — tests/integration/backend/project/project-sync.integration.test.ts — Verifies that a non-numeric project id is rejected with 400.
- [failed] project sync API::422s when an analysis is running — tests/integration/backend/project/project-sync.integration.test.ts — Verifies that sync returns 422 while an analysis execution is open; tolerated failure: setup update finds no orientation settings row.
- [passed] project sync API::fetches a detached checkout keeping HEAD in place — tests/integration/backend/project/project-sync.integration.test.ts — Verifies that syncing a detached checkout returns READY and leaves HEAD at the pinned commit.
- [passed] absolute-limit migration preserves saved budgets, usage and historical snapshots — tests/integration/backend/agent-execution/agent-token-persistence.integration.test.ts — Verifies that the absolute-limit migration derives limits and totals while preserving budgets, usage and historical snapshots.
- [failed] token budgets, immutable snapshots and cumulative usage survive persistence — tests/integration/backend/agent-execution/agent-token-persistence.integration.test.ts — Verifies that budgets, immutable snapshots and cumulative usage survive persistence; tolerated failure: monitorContext is missing.

## Inventario de tests

Fecha: 2026-12-13T13:30:32.884Z

Resultados: `{passed: 104, failed: 0, skipped: 0, total: 104}`

Descripciones catalogadas: 104/104

Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.

### Fuentes de los tests

- Resultados por test: [backend.json](./backend.json) — 104 tests, generado el 2026-12-13T13:30:32.884Z.
- Captura de terminal: [backend.log](./backend.log)
- Resultado crudo del runner: [backend.junit.xml](./backend.junit.xml) — 112 casos.
- Captura real de Windows Terminal: [backend-screenshot.png](./backend-screenshot.png) · [backend-metadata.json](./backend-metadata.json)
- Tests tolerados preexistentes: 8 tests en agent-token-persistence.integration.test.ts, project-architecture-live.integration.test.ts, project-sync.integration.test.ts (incluidos en el crudo; no cuentan en el resumen).

### Inventario: backend

#### agent-execution (9 archivos · 38 tests)

##### agent-execution/agent-execution.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | agent execution endpoints::registers an invocation and returns its id immediately | 12346 | Verifies that creating an evaluation-bound execution returns 201 immediately with its id and Waiting status. |
| **passed** | agent execution endpoints::closes the run with the agent result | 9706 | Verifies that a completion callback stores the agent result, token counts, status and finish time. |
| **passed** | agent execution endpoints::records a failure with its error message | 9593 | Verifies that a failure completion is stored as Failed with a withheld error and no result. |
| **passed** | agent execution endpoints::refuses to mark a failure without an error | 10121 | Verifies that marking a run Failed without an error is rejected with 422. |
| **passed** | agent execution endpoints::ignores a duplicate callback on a finished run | 9369 | Verifies that a second failure callback on a completed run returns 200 without changing its Completed result. |
| **passed** | agent execution endpoints::marks a run as running | 9277 | Verifies that the running callback returns 200 and changes the run status to Running. |
| **passed** | agent execution endpoints::404s for an unknown execution | 8824 | Verifies that reading or completing unknown execution 4242 returns 404. |
| **passed** | agent execution endpoints::rejects a malformed id | 8947 | Verifies that a non-numeric execution id is rejected with 400. |
| **passed** | agent execution endpoints::rejects an open request without an evaluation | 9043 | Verifies that opening an execution with only an agent type and no evaluationId returns 400. |
| **passed** | agent execution endpoints::returns before the agent finishes | 8955 | Verifies that opening returns 201 with Waiting status even when the agent invoker never settles. |
| **passed** | agent execution endpoints::invokes the agent with the checkout path and this execution's id | 7051 | Verifies that dispatch passes the resolved checkout root_path and the new execution id to the agent. |
| **passed** | agent execution endpoints::records the result the agent reports back | 5586 | Verifies that running then completing callbacks persist the reported result with start and finish times. |
| **passed** | agent execution endpoints::records the failure the agent reports back | 4579 | Verifies that a reported failure persists as Failed with a withheld error and null result. |
| **passed** | agent execution endpoints::fails the run when the agent-server cannot be reached | 3761 | Verifies that an unreachable agent-server fails the run with sanitized backend_dispatch_failed detail and no result. |
| **passed** | agent execution endpoints::never reaches the agent when the project has no checkout | 3639 | Verifies that a project without checkout never invokes the agent and the run fails as undispatched. |
| **passed** | agent execution endpoints::422s when the evaluation does not exist | 3552 | Verifies that opening with a nonexistent evaluationId returns 422 naming the missing evaluation. |
| **passed** | agent execution endpoints::422s when the agent type is not registered | 3386 | Verifies that opening with the unregistered agent type not-an-agent returns 422 naming it. |
| **passed** | agent execution endpoints::opens a direct run without an evaluation and hands the input over | 3437 | Verifies that a direct run returns 201 with null evaluationId and passes its input to the invoker. |
| **passed** | agent execution endpoints::passes a direct input without root_path through untouched | 3485 | Verifies that a direct input without root_path reaches the invoker unchanged and unassociated. |
| **passed** | agent execution endpoints::422s a direct run that escapes the workspace | 3371 | Verifies that a direct root_path escaping the workspace is rejected with 422. |
| **passed** | agent execution endpoints::400s a direct run without an input | 3423 | Verifies that a direct run without an input payload is rejected with 400. |
| **passed** | agent execution endpoints::fails a direct run when the checkout is missing | 3506 | Verifies that a direct run with a missing checkout fails without ever invoking the agent. |
| **passed** | agent execution endpoints::422s a direct run with an unknown agent type | 3355 | Verifies that a direct run with an unknown agent type returns 422 naming that type. |

##### agent-execution/execution-error-details.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | structured errors survive callbacks, projections, stale updates and database reconnection::root completion preserves source attribution across HTTP, WebSocket and audit summaries | 2414 | Verifies that root errorDetail attribution survives HTTP, WebSocket and audit summaries, and repeat callbacks cannot replace it. |
| **passed** | structured errors survive callbacks, projections, stale updates and database reconnection::child incidents persist under the root and terminal callbacks cannot replace or erase them | 167 | Verifies that child invocation error_detail persists under the root despite late or changed terminal callbacks. |
| **passed** | structured errors survive callbacks, projections, stale updates and database reconnection::legacy failures retain only known data and malformed metadata is rejected | 39 | Verifies that legacy failures keep only known data, and malformed errorDetail dates, codes or long messages return 400. |
| **passed** | structured errors survive callbacks, projections, stale updates and database reconnection::secrets cannot cross callbacks, storage, events or historical read projections | 439 | Verifies that secrets sent in errors never leak into storage, events, responses or historical read projections. |

##### agent-execution/agent-catalog.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | HTTP discovery synchronizes only declared agents and optional children, preserving selections and history | 17603 | Verifies that catalog sync imports only declared agents and children, preserves settings and history, and leaves data unchanged for invalid catalogs. |

##### agent-execution/agent-category-settings.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | category assignments cover declared model owners atomically and shared agents verify effective access | 12499 | Verifies that category assignment atomically covers declared model owners, and shared agents verify through their effective access. |

##### agent-execution/agent-configuration-execution.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | model access gates execution; immutable snapshots, credentials and verification revisions | 14141 | Verifies that access checks gate execution and later config or credential changes reset verification without altering prior snapshots. |

##### agent-execution/agent-settings.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | agent settings list discovered types and preserve assignments without exposing keys | 12623 | Verifies that settings list discovered types with preserved assignments and parameters, reject mismatched providers, and never expose keys. |

##### agent-execution/audit-cancellation.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project cancellation validates ownership, persists one request and broadcasts without claiming termination | 12344 | Verifies that cancellation for a wrong project 404s, then persists one request, broadcasts Running and sends only once. |
| **passed** | persisted requests resume after restart and finish only after agent-server confirms cancellation | 11680 | Verifies that a persisted cancellation resumes after restart and completes only after the agent-server reports cancelled. |
| **passed** | persistent dispatch admission cannot win after cancellation and terminal runs remain unchanged | 9393 | Verifies that dispatch claim fails after cancellation is requested, and cancelling a completed run leaves it unchanged. |
| **passed** | a persisted request without run_id is delivered after a late running callback, including after restart | 13785 | Verifies that a cancellation saved without run_id is sent once after a late running callback, even across restart. |

##### agent-execution/execution-events.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | durable events are append-only, idempotent, chronological, isolated and content-free | 10934 | Verifies that durable events are append-only and idempotent, ordered, isolated by execution and stripped of private content. |

##### agent-execution/trace.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | writes a parseable NDJSON trace for the audit lifecycle with schema-valid envelopes | 11416 | Verifies that a real audit writes a parseable, schema-valid NDJSON trace with lifecycle events and no secrets. |
| **passed** | VERAUD_TRACE_ENABLED=0 disables trace writes without breaking the audit | 10136 | Verifies that VERAUD_TRACE_ENABLED=0 creates no trace directory while the audit still completes. |

#### config (1 archivos · 5 tests)

##### config/ai-providers.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ai providers API::seeds OpenAI, Anthropic, Google and Groq | 246 | Verifies that the provider list seeds Anthropic, Google, Groq and OpenAI in order. |
| **passed** | ai providers API::seeds both Gemini Flash Lite models under Google and remains idempotent | 59 | Verifies that Google seeds both Gemini Flash Lite models idempotently without duplicating seeded ids. |
| **passed** | ai providers API::allows browser deletes through CORS | 11 | Verifies that a browser DELETE preflight for provider models is allowed through CORS headers. |
| **passed** | ai providers API::manages models scoped by provider | 221 | Verifies that provider-scoped model CRUD returns 201, 200 and 204 and rejects duplicates, invalid names and wrong providers. |
| **passed** | ai providers API::manages credentials without ever exposing the full key | 168 | Verifies that credential create, rename, rotate and delete expose only a masked preview, never the full key. |

#### infrastructure (1 archivos · 1 tests)

##### infrastructure/openapi.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | OpenAPI portal::serves Swagger UI, its assets, and the discovered backend specification | 11640 | Verifies that /docs serves Swagger UI and assets and /docs/json exposes a valid spec matching the expected 66 operations. |

#### project (7 archivos · 40 tests)

##### project/architecture-context.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | version-bound architecture context::discovers active context even when newer completed executions fill the recent window | 12319 | Verifies that /recent returns 50 ids including a running architecture-context execution despite 55 newer completions, without payloads. |
| **passed** | version-bound architecture context::resolves the path server-side, adopts an active execution and atomically retains native JSON by version | 9559 | Verifies that server-side path resolution adopts one active execution, then atomically retains its native JSON artifact by version. |
| **passed** | version-bound architecture context::preflights model access before the graph and reuses its verified config exactly once | 8887 | Verifies that preflight verifies the model once, issues a one-time token, and dispatch reuses it without re-verifying. |
| **passed** | version-bound architecture context::rejects an unconfigured agent during preflight without creating project execution records | 8578 | Verifies that preflight for an agent without model and credential returns 422 and creates no execution records. |
| **passed** | version-bound architecture context::invalidates preflight when the saved configuration changes before dispatch | 8989 | Verifies that changing saved model or credential after preflight makes dispatch return 422 and creates no execution. |
| **passed** | version-bound architecture context::rejects stale/missing artifacts without closing the execution, preserves retries and separates commits | 9262 | Verifies that stale or null context results return 422 without closing the run, and retries stay separated by commit. |
| **passed** | version-bound architecture context::keeps explicit direct input unassociated and rejects ambiguous or invalid project targets | 8914 | Verifies that explicit direct input stays unassociated, while ambiguous or invalid project targets are rejected. |

##### project/project-architecture.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project architecture endpoint::saves the version, creates an evaluation and starts the three-stage pipeline | 12051 | Verifies that POST architecture saves version and evaluation and starts the three-stage pipeline with per-stage configs. |
| **passed** | project architecture endpoint::lists versions with all three pipeline runs | 9674 | Verifies that listing versions returns the saved version with all three completed pipeline executions. |
| **passed** | project architecture endpoint::merges the pipeline-level diagram into the finished architecture row | 9477 | Verifies that the pipeline-level architecture diagram is merged into the finished architecture execution result. |
| **passed** | project architecture endpoint::404s for an unknown project | 8513 | Verifies that requesting architecture for an unknown project returns 404. |
| **passed** | project architecture endpoint::400s for a malformed hash | 9007 | Verifies that a malformed commit hash is rejected with 400. |
| **passed** | project architecture endpoint::422s when the project is syncing | 8520 | Verifies that architecture for a syncing project returns 422 mentioning syncing. |
| **passed** | project architecture endpoint::422s when the project has no checkout | 8840 | Verifies that architecture for a project without a checkout returns 422. |
| **passed** | project architecture endpoint::422s naming the stage without model and credential configured | 6415 | Verifies that a missing semantic_validation model and credential returns 422 naming that stage. |
| **passed** | project architecture endpoint::422s when the same version already has an open run | 5416 | Verifies that a second architecture run for a version with an open run returns 422. |
| **passed** | project architecture endpoint::fails all three rows when the pipeline cannot start | 4779 | Verifies that an unreachable pipeline start fails all three stage executions. |

##### project/project-git.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project git API::lists remote-only branches too | 543 | Verifies that branch listing includes main and feature, reports main as current with no detached hash. |
| **passed** | project git API::resolves a branch hash via a task | 253 | Verifies that rev-parse for main returns its commit hash and a task id. |
| **passed** | project git API::lists commits paginated | 212 | Verifies that log with limit 1 and offset 1 returns only the first commit with matching pagination fields. |
| **passed** | project git API::checks out a commit detached with force | 213 | Verifies that checking out the main commit returns its hash and a task id. |
| **passed** | project git API::re-attaches HEAD by checking out a branch | 1099 | Verifies that after a detached checkout, checkout-branch feature re-attaches HEAD and log shows its third commit. |
| **passed** | project git API::lists the files tracked at HEAD | 205 | Verifies that tree listing at HEAD includes file.txt and returns a task id. |
| **passed** | project git API::follows the checkout when listing files again | 522 | Verifies that after checking out feature, tree listing includes feature-only files from that checkout. |
| **passed** | project git API::rejects invalid branches with 400 without creating side effects | 35 | Verifies that rev-parse rejects the malformed branch bad;branch with 400. |
| **passed** | project git API::reads a text file from the workspace checkout | 12 | Verifies that reading file.txt from the checkout returns its path, non-empty content and byte size. |
| **passed** | project git API::rejects traversal paths with 400 | 23 | Verifies that a file path escaping the checkout is rejected with 400. |
| **passed** | project git API::rejects missing files with 422 | 9 | Verifies that reading a nonexistent file returns 422. |
| **passed** | project git API::rejects unknown projects with 404 | 8 | Verifies that listing branches for an unknown project returns 404. |

##### project/project-listing.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project listing API::lists projects with branch and commit when present | 178 | Verifies that GET /projects lists both projects, exposing branch and commit only for the selected version. |

##### project/projects.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | projects API with mocked github::registers a project and enqueues its task | 276 | Verifies that registering a mocked GitHub URL returns 201 QUEUED and leaves one active task. |
| **passed** | projects API with mocked github::rejects malformed urls with 400 | 45 | Verifies that a malformed repository URL is rejected with 400. |
| **passed** | projects API with mocked github::rejects duplicates with 409 | 32 | Verifies that registering the same GitHub repository twice returns 409 on retry. |
| **passed** | projects API with mocked github::rejects inaccessible repos with 422 | 8 | Verifies that a GitHub 404 repository response is rejected with 422. |
| **passed** | projects API with mocked github::registers a private SSH URL without GitHub API metadata and reclones with SSH | 95 | Verifies that a private SSH URL registers without GitHub metadata, lists as ssh, and reclones via SSH on sync. |
| **passed** | projects API with the real github api::clones and streams task events over ws | 10953 | Verifies that a real GitHub registration clones Hello-World and streams Queued, Running and Succeeded task events over WS. |

##### project/project-deletion.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | delete wipes the project database rows, event streams, tasks, artifacts and the checkout | 11307 | Verifies that DELETE removes all project rows, events, tasks, artifacts and checkout, then a retry returns 404. |
| **passed** | an open audit execution is asked to cancel first; nothing is deleted until it terminates | 9040 | Verifies that deleting with an open audit sends one cancellation, returns 202 cancelling and deletes nothing until it terminates. |
| **passed** | a project with a queued/running git task cannot be deleted | 8424 | Verifies that a project with a Running git task returns 422 on delete and remains stored. |

##### project/project-graph.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | runs Graphify as a detached Task, persists callback state and isolates it from audit execution | 11980 | Verifies that Graphify runs as a detached task with token-protected callbacks, persists phases, and creates no audit execution. |

#### quality-audit (5 archivos · 17 tests)

##### quality-audit/maintainability-context.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | automatic maintainability context::blocks missing/wrong-project/wrong-commit context before creating an audit, but allows security | 11221 | Verifies that missing, wrong-project or wrong-commit context blocks maintainability audits with 422 but allows security. |
| **passed** | automatic maintainability context::forwards the latest usable JSON unchanged and pins its identity in the audit snapshot | 9470 | Verifies that the latest usable context JSON is forwarded unchanged and its identity is pinned in the audit snapshot. |
| **passed** | automatic maintainability context::rejects manual substitution, failed-only context and malformed availability queries | 8752 | Verifies that manual context substitution, failed-only context and malformed availability queries are rejected. |

##### quality-audit/maintainability-v2.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | replaces V1 without deleting history and automatically forwards the version's stored context | 11771 | Verifies that replacing V1 agents keeps historical executions, rejects manual context, and forwards the version stored context. |

##### quality-audit/quality-audit-list.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | paginates lightweight audit summaries without materializing stored artifacts | 14477 | Verifies that audit listing paginates lightweight summaries without returning stored report or configuration artifacts. |

##### quality-audit/quality-audit.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | runs exploratory functional adequacy through the unchanged audit endpoint without functional credentials (security: false) | 11403 | Verifies that exploratory functional adequacy alone runs via the audits endpoint with no model config or snapshot. |
| **passed** | runs exploratory functional adequacy through the unchanged audit endpoint without functional credentials (security: true) | 8297 | Verifies that exploratory functional adequacy with security runs via the audits endpoint verifying only the security agent. |
| **passed** | runs a maintainability audit and persists one partial report and Word artifact independently of architecture | 8412 | Verifies that a maintainability audit persists one partial report and Word artifact independently of architecture. |
| **passed** | runs a security audit and persists one partial report and Word artifact independently of architecture | 6149 | Verifies that a security audit persists one partial report and Word artifact independently of architecture. |
| **passed** | runs a maintainability+security audit and persists one partial report and Word artifact independently of architecture | 4923 | Verifies that a maintainability plus security audit persists one partial report and Word artifact independently of architecture. |
| **passed** | runs a security+maintainability audit and persists one partial report and Word artifact independently of architecture | 4818 | Verifies that a security plus maintainability audit persists one partial report and Word artifact independently of architecture. |
| **passed** | runs a functional_adequacy audit and persists one partial report and Word artifact independently of architecture | 4656 | Verifies that a functional_adequacy audit persists one partial report and Word artifact independently of architecture. |
| **passed** | runs a maintainability+functional_adequacy audit and persists one partial report and Word artifact independently of architecture | 4905 | Verifies that a maintainability plus functional_adequacy audit persists one partial report and Word artifact independently of architecture. |
| **passed** | runs a security+functional_adequacy audit and persists one partial report and Word artifact independently of architecture | 4733 | Verifies that a security plus functional_adequacy audit persists one partial report and Word artifact independently of architecture. |
| **passed** | runs a maintainability+security+functional_adequacy audit and persists one partial report and Word artifact independently of architecture | 5027 | Verifies that a maintainability, security and functional_adequacy audit persists one partial report and Word artifact independently. |
| **passed** | runs a maintainability audit after losing its HTTP connection and persists one partial report and Word artifact independently of architecture | 4748 | Verifies that a maintainability audit losing its HTTP connection recovers without duplicate dispatch and still persists report and Word artifact. |

##### quality-audit/verification-suite.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | runs the verification suite end-to-end over HTTP against a completed audit with artifacts | 11454 | Verifies that verification-suite generation over HTTP returns 202 without leaking credentials, reaches ready and serves a ZIP. |

#### security (1 archivos · 2 tests)

##### security/credential-boot.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | boots over a plaintext legacy database: encrypts in place, preserves IDs, and is idempotent across reboots | 11177 | Verifies that booting over a plaintext legacy database encrypts credentials in place, preserves ids and stays idempotent on reboot. |
| **passed** | fails closed and refuses to boot when the local master key is corrupted after credentials were encrypted | 6413 | Verifies that corrupting the DPAPI master key after encryption makes buildApp reject with CredentialEncryptionError. |

#### task (1 archivos · 1 tests)

##### task/tasks.integration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | lists only Queued/Running tasks in id order with mapped project fields and no internals | 8807 | Verifies that active tasks list only Queued and Running tasks in id order with mapped project fields and no internal fields. |

