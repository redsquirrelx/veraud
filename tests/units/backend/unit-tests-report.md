# Informe de tests unitarios — Veraud

Generado: 2026-12-12T21:56:38.376Z

Ejecución de la suite unitaria `backend` desde `tests/units/backend/`, con el resultado de cada test.

## Índice

- [Cómo se ejecutaron los tests](#como-se-ejecutaron-los-tests)
- [Resultado de la corrida](#resultado-de-la-corrida)
  - [Captura de la corrida](#captura-de-la-corrida)
- [Detalle de la suite: backend](#detalle-de-la-suite-backend)
  - [Por categoría](#por-categoria)
  - [Fallos: 0](#fallos-0)
- [Inventario de tests](#inventario-de-tests)
  - [Fuentes de los tests](#fuentes-de-los-tests)
  - [Inventario: backend](#inventario-backend)
    - [config (3 archivos · 22 tests)](#config-3-archivos-22-tests)
      - [config/ai-provider.service.test.ts](#config-ai-provider-service-test-ts)
      - [config/cors-origins.test.ts](#config-cors-origins-test-ts)
      - [config/workspace.test.ts](#config-workspace-test-ts)
    - [infrastructure (12 archivos · 77 tests)](#infrastructure-12-archivos-77-tests)
      - [infrastructure/direct-input.guard.test.ts](#infrastructure-direct-input-guard-test-ts)
      - [infrastructure/git.executor.test.ts](#infrastructure-git-executor-test-ts)
      - [infrastructure/github.client.test.ts](#infrastructure-github-client-test-ts)
      - [infrastructure/registerApiSchemas.test.ts](#infrastructure-registerapischemas-test-ts)
      - [infrastructure/registerAsyncApi.test.ts](#infrastructure-registerasyncapi-test-ts)
      - [infrastructure/responseSerializationAudit.test.ts](#infrastructure-responseserializationaudit-test-ts)
      - [infrastructure/service.task-executor.test.ts](#infrastructure-service-task-executor-test-ts)
      - [infrastructure/status.test.ts](#infrastructure-status-test-ts)
      - [infrastructure/task-git.test.ts](#infrastructure-task-git-test-ts)
      - [infrastructure/task.runner.test.ts](#infrastructure-task-runner-test-ts)
      - [infrastructure/task.scheduler.test.ts](#infrastructure-task-scheduler-test-ts)
      - [infrastructure/agent-server.client.test.ts](#infrastructure-agent-server-client-test-ts)
    - [project (5 archivos · 39 tests)](#project-5-archivos-39-tests)
      - [project/project-git.service.test.ts](#project-project-git-service-test-ts)
      - [project/project-listing.unit.test.ts](#project-project-listing-unit-test-ts)
      - [project/project.controller.test.ts](#project-project-controller-test-ts)
      - [project/project.service.test.ts](#project-project-service-test-ts)
      - [project/project-historical-file.test.ts](#project-project-historical-file-test-ts)
    - [quality-audit (8 archivos · 35 tests)](#quality-audit-8-archivos-35-tests)
      - [quality-audit/quality-audit-artifacts.test.ts](#quality-audit-quality-audit-artifacts-test-ts)
      - [quality-audit/verification-commits.test.ts](#quality-audit-verification-commits-test-ts)
      - [quality-audit/verification-suite.test.ts](#quality-audit-verification-suite-test-ts)
      - [quality-audit/audit-issues.test.ts](#quality-audit-audit-issues-test-ts)
      - [quality-audit/audit-run-configuration.test.ts](#quality-audit-audit-run-configuration-test-ts)
      - [quality-audit/quality-audit-evidence.test.ts](#quality-audit-quality-audit-evidence-test-ts)
      - [quality-audit/quality-audit-file.test.ts](#quality-audit-quality-audit-file-test-ts)
      - [quality-audit/quality-audit-finding-resolution.test.ts](#quality-audit-quality-audit-finding-resolution-test-ts)
    - [security (2 archivos · 6 tests)](#security-2-archivos-6-tests)
      - [security/security-scan.test.ts](#security-security-scan-test-ts)
      - [security/credential-encryption.test.ts](#security-credential-encryption-test-ts)
    - [task (2 archivos · 4 tests)](#task-2-archivos-4-tests)
      - [task/task.controller.test.ts](#task-task-controller-test-ts)
      - [task/task.service.test.ts](#task-task-service-test-ts)
    - [agent-execution (6 archivos · 22 tests)](#agent-execution-6-archivos-22-tests)
      - [agent-execution/agent-execution.monitor.test.ts](#agent-execution-agent-execution-monitor-test-ts)
      - [agent-execution/agent-execution.repository.test.ts](#agent-execution-agent-execution-repository-test-ts)
      - [agent-execution/agent-monitor-cache.test.ts](#agent-execution-agent-monitor-cache-test-ts)
      - [agent-execution/audit-cancellation.test.ts](#agent-execution-audit-cancellation-test-ts)
      - [agent-execution/audit-reconciliation.test.ts](#agent-execution-audit-reconciliation-test-ts)
      - [agent-execution/invocationReceipt.test.ts](#agent-execution-invocationreceipt-test-ts)

## Cómo se ejecutaron los tests

La suite se ejecuta con `tests/units/backend/run.cmd`, que puede lanzarse desde cualquier carpeta:

`backend/run.cmd → runner/bootstrap.ps1 → run-and-report.mjs → run-unit-tests.mjs → backend.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.

1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.
2) **Ejecución.** `run-unit-tests.mjs` corre el comando `node --import tsx --test --test-reporter=spec --test-reporter=junit --test-reporter-destination=stdout --test-reporter-destination=tests/units/backend/backend.junit.xml tests/units/backend/agent-execution/agent-execution.monitor.test.ts tests/units/backend/agent-execution/agent-execution.repository.… (2416 caracteres)` desde el directorio de la app, con la salida visible en terminal. El resultado queda en tres archivos: `backend.log` (salida), `backend.junit.xml` (crudo) y `backend.json` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). Antes de sobrescribir, la corrida anterior se archiva en `history/`.
3) **Informe.** `build-report.mjs` lee `backend.json` y genera este documento en Markdown y PDF (Chromium).
4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow` sin enfocarla ni minimizarla. Guarda `backend-screenshot.png` y su `backend-metadata.json` (con el código de salida de la captura), y cierra la ventana.
5) **Verificación y cierre.** Se comprueban enlaces, conteos contra el crudo y limpieza de artefactos. El código de salida del `run.cmd` refleja la orquestación; en esta corrida la suite terminó con código 0.

## Resultado de la corrida

**205 tests · 205 passed (100.0 %) · 0 failed · 0 skipped.**

Los fallos se detallan en este informe. Versión imprimible: [unit-tests-report.pdf](./unit-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| backend | 205 | 205 | 0 | 0 | 24.6 | [backend.log](./backend.log) | [backend.json](./backend.json) |

### Captura de la corrida

Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Captura de la corrida en Windows Terminal](./backend-screenshot.png)

| app | captura final | metadatos |
| --- | --- | --- |
| backend | [backend-screenshot.png](./backend-screenshot.png) | [backend-metadata.json](./backend-metadata.json) |

## Detalle de la suite: backend

Comando: `node --import tsx --test --test-reporter=spec --test-reporter=junit --test-reporter-destination=stdout --test-reporter-destination=tests/units/backend/backend.junit.xml tests/units/backend/agent-execution/agent-execution.monitor.test.ts tests/units/backend/agent-execution/agent-execution.repository.… (2416 caracteres)`

Captura de consola: [backend.log](./backend.log) · Resultado crudo: [backend.junit.xml](./backend.junit.xml)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| agent-execution | 22 | 22 | 0 | 0 |
| config | 22 | 22 | 0 | 0 |
| infrastructure | 77 | 77 | 0 | 0 |
| project | 39 | 39 | 0 | 0 |
| quality-audit | 35 | 35 | 0 | 0 |
| security | 6 | 6 | 0 | 0 |
| task | 4 | 4 | 0 | 0 |

### Fallos: 0

Sin fallos.

## Inventario de tests

Fecha: 2026-12-12T21:56:38.292Z

Resultados: `{passed: 205, failed: 0, skipped: 0, total: 205}`

Descripciones catalogadas: 205/205

Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.

### Fuentes de los tests

- Resultados por test: [backend.json](./backend.json) — 205 tests, generado el 2026-12-12T21:56:38.292Z.
- Captura de terminal: [backend.log](./backend.log)
- Resultado crudo del runner: [backend.junit.xml](./backend.junit.xml) — 205 casos.
- Captura real de Windows Terminal: [backend-screenshot.png](./backend-screenshot.png) · [backend-metadata.json](./backend-metadata.json)

### Inventario: backend

#### config (3 archivos · 22 tests)

##### config/ai-provider.service.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | maskApiKey::hides everything but the last four characters | 2 | Verifies that maskApiKey keeps only the last four characters and fully masks shorter keys. |
| **passed** | AiProviderService providers::lists seeded providers with masked credentials | 7 | Verifies that listing providers returns their models and credentials with masked previews and inUse flags. |
| **passed** | AiProviderService providers::marks models and credentials assigned to an agent | 1 | Verifies that models and credentials referenced by agent settings are reported with inUse true. |
| **passed** | AiProviderService providers::rejects unknown providers | 4 | Verifies that get, createModel and createCredential for an unknown provider reject with AiProviderNotFoundError. |
| **passed** | AiProviderService models::renames in-use models but rejects duplicates and foreign ids | 4 | Verifies that renaming an in-use model trims whitespace while duplicate, invalid, foreign or missing models are rejected. |
| **passed** | AiProviderService models::creates a model trimming its name | 1 | Verifies that creating a model trims surrounding whitespace from its name. |
| **passed** | AiProviderService models::rejects duplicate and invalid model names | 1 | Verifies that creating a duplicate model or names with spaces, symbols, emptiness or double dots is rejected. |
| **passed** | AiProviderService models::deletes a model of the same provider | 1 | Verifies that deleting a model owned by the given provider records its deletion. |
| **passed** | AiProviderService models::rejects deleting missing, foreign or in-use models | 1 | Verifies that deleting a missing, foreign-provider or in-use model is rejected. |
| **passed** | AiProviderService credentials::renames credentials without changing the key unless a replacement is supplied | 3 | Verifies that renaming a credential keeps its stored key unless a replacement is given, and rejects duplicate, invalid or foreign updates. |
| **passed** | AiProviderService credentials::creates a credential returning only its preview | 1 | Verifies that creating a credential returns only its masked preview, not the raw API key. |
| **passed** | AiProviderService credentials::rejects duplicate and invalid credentials | 1 | Verifies that creating a duplicate credential or one with an empty name or key containing spaces is rejected. |
| **passed** | AiProviderService credentials::deletes a credential of the same provider | 1 | Verifies that deleting a credential owned by the given provider records its deletion. |
| **passed** | AiProviderService credentials::rejects deleting missing, foreign or in-use credentials | 1 | Verifies that deleting a missing, foreign-provider or in-use credential is rejected. |

##### config/cors-origins.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | CORS origin normalization::adds https to a bare Cloudflare Quick Tunnel hostname | 6 | Verifies that a bare trycloudflare.com hostname is normalized to an https origin. |
| **passed** | CORS origin normalization::removes trailing slashes and paths | 1 | Verifies that trailing slashes, paths and query strings are stripped from CORS origins. |
| **passed** | CORS origin normalization::uses http for local development hosts | 2 | Verifies that localhost, 127.0.0.1 and [::1] origins are normalized with http instead of https. |
| **passed** | CORS origin normalization::accepts comma-separated values, trims, and deduplicates | 1 | Verifies that comma-separated entries are split, trimmed and deduplicated case-insensitively. |
| **passed** | CORS origin normalization::ignores blanks and invalid entries | 4 | Verifies that blank and non-URL CORS entries are ignored, keeping only valid origins. |

##### config/workspace.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | workspace resolution::finds the repo root by git marker from any nested package | 41 | Verifies that the repo root is found by walking up to a .git marker from a nested package directory. |
| **passed** | workspace resolution::falls back to the historical layout without a git marker | 4 | Verifies that without a .git marker the workspace falls back to the historical ../appdata/workspace layout. |
| **passed** | workspace resolution::prefers the explicit override | 1 | Verifies that an explicit workspace override is preferred over the default resolution. |

#### infrastructure (12 archivos · 77 tests)

##### infrastructure/direct-input.guard.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | direct input guard::passes inputs without root_path through untouched | 3 | Verifies that inputs without root_path are returned unchanged, as the same object. |
| **passed** | direct input guard::resolves a relative root_path inside the workspace | 2 | Verifies that a relative root_path is resolved to an absolute path inside the workspace. |
| **passed** | direct input guard::rejects traversal outside the workspace | 5 | Verifies that ../, .., empty and non-string root_path values throw InvalidDirectInputError. |
| **passed** | direct input guard::rejects a sibling sharing a string prefix with the workspace | 2 | Verifies that a sibling path sharing the workspace string prefix is rejected as invalid direct input. |
| **passed** | direct input guard::fails the checkout check when the folder is missing or empty | 3 | Verifies that assertDirectCheckout throws WorkspaceMissingError for missing or empty folders. |
| **passed** | direct input guard::accepts a checkout with content | 4 | Verifies that assertDirectCheckout does not throw when the checkout folder contains a file. |

##### infrastructure/git.executor.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | git executor::accepts new SSH hosts non-interactively and retains the external SSH environment | 6 | Verifies that remote Git env disables prompts, adds non-interactive SSH options, and preserves external SSH_AUTH_SOCK, HOME and GIT_SSH_COMMAND. |
| **passed** | git executor::reports captured SSH authentication errors instead of waiting for terminal input | 322 | Verifies that a remote command failing with captured stderr rejects with that authentication error instead of waiting. |
| **passed** | git executor::times out remote commands and terminates their child process tree | 2418 | Verifies that a remote command exceeding its timeout rejects as timed out and its spawned child is terminated. |
| **passed** | git executor::formats arguments with spaces, quotes and empty values unambiguously | 1 | Verifies that formatCommand quotes arguments containing spaces or quotes, and empty values, unambiguously. |
| **passed** | git executor::uses depth 1 only for shallow clones over HTTPS and SSH | 1 | Verifies that gitArgv adds --depth 1 only to shallow clones over HTTPS and SSH, omitting it for full clones. |
| **passed** | git executor::builds argv without shell interpolation | 4 | Verifies that gitArgv builds exact argv arrays for clone, pull, fetch, listing, checkout and log commands. |
| **passed** | git executor::marks only clone and pull as mutating | 1 | Verifies that touchesProjectStatus is true for clone, pull and fetch, and false for listing, rev-parse, checkout and log commands. |
| **passed** | git executor::describes the execution resolving the workspace folder | 1 | Verifies that describeGitCommand describes rev-parse as git binary with matching argv and mutating false. |

##### infrastructure/github.client.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | parseGithubUrl::parses a plain repo url | 7 | Verifies that parseGithubUrl parses a plain github.com HTTPS URL into owner, repo and https protocol. |
| **passed** | parseGithubUrl::trims .git suffix, slashes and extra path noise | 4 | Verifies that parseGithubUrl strips the .git suffix and trailing slash from a GitHub HTTPS URL. |
| **passed** | parseGithubUrl::rejects non-github hosts | 3 | Verifies that parseGithubUrl returns null for a non-GitHub host URL. |
| **passed** | parseGithubUrl::accepts GitHub SSH URLs without consulting the public API | 1 | Verifies that git@github.com and ssh://git@github.com URLs parse to owner and repo with ssh protocol. |
| **passed** | parseGithubUrl::rejects malformed and unexpected Git/SSH addresses | 10 | Verifies that parseGithubUrl returns null for evil hosts, root SSH user, traversal, query strings, file URLs and extra paths. |
| **passed** | parseGithubUrl::rejects urls without owner and repo | 1 | Verifies that parseGithubUrl returns null for a GitHub URL without repo and for non-URL input. |
| **passed** | GithubClient.checkAccess::returns metadata when the repo exists | 92 | Verifies that checkAccess returns id, owner and name metadata when the GitHub API responds 200. |
| **passed** | GithubClient.checkAccess::throws when the repo is missing | 3 | Verifies that checkAccess rejects as not accessible when the GitHub API responds 404. |

##### infrastructure/registerApiSchemas.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | shared API schemas::resolves every schema and converts nullable fields and references to OpenAPI 3.0 | 2444 | Verifies that all API_SCHEMAS resolve in OpenAPI 3.0 with nullable converted, refs resolved, and required nullable fields enforced. |
| **passed** | shared API schemas::serializes nested public provider responses without exposing stored API keys | 64 | Verifies that nested AiProvider responses serialize without exposing the stored apiKey secret. |
| **passed** | shared API schemas::preserves Date serialization, nullable task fields and the existing success spelling | 31 | Verifies that ProjectSummary serializes Date and nulls, and Task preserves nullable fields and the Succeded spelling. |

##### infrastructure/registerAsyncApi.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AsyncAPI portal::serves the generated specification and local assets alongside Swagger | 4079 | Verifies that /docs/ws serves the portal, /docs/ws/spec serves valid AsyncAPI YAML, local assets load, Swagger works and missing assets 404. |
| **passed** | AsyncAPI portal::loads the same-origin spec, shows ws/wss addresses and handles HTTP errors | 23 | Verifies that portal.js fetches the same-origin spec, renders it, shows matching ws/wss address, and shows status on HTTP errors. |

##### infrastructure/responseSerializationAudit.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | response serialization audit::detects fields silently removed by a response schema | 651 | Verifies that the audit makes app.close() reject when a response schema silently strips a controller field. |
| **passed** | response serialization audit::accepts normal Date conversion, nulls and empty 204 responses | 32 | Verifies that the audit accepts Date-to-string conversion, null values and empty 204 responses without error. |

##### infrastructure/service.task-executor.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | service tasks::runs registered procedures with context, persisted states and events, without CLI or project sync | 44 | Verifies that a registered handler receives input and task/project context, emits Queued/Running/Succeeded, truncates the log, and skips git and project sync. |
| **passed** | service tasks::supports async service calls and handlers with no return value | 2 | Verifies that an async handler with no return value calls the service once and succeeds with null exit code/log and empty output. |
| **passed** | service tasks::can call an HTTP service without launching a command | 285 | Verifies that a service handler making a real HTTP fetch returns its body as output with one request and no git command launched. |
| **passed** | service tasks::fails unknown handlers without leaving queued rows or executing arbitrary work | 3 | Verifies that missing, toString and __proto__ handlers fail without executing work, leaving no queued rows or leaking input in updates. |
| **passed** | service tasks::persists service failure safely, releases its locks and continues the queue | 14 | Verifies that a failing exclusive service is persisted as Failed without leaking its error, releases its lock, and lets the next task run. |
| **passed** | service tasks::does not execute work if its Running state cannot be persisted and releases the queue | 6 | Verifies that when persisting Running fails, the handler is not executed, that task fails, and the next queued task then runs successfully. |
| **passed** | service tasks::lets independent services run during clone, but checkout readers wait | 5 | Verifies that during a clone an independent service runs immediately while a shared checkout reader waits until the clone finishes. |
| **passed** | service tasks::fails checkout-dependent services if clone fails, without invoking them | 10 | Verifies that when a clone fails, a queued checkout-dependent service fails citing the clone without its handler being invoked. |
| **passed** | service tasks::shares checkout locks with Git and does not let a later reader overtake a writer | 6 | Verifies that git checkout writers share the project lock with service readers and a later reader cannot overtake the waiting writer. |
| **passed** | service tasks::serializes a service group across projects without blocking unrelated work | 5 | Verifies that handlers in the same serialGroup run one at a time across projects while unrelated services in other projects still run. |

##### infrastructure/status.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | status endpoint::reports the agent server online | 11091 | Verifies that GET /status reports agentServer online when the agent server answers /api/status with ok. |
| **passed** | status endpoint::reports the agent server offline | 5065 | Verifies that GET /status reports agentServer offline when the configured agent server URL is unreachable. |
| **passed** | status endpoint::reports unknown without a configured url | 3297 | Verifies that GET /status reports agentServer unknown when no agent server URL is configured. |

##### infrastructure/task-git.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | TaskRunner git commands::lists local branches without touching project status | 2260 | Verifies that list-branches succeeds returning main and feature in the log without changing project status or synced state. |
| **passed** | TaskRunner git commands::resolves a branch hash without touching project status | 2216 | Verifies that rev-parse for main succeeds with its exact hash as the last log line and leaves project status untouched. |
| **passed** | TaskRunner git commands::lists commits with pagination | 2497 | Verifies that log-commits pagination returns one line for limit 1 offset 0 and an empty page for limit 10 offset 1. |
| **passed** | TaskRunner git commands::checks out a commit detached with force | 2393 | Verifies that checkout-detach moves HEAD to the given commit hash and leaves project status and sync state untouched. |
| **passed** | TaskRunner git commands::re-attaches a detached HEAD by checking out a branch | 2364 | Verifies that after a detached checkout, checkout-branch re-attaches HEAD to feature without touching project status or sync. |
| **passed** | TaskRunner git commands::lists the files tracked at HEAD without touching the project status | 1359 | Verifies that list-tree succeeds listing file.txt tracked at HEAD without touching project status or synced state. |
| **passed** | TaskRunner git commands::returns the whole listing even when it does not fit in the log trail | 2642 | Verifies that list-tree over 300 files truncates logTrail to 4000 chars but taskOutput returns all 301 lines starting with src/. |
| **passed** | TaskRunner git commands::fails cleanly for unknown branches | 1245 | Verifies that rev-parse for an unknown branch fails with status Failed and exit code 1. |

##### infrastructure/task.runner.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | TaskRunner.enqueue::clones only the latest commit in shallow mode and all history in full mode | 3014 | Verifies that shallow clones are shallow with one commit and no origin/other, while full clones have all 3 commits and remote branches. |
| **passed** | TaskRunner.enqueue::announces the queued task before running it | 171 | Verifies that a failing clone still emits Queued before Running/Failed with the persisted git command, sets SYNCING, and never marks synced. |
| **passed** | TaskRunner.enqueue::marks an SSH clone as failed and preserves the public-key diagnostic | 4 | Verifies that an SSH clone failing with a publickey error is Failed, preserves that diagnostic, and leaves the project only SYNCING. |
| **passed** | TaskRunner.enqueue::marks the project READY on success | 944 | Verifies that a successful clone transitions the project from SYNCING to READY and records one synced timestamp for that project. |
| **passed** | TaskRunner.enqueue::pulls an existing checkout keeping its branch | 2159 | Verifies that pull on an existing checkout succeeds staying on branch main and emits Queued, Running, then Succeded events for the pull task. |
| **passed** | TaskRunner.enqueue::fetches without moving a detached HEAD while marking sync | 1810 | Verifies that fetch on a detached checkout succeeds without moving HEAD from the pinned hash, marking the project SYNCING then READY and synced. |

##### infrastructure/task.scheduler.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | TaskRunner scheduling::keeps clones FIFO while unrelated queries run in parallel | 25 | Verifies that clones run FIFO (second clone starts only after the first) while an unrelated project's branch query runs in parallel. |
| **passed** | TaskRunner scheduling::blocks commands for both queued and active clones of their project | 4 | Verifies that a query for project 2 stays Queued behind its queued clone and its active clone, starting only after that clone finishes. |
| **passed** | TaskRunner scheduling::allows concurrent reads but does not let reads overtake a waiting writer | 4 | Verifies that two reads run concurrently, but a third read queued after a checkout writer waits until that writer finishes. |
| **passed** | TaskRunner scheduling::makes pull exclusive only within its project | 3 | Verifies that pull runs exclusively within its project: a same-project query waits while another project's pull runs in parallel. |
| **passed** | TaskRunner scheduling::makes fetch exclusive only within its project | 3 | Verifies that fetch runs exclusively within its project: a same-project query waits while another project's fetch runs in parallel. |
| **passed** | TaskRunner scheduling::makes checkout-branch exclusive only within its project | 7 | Verifies that checkout-branch runs exclusively within its project: a same-project query waits while another project's checkout runs in parallel. |
| **passed** | TaskRunner scheduling::makes checkout-detach exclusive only within its project | 2 | Verifies that checkout-detach runs exclusively within its project: a same-project query waits while another project's detach runs in parallel. |
| **passed** | TaskRunner scheduling::fails clone dependents without executing them and continues the clone queue | 3 | Verifies that when a clone fails its dependent query fails without executing citing the clone, while the next project's clone still runs. |
| **passed** | TaskRunner scheduling::waits for active reads before cloning and lets a pending clone precede waiting reads | 2 | Verifies that a clone waits for the active read, then runs before a waiting read for the same project, which runs last. |

##### infrastructure/agent-server.client.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | suite dispatch uses execution transport, forwards attempt identity and preserves uncertainty on socket loss | 790 | Verifies that suite dispatch uses execution transport, forwards attempt/config/commit, and socket loss is uncertain. |
| **passed** | snapshot reads only the existing live GET endpoint and validates audit identity | 97 | Verifies that getAuditSnapshot only GETs the live audit endpoint, rejects mismatched run_id, and maps 404 to unavailable. |
| **passed** | access verification distinguishes provider failures without exposing response bodies | 139 | Verifies that verify maps provider HTTP statuses to distinct ModelAccessError codes without leaking response bodies. |
| **passed** | HTTP dispatch sends captured config and access checks do not expose provider errors | 69 | Verifies that verify and run POST captured config to the correct endpoints and never expose provider secrets in errors. |
| **passed** | generic pipeline dispatch posts stage maps to the named pipeline | 46 | Verifies that runPipelineByName POSTs input, execution_ids and stage_configs to the named pipeline, preserving audit timeout. |
| **passed** | catalog discovery bounds stalled requests and rejects non-JSON responses with a controlled error | 49 | Verifies that getAgentCatalog rejects stalled and non-JSON responses with a controlled AgentCatalogError hiding the body. |
| **passed** | agent output default reads catalog detail without requesting developer controls | 20 | Verifies that getAgentOutputDefault returns output_token_default from catalog detail without level=developer. |
| **passed** | execution transport waits for delayed headers independently of fetch and bounds a stalled response body | 195 | Verifies that execution succeeds with delayed headers despite broken fetch, and a stalled response body aborts by timeout. |
| **passed** | a socket loss after dispatch is an uncertain outcome, not proof that the agent failed | 23 | Verifies that socket reset after dispatch is uncertain ECONNRESET, while refused connection is certain ECONNREFUSED. |
| **passed** | audit cancellation posts to the existing run and treats cancelling as active during reconciliation | 23 | Verifies that cancelAudit POSTs to the existing run, cancelling stays active with null result, and wrong run_id is rejected. |
| **passed** | reconciliation prefers compact summary and artifact manifests | 27 | Verifies that getAuditArtifacts returns null while running, then prefers summary and artifacts manifest endpoints once partial. |
| **passed** | reconciliation reads only the existing run and downloads artifacts only after termination | 36 | Verifies that getAuditResult only GETs the existing run, downloads report/docx only after termination, and 404 is unavailable. |

#### project (5 archivos · 39 tests)

##### project/project-git.service.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectService git commands::lists branches parsing local and remote names once | 15 | Verifies that branch listing parses local and remote names once, reporting the current branch and enqueued task. |
| **passed** | ProjectService git commands::reports a detached HEAD with its hash | 4 | Verifies that a detached HEAD is reported with its hash and no current branch. |
| **passed** | ProjectService git commands::resolves a branch hash trimming newlines | 5 | Verifies that resolving a branch hash trims trailing newlines from the runner output. |
| **passed** | ProjectService git commands::lists commits paginated parsing hash and subject | 4 | Verifies that commit listing parses hash and subject pairs and forwards limit and offset to the runner. |
| **passed** | ProjectService git commands::checks out a hash lowering case | 4 | Verifies that checking out a commit lowercases an uppercase hash before returning it. |
| **passed** | ProjectService git commands::lists the tracked files at HEAD | 4 | Verifies that listing tracked files at HEAD returns non-empty paths and enqueues a list-tree task. |
| **passed** | ProjectService git commands::maps a failed tree listing to a git error | 6 | Verifies that a failed tree-listing task rejects with GitOperationError. |
| **passed** | ProjectService git commands::reads a file from the workspace checkout | 4 | Verifies that reading a workspace file returns its path, content and size without enqueueing a task. |
| **passed** | ProjectService git commands::reads a nested file normalizing the path | 5 | Verifies that reading a nested file normalizes backslash separators to forward slashes. |
| **passed** | ProjectService git commands::rejects traversal, absolute and git paths without touching the runner | 4 | Verifies that traversal, absolute, empty and .git paths are rejected as invalid without using the runner. |
| **passed** | ProjectService git commands::rejects missing files, directories and binary content | 7 | Verifies that missing files, directories and binary content reject with ProjectFileError. |
| **passed** | ProjectService git commands::rejects unknown projects when reading files | 3 | Verifies that reading a file for an unknown project rejects with ProjectNotFoundError. |
| **passed** | ProjectService git commands::checks out a branch attaching HEAD | 3 | Verifies that checking out a branch enqueues a checkout-branch task and returns its branch and task id. |
| **passed** | ProjectService git commands::rejects invalid branches without creating tasks | 4 | Verifies that shell-like branch names, oversized limits and invalid hashes reject without creating tasks. |
| **passed** | ProjectService git commands::keeps tasks on git failure and maps to 422 errors | 5 | Verifies that git failures in branch listing and commit checkout reject with GitOperationError. |
| **passed** | ProjectService git commands::rejects missing workspaces without enqueueing | 2 | Verifies that git commands on a missing workspace reject with WorkspaceMissingError without enqueueing. |
| **passed** | ProjectService git commands::rejects unknown projects | 2 | Verifies that listing branches for an unknown project rejects with ProjectNotFoundError. |

##### project/project-listing.unit.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project listing unit::returns every project with its selected version | 7 | Verifies that listing projects returns every stored project including its selected branch and commit version. |
| **passed** | project listing unit::returns an empty list when nothing is registered | 1 | Verifies that listing projects returns an empty array when no projects are registered. |

##### project/project.controller.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | POST /api/projects clone preference::accepts both modes, defaults omitted values to full, and rejects invalid values | 1142 | Verifies that POST /api/projects accepts shallow and full modes, defaults omitted to full, and rejects invalid values with 400. |

##### project/project.service.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectService.registerProject::persists and requests a shallow clone for https://github.com/octocat/Hello-World | 9 | Verifies that registering an HTTPS repository persists it and requests a shallow clone when requested. |
| **passed** | ProjectService.registerProject::persists and requests a shallow clone for git@github.com:octocat/Hello-World.git | 1 | Verifies that registering an SSH repository persists it and requests a shallow clone when requested. |
| **passed** | ProjectService.registerProject::clones private SSH repositories without requesting public GitHub metadata | 5 | Verifies that private SSH repositories clone without GitHub metadata, storing a null repository id and ssh protocol. |
| **passed** | ProjectService.registerProject::rolls back a failed SSH clone | 3 | Verifies that a failed SSH clone rejects with RepoNotAccessibleError and deletes the task and project. |
| **passed** | ProjectService.registerProject::creates a QUEUED project once its clone succeeds | 2 | Verifies that a successful HTTPS clone creates a QUEUED project, enqueues the clone task and keeps both records. |
| **passed** | ProjectService.registerProject::rolls back when the clone fails | 2 | Verifies that a failed HTTPS clone rejects and rolls back by deleting the task and project. |
| **passed** | ProjectService.registerProject::rejects malformed urls | 2 | Verifies that registering a malformed repository URL rejects with InvalidUrlError. |
| **passed** | ProjectService.registerProject::rejects already registered repositories | 2 | Verifies that registering an already registered repository rejects with DuplicateProjectError. |
| **passed** | ProjectService.registerProject::wraps unexpected github failures as access errors without persisting | 2 | Verifies that an unexpected GitHub lookup failure is wrapped as a reachability error without persisting anything. |
| **passed** | ProjectService.syncProject::pulls when the workspace already has files | 7 | Verifies that syncing a project whose workspace has files enqueues a pull instead of a clone. |
| **passed** | ProjectService.syncProject::fetches without moving HEAD when detached | 5 | Verifies that syncing a detached checkout enqueues a fetch so HEAD is not moved. |
| **passed** | ProjectService.syncProject::clones when the workspace is empty | 2 | Verifies that syncing a project with an empty workspace enqueues an HTTPS clone. |
| **passed** | ProjectService.syncProject::reclones over SSH when an SSH project's workspace is empty | 2 | Verifies that syncing an SSH project with an empty workspace reclones over SSH using its stored protocol. |
| **passed** | ProjectService.syncProject::rejects unknown projects | 2 | Verifies that syncing an unknown project rejects with ProjectNotFoundError. |
| **passed** | ProjectService.syncProject::preserves shallow mode when recloning over https | 1 | Verifies that recloning over HTTPS into an empty workspace preserves the project's shallow mode. |
| **passed** | ProjectService.syncProject::preserves shallow mode when recloning over ssh | 1 | Verifies that recloning over SSH into an empty workspace preserves the project's shallow mode. |
| **passed** | ProjectService.syncProject::restores the previous status when sync fails | 4 | Verifies that a failed sync rejects with SyncFailedError, deletes its task and restores the previous READY status. |

##### project/project-historical-file.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | reads the audited Git blob rather than later or dirty checkout content, without changing HEAD or status | 3669 | Verifies that reading at a commit returns the audited blob, not later or dirty content, without changing HEAD or status. |
| **passed** | rejects missing history, absent paths, directories, symlinks, binary and oversized blobs without falling back | 3645 | Verifies that missing commits, absent, directory, symlink, binary or oversized blobs and unsafe paths are rejected without fallback. |

#### quality-audit (8 archivos · 35 tests)

##### quality-audit/quality-audit-artifacts.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | quality audit filesystem artifacts::serves compact execution issues and enforces project ownership | 1571 | Verifies that execution-issues returns compact issues without private evidence and 404s audits from another project. |
| **passed** | quality audit filesystem artifacts::validates compact artifacts and serves only the selected section | 29 | Verifies that manifest validation rejects escaping run_ids and section/report/document lookups return only requested artifacts. |
| **passed** | quality audit filesystem artifacts::streams report JSON and DOCX without materializing the artifacts in Node memory | 485 | Verifies that report and report.docx endpoints return 200 with JSON/DOCX payloads for the owned audit. |
| **passed** | quality audit filesystem artifacts::revalidates findings from the quality section instead of an embedded DOCX | 37 | Verifies that finding resolution revalidates F-1 from quality_results and starts execution 99 with that finding. |

##### quality-audit/verification-commits.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project verification commits::lists strict descendants of the baseline and never the baseline itself | 2879 | Verifies that verificationCommits returns only descendants of baseline, paginated newest-first, excluding baseline, with hasMore and branch tip. |
| **passed** | project verification commits::fails explicitly when the baseline does not exist locally | 334 | Verifies that verificationCommits rejects with 'Could not read descendants' when baseline hash does not exist locally. |

##### quality-audit/verification-suite.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | verification-suite fire-and-poll flow::forwards saved suite access only for generation, without exposing the credential | 1345 | Verifies that generation forwards saved suite config with allowExecution and no secret in responses, while execute forwards no config. |
| **passed** | verification-suite fire-and-poll flow::rejects unconfigured generation before dispatch but allows model-free re-execution | 545 | Verifies that unconfigured generation returns 422 without dispatch, while model-free execute returns 202 and dispatches once. |
| **passed** | verification-suite fire-and-poll flow::forwards an explicit commit only for execution and rejects invalid hashes before dispatch | 459 | Verifies that invalid or create targetCommit returns 400 without dispatch, while execute lowercases a valid 40-char commit and forwards it. |
| **passed** | verification-suite fire-and-poll flow::POST returns 202 building and GET reaches ready with the agent summary | 300 | Verifies that POST returns 202 building, duplicate POST does not redispatch, and GET becomes ready with one verification after completion. |
| **passed** | verification-suite fire-and-poll flow::failure of the agent call surfaces status=failed with the error message | 276 | Verifies that a rejected agent generation call surfaces GET status failed with a 'generation failed' message. |
| **passed** | verification-suite fire-and-poll flow::not built yet and unknown audit behave predictably | 258 | Verifies that GET for unknown audit returns 404 and for known audit without suite returns status not_built. |
| **passed** | verification-suite fire-and-poll flow::a summary on disk wins over the agent-server: status read works while the agent is busy | 255 | Verifies that an on-disk create summary returns ready without consulting agent-server, even if it would fail. |
| **passed** | verification-suite fire-and-poll flow::gates create and execute statuses against each other across actions | 267 | Verifies that create GET is not_built when only execute summary exists, execute GET is ready, and execute forwards greenControl. |
| **passed** | verification-suite fire-and-poll flow::falls back to the agent-server when the disk summary is absent | 252 | Verifies that without a disk summary, GET consults agent-server once and returns its summary as ready. |
| **passed** | verification-suite fire-and-poll flow::an unreachable agent-server does not turn status reads into terminal failures | 246 | Verifies that GET when agent-server is unreachable returns recovering with an agent-server message, not failed. |
| **passed** | verification-suite fire-and-poll flow::recovers the current artifact after a transport failure, rejecting stale results and duplicate dispatch | 251 | Verifies that after transport failure GET is recovering (not stale), duplicate POST does not redispatch, and matching-attempt summary becomes ready. |
| **passed** | verification-suite fire-and-poll flow::threads a group filter through execute and rejects it for create | 255 | Verifies that group is rejected for create/invalid, valid execute forwards group/testability with provider LLM and 30-min timeout, and GET is ready. |

##### quality-audit/audit-issues.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | extracts incidents after a large nested inventory without retaining it | 137 | Verifies that readAuditIssues returns root execution_issues after scanning a large nested inventory containing decoy fields. |
| **passed** | handles escaped top-level keys, primitive siblings and missing incidents | 54 | Verifies that escaped top-level execution_issues key is read despite primitive siblings, while nested-only or null issues return []. |
| **passed** | stops reading once incidents are available and rejects oversized incident payloads | 335 | Verifies that readAuditIssues returns [1] despite truncated tail after issues, and rejects payloads exceeding size limit. |
| **passed** | projects only incident metadata, never evidence or arbitrary producer fields | 2 | Verifies that projectAuditIssues strips evidence_inventory/private source, keeps only string incidents, and maps null to []. |

##### quality-audit/audit-run-configuration.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | snapshots the selected hierarchy and available techniques without mutable catalog references or secrets | 7 | Verifies that snapshot captures selected hierarchy, investigators and available techniques, detached from later mutations and free of secrets. |

##### quality-audit/quality-audit-evidence.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | reads published evidence while running with provenance and no private Blackboard details | 8 | Verifies that running evidence returns partial items with E-1/content/provenance and excludes secrets, foreign items, findings and assessments. |
| **passed** | checks project scope before querying agent-server | 2 | Verifies that evidence for wrong project rejects AuditNotFoundError without querying agent-server. |
| **passed** | can resolve the live run from recorded invocation receipts before a result is stored | 1 | Verifies that evidence resolves live run_id from invocation receipts when projection runId is null before result stored. |
| **passed** | uses the original persisted report after completion even if agent-server is unavailable | 3 | Verifies that after completion evidence uses persisted report (stored, non-partial) without calling unavailable agent-server. |
| **passed** | distinguishes an empty published inventory from an unavailable live run | 4 | Verifies that empty live evidence is available true, unlike unavailable run returning partial true/available false/data null. |
| **passed** | fails safely on upstream errors and mismatched snapshot identity | 2 | Verifies that mismatched snapshot run_id and upstream errors reject as AuditEvidenceUnavailableError without leaking private body. |
| **passed** | exposes a scoped no-store endpoint with partial data and explicit upstream failure | 1236 | Verifies that evidence endpoint returns 200 no-store partial data for owner, 404 for other project, and 503 on upstream failure. |

##### quality-audit/quality-audit-file.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | scopes historical reads to the audit and immutable configuration, and rejects client-supplied revisions | 1232 | Verifies that file reads use audited commit from immutable snapshot: wrong project 404/no call, client commitHash 400, history failure 422. |

##### quality-audit/quality-audit-finding-resolution.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | maps persisted report findings and starts the standalone execution | 6 | Verifies that startFindingResolution maps selected F-1 findings (violation/accepted) for main/commit/audit and returns execution 99. |
| **passed** | refuses a commit other than the audited revision | 3 | Verifies that startFindingResolution rejects a commit different from audited revision with InvalidGitRequestError. |
| **passed** | refuses unknown finding selections | 1 | Verifies that startFindingResolution rejects unknown finding selection 'missing' with InvalidGitRequestError. |
| **passed** | maps the persisted report without forwarding historical evidence bodies | 3 | Verifies that findingResolutionFindings maps two persisted findings with empty evidence and second marked insufficient_evidence. |

#### security (2 archivos · 6 tests)

##### security/security-scan.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | security-scan routes::forwards only the run id to agent-server and returns the deterministic summary | 975 | Verifies that POST security-scan forwards only POST {} to agent-server run endpoint and returns sha256 digest summary. |
| **passed** | security-scan routes::rejects an audit from another project and downloads the stored JSON | 160 | Verifies that POST from another project returns 404 and GET security-scan.json downloads stored JSON with digest. |

##### security/credential-encryption.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AES-GCM authenticates identity, ciphertext, preview and master key without disclosing secrets | 17 | Verifies that AES-GCM round-trips with fresh nonces/previews, hides secret, and rejects tampered, wrong-identity/key, or malformed ciphertext. |
| **passed** | DPAPI survives restart and refuses to replace a missing/corrupt local master | 2344 | Verifies that DPAPI master survives reload/decrypts, and corrupt or missing local master throws without overwriting corrupt file. |
| **passed** | legacy credential migration is atomic, idempotent, restores access and preserves revisions | 362 | Verifies that legacy migration encrypts once preserving revision/name/decryptability, is idempotent (second 0), and wrong key leaves row unmigrated. |
| **passed** | application migrates on startup, keeps API previews and unlocks replaced keys after restart | 6465 | Verifies that startup migrates legacy keys, previews show last 4 only, replacement verifies after restart, and rename/restart keep ciphertext. |

#### task (2 archivos · 4 tests)

##### task/task.controller.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | GET /api/tasks/active::returns saved commands and null for tasks without a recorded command | 733 | Verifies that GET /api/tasks/active returns 200 with saved command for one task and command null for task without recorded command. |

##### task/task.service.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | TaskService.listActive::returns whatever the repository reports | 3 | Verifies that listActive returns exactly the rows reported by the repository findActive store. |
| **passed** | TaskService.launch::creates a queued task and awaits its queueing | 2 | Verifies that launch creates a Queued task, enqueues it with its command, and returns task plus Succeeded result. |
| **passed** | TaskService.launch::removes tasks by id | 1 | Verifies that remove(id) deletes the task by calling store delete with that id. |

#### agent-execution (6 archivos · 22 tests)

##### agent-execution/agent-execution.monitor.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | context monitor keeps native status but excludes documentary evidence | 8 | Verifies that context monitor keeps schema_version/status/finalization_reason, drops knowledge documentary evidence, and leaves original unchanged. |
| **passed** | compact monitor preserves actual invocation parents without exposing retained reports | 3 | Verifies that compact monitor reconstructs invocation parents from blackboard, hides private evidence/DOCX/blackboard, and leaves original unchanged. |

##### agent-execution/agent-execution.repository.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | recordInvocation uses a serializable transaction and retries serialization failures | 12 | Verifies that recordInvocation retries P2034 twice under Serializable isolation (3 attempts) and stores receipt i-1. |
| **passed** | recordInvocation gives up after repeated serialization failures | 3 | Verifies that recordInvocation rejects with P2034 after 5 attempts when serialization failures repeat. |
| **passed** | recordInvocation does not retry non-serialization errors | 1 | Verifies that recordInvocation rejects immediately with P2002 after 1 attempt for non-serialization errors. |
| **passed** | partial invocation usage keeps increasing and stale receipts cannot erase uncertainty | 2 | Verifies that later partial receipts keep tokens 150/60 and unknown_usage_attempts=1, and stale receipts cannot erase them. |

##### agent-execution/agent-monitor-cache.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | monitor polls reuse the cached compact projection until something mutates the row | 590 | Verifies that repeated monitor polls reuse cached projection (one findById), and completion causes re-projection on next poll. |
| **passed** | an unknown execution is reported as not found | 36 | Verifies that findMonitorExecution for unknown id rejects with AgentExecutionNotFoundError. |

##### agent-execution/audit-cancellation.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | a persisted request/remote acknowledgement is not terminal; repeated requests forward only once | 596 | Verifies that cancelling acknowledgment stays Running, repeats forward once, and cancelled snapshot completes preserving tokens/evidence. |
| **passed** | a cancellation requested before dispatch prevents the pipeline POST | 36 | Verifies that cancellation requested before dispatch prevents pipeline POST and marks execution cancelled. |
| **passed** | a request without run_id is resumed by the running callback and survives service recovery | 19 | Verifies that cancellation without run_id sends nothing until markRunning supplies it, then recovery processing forwards once staying Running. |
| **passed** | an unavailable agent-server leaves the request pending, including failed execution callbacks | 12 | Verifies that unavailable agent-server leaves cancellation pending, and a failed completion callback cannot finish the Running row. |
| **passed** | an interrupted pipeline POST after a cancellation request preserves the pending run | 14 | Verifies that interrupted pipeline POST after cancellation preserves Running pending run with no error or finishedAt. |
| **passed** | normal completion wins a concurrent cancellation response; late callbacks cannot overwrite it | 16 | Verifies that normal completion wins over concurrent cancelled snapshot, and late cancellation callbacks cannot overwrite its result. |

##### agent-execution/audit-reconciliation.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | an active run remains Running across status polls and closes only when its report is recovered | 626 | Verifies that active audit stays Running on null poll with no event, then completes as partial when report is recovered on next poll. |
| **passed** | transient reconciliation errors preserve Running; recovery has a finite deadline | 15 | Verifies that transient reconciliation error past deadline rejects as unconfirmed while preserving Running, unfinished, and no events. |
| **passed** | audit delivery and reconciliation retain the child's structured incident independently of Completed status | 26 | Verifies that both dispatch delivery and reconciliation retain child error_detail with Completed/partial status. |
| **passed** | a missing retained run terminates recovery explicitly instead of waiting forever | 14 | Verifies that missing retained run rejects reconciliation explicitly with 'no longer retains the run' instead of waiting. |
| **passed** | dispatch preserves the run identity when recovery is unavailable, instead of recording a generic agent failure | 28 | Verifies that uncertain dispatch with unavailable recovery fails as audit_outcome_unconfirmed, preserving run_id and detail. |
| **passed** | a connection refused before dispatch fails promptly without polling a nonexistent audit | 15 | Verifies that ECONNREFUSED before dispatch fails promptly as backend_dispatch_failed without polling audit result. |
| **passed** | dispatch logs never include exception payloads or connection credentials | 210 | Verifies that dispatch failures with secrets in thrown errors store/log generic errors and never persist or log the secret strings. |

##### agent-execution/invocationReceipt.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | invocation HTTP validation and serialization retain partial-usage metadata | 1026 | Verifies that invocation receipt HTTP round-trip retains unknown_usage_attempts=1 and tokens, and rejects negative attempts with 400. |

