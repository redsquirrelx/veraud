# Informe de tests de integración — Veraud

Generado: 2026-12-10T02:02:04.490Z

Ejecución de todas las suites de integración desde `tests/integration/`, con el resultado de cada test.

## Resultado final

**358 tests · 356 passed (99.4 %) · 1 failed · 1 skipped.**

Los fallos se detallan por aplicación. Versión imprimible: [integration-tests-report.pdf](./integration-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

## Resumen por aplicación

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| backend | 104 | 104 | 0 | 0 | 191.3 | [backend.log](./backend.log) | [backend.json](./backend.json) |
| frontend | 158 | 158 | 0 | 0 | 32.7 | [frontend.log](./frontend.log) | [frontend.json](./frontend.json) |
| agent-server | 96 | 94 | 1 | 1 | 52.7 | [agent-server.log](./agent-server.log) | [agent-server.json](./agent-server.json) |

## Capturas reales de Windows Terminal

Captura final de cada corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Resumen de las corridas](./summary-all.png)

| app | captura final | metadatos |
| --- | --- | --- |
| backend | [backend-screenshot.png](./backend-screenshot.png) | [backend-metadata.json](./backend-metadata.json) |
| frontend | [frontend-screenshot.png](./frontend-screenshot.png) | [frontend-metadata.json](./frontend-metadata.json) |
| agent-server | [agent-server-screenshot.png](./agent-server-screenshot.png) | [agent-server-metadata.json](./agent-server-metadata.json) |

## backend

Comando: `node --import tsx --test --test-reporter=spec --test-reporter=junit --test-reporter-destination=stdout --test-reporter-destination=C:\Users\Duck\Desktop\Taller\veraud\tests\integration\backend.junit.xml C:\Users\Duck\Desktop\Taller\veraud\tests\integration\backend\agent-execution\agent-catalog.integ… (3312 caracteres)`

Captura de consola: [backend.log](./backend.log) · Resultado crudo: [backend.junit.xml](./backend.junit.xml)

Captura real de WT: ![backend](./backend-screenshot.png)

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

- [failed] project architecture live pipeline::runs three stages over real HTTP closing every row — tests/integration/backend/project/project-architecture-live.integration.test.ts
- [passed] project sync API::pulls an existing checkout and returns the updated project — tests/integration/backend/project/project-sync.integration.test.ts
- [passed] project sync API::rejects unknown projects with 404 — tests/integration/backend/project/project-sync.integration.test.ts
- [passed] project sync API::rejects non-numeric ids with 400 — tests/integration/backend/project/project-sync.integration.test.ts
- [failed] project sync API::422s when an analysis is running — tests/integration/backend/project/project-sync.integration.test.ts
- [passed] project sync API::fetches a detached checkout keeping HEAD in place — tests/integration/backend/project/project-sync.integration.test.ts
- [passed] absolute-limit migration preserves saved budgets, usage and historical snapshots — tests/integration/backend/agent-execution/agent-token-persistence.integration.test.ts
- [failed] token budgets, immutable snapshots and cumulative usage survive persistence — tests/integration/backend/agent-execution/agent-token-persistence.integration.test.ts

## frontend

Comando: `npx vitest run --dir ../tests/integration/frontend --reporter=default --reporter=json --outputFile.json=C:\Users\Duck\Desktop\Taller\veraud\tests\integration\frontend-results.json`

Captura de consola: [frontend.log](./frontend.log) · Resultado crudo: [frontend-results.json](./frontend-results.json)

Captura real de WT: ![frontend](./frontend-screenshot.png)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| audit-monitor | 6 | 6 | 0 | 0 |
| features | 100 | 100 | 0 | 0 |
| infrastructure | 22 | 22 | 0 | 0 |
| pages | 30 | 30 | 0 | 0 |

### Fallos: 0

Sin fallos.

## agent-server

Comando: `uv run --directory agent-server python -m pytest ..\tests\integration\agent-server --junitxml=C:\Users\Duck\Desktop\Taller\veraud\tests\integration\agent-server.junit.xml -q`

Captura de consola: [agent-server.log](./agent-server.log) · Resultado crudo: [agent-server.junit.xml](./agent-server.junit.xml)

Captura real de WT: ![agent-server](./agent-server-screenshot.png)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| http | 4 | 4 | 0 | 0 |
| pipeline | 52 | 52 | 0 | 0 |
| project_analysis | 2 | 1 | 0 | 1 |
| reporting | 36 | 36 | 0 | 0 |
| verification_suite | 2 | 1 | 1 | 0 |

### Fallos: 1

| test | categoría | duración (ms) | error |
| --- | --- | --- | --- |
| test_verification_suite_http::test_verification_suite_http_lifecycle | verification_suite | 290 |  +  where 500 = <Response [500 Internal Server Error]>.status_code |

## Inventario de tests

Fecha: 2026-12-10T02:00:39.015Z

Resultados: `{passed: 356, failed: 1, skipped: 1, total: 358}`

Un test por línea, agrupado por aplicación y archivo. Los no-passed incluyen el último mensaje de error.

### backend

#### tests/integration/backend/agent-execution/agent-execution.integration.test.ts

[passed] agent execution endpoints::registers an invocation and returns its id immediately (11059 ms)
[passed] agent execution endpoints::closes the run with the agent result (9929 ms)
[passed] agent execution endpoints::records a failure with its error message (9786 ms)
[passed] agent execution endpoints::refuses to mark a failure without an error (12389 ms)
[passed] agent execution endpoints::ignores a duplicate callback on a finished run (11360 ms)
[passed] agent execution endpoints::marks a run as running (10453 ms)
[passed] agent execution endpoints::404s for an unknown execution (12032 ms)
[passed] agent execution endpoints::rejects a malformed id (11665 ms)
[passed] agent execution endpoints::rejects an open request without an evaluation (11849 ms)
[passed] agent execution endpoints::returns before the agent finishes (15351 ms)
[passed] agent execution endpoints::invokes the agent with the checkout path and this execution's id (8877 ms)
[passed] agent execution endpoints::records the result the agent reports back (8195 ms)
[passed] agent execution endpoints::records the failure the agent reports back (6849 ms)
[passed] agent execution endpoints::fails the run when the agent-server cannot be reached (6499 ms)
[passed] agent execution endpoints::never reaches the agent when the project has no checkout (6063 ms)
[passed] agent execution endpoints::422s when the evaluation does not exist (5308 ms)
[passed] agent execution endpoints::422s when the agent type is not registered (3791 ms)
[passed] agent execution endpoints::opens a direct run without an evaluation and hands the input over (3789 ms)
[passed] agent execution endpoints::passes a direct input without root_path through untouched (4672 ms)
[passed] agent execution endpoints::422s a direct run that escapes the workspace (5202 ms)
[passed] agent execution endpoints::400s a direct run without an input (4418 ms)
[passed] agent execution endpoints::fails a direct run when the checkout is missing (4477 ms)
[passed] agent execution endpoints::422s a direct run with an unknown agent type (4515 ms)

#### tests/integration/backend/agent-execution/execution-error-details.integration.test.ts

[passed] structured errors survive callbacks, projections, stale updates and database reconnection::root completion preserves source attribution across HTTP, WebSocket and audit summaries (2565 ms)
[passed] structured errors survive callbacks, projections, stale updates and database reconnection::child incidents persist under the root and terminal callbacks cannot replace or erase them (207 ms)
[passed] structured errors survive callbacks, projections, stale updates and database reconnection::legacy failures retain only known data and malformed metadata is rejected (41 ms)
[passed] structured errors survive callbacks, projections, stale updates and database reconnection::secrets cannot cross callbacks, storage, events or historical read projections (525 ms)

#### tests/integration/backend/config/ai-providers.integration.test.ts

[passed] ai providers API::seeds OpenAI, Anthropic, Google and Groq (233 ms)
[passed] ai providers API::seeds both Gemini Flash Lite models under Google and remains idempotent (51 ms)
[passed] ai providers API::allows browser deletes through CORS (11 ms)
[passed] ai providers API::manages models scoped by provider (258 ms)
[passed] ai providers API::manages credentials without ever exposing the full key (192 ms)

#### tests/integration/backend/infrastructure/openapi.integration.test.ts

[passed] OpenAPI portal::serves Swagger UI, its assets, and the discovered backend specification (12435 ms)

#### tests/integration/backend/project/architecture-context.integration.test.ts

[passed] version-bound architecture context::discovers active context even when newer completed executions fill the recent window (13415 ms)
[passed] version-bound architecture context::resolves the path server-side, adopts an active execution and atomically retains native JSON by version (10976 ms)
[passed] version-bound architecture context::preflights model access before the graph and reuses its verified config exactly once (9826 ms)
[passed] version-bound architecture context::rejects an unconfigured agent during preflight without creating project execution records (12369 ms)
[passed] version-bound architecture context::invalidates preflight when the saved configuration changes before dispatch (12466 ms)
[passed] version-bound architecture context::rejects stale/missing artifacts without closing the execution, preserves retries and separates commits (13188 ms)
[passed] version-bound architecture context::keeps explicit direct input unassociated and rejects ambiguous or invalid project targets (14362 ms)

#### tests/integration/backend/project/project-architecture.integration.test.ts

[passed] project architecture endpoint::saves the version, creates an evaluation and starts the three-stage pipeline (14460 ms)
[passed] project architecture endpoint::lists versions with all three pipeline runs (11505 ms)
[passed] project architecture endpoint::merges the pipeline-level diagram into the finished architecture row (10443 ms)
[passed] project architecture endpoint::404s for an unknown project (13377 ms)
[passed] project architecture endpoint::400s for a malformed hash (12335 ms)
[passed] project architecture endpoint::422s when the project is syncing (13111 ms)
[passed] project architecture endpoint::422s when the project has no checkout (12008 ms)
[passed] project architecture endpoint::422s naming the stage without model and credential configured (7857 ms)
[passed] project architecture endpoint::422s when the same version already has an open run (8083 ms)
[passed] project architecture endpoint::fails all three rows when the pipeline cannot start (7300 ms)

#### tests/integration/backend/project/project-git.integration.test.ts

[passed] project git API::lists remote-only branches too (452 ms)
[passed] project git API::resolves a branch hash via a task (234 ms)
[passed] project git API::lists commits paginated (237 ms)
[passed] project git API::checks out a commit detached with force (214 ms)
[passed] project git API::re-attaches HEAD by checking out a branch (1139 ms)
[passed] project git API::lists the files tracked at HEAD (266 ms)
[passed] project git API::follows the checkout when listing files again (655 ms)
[passed] project git API::rejects invalid branches with 400 without creating side effects (34 ms)
[passed] project git API::reads a text file from the workspace checkout (24 ms)
[passed] project git API::rejects traversal paths with 400 (51 ms)
[passed] project git API::rejects missing files with 422 (10 ms)
[passed] project git API::rejects unknown projects with 404 (7 ms)

#### tests/integration/backend/project/project-listing.integration.test.ts

[passed] project listing API::lists projects with branch and commit when present (240 ms)

#### tests/integration/backend/project/projects.integration.test.ts

[passed] projects API with mocked github::registers a project and enqueues its task (392 ms)
[passed] projects API with mocked github::rejects malformed urls with 400 (56 ms)
[passed] projects API with mocked github::rejects duplicates with 409 (25 ms)
[passed] projects API with mocked github::rejects inaccessible repos with 422 (24 ms)
[passed] projects API with mocked github::registers a private SSH URL without GitHub API metadata and reclones with SSH (99 ms)
[passed] projects API with the real github api::clones and streams task events over ws (15355 ms)

#### tests/integration/backend/quality-audit/maintainability-context.integration.test.ts

[passed] automatic maintainability context::blocks missing/wrong-project/wrong-commit context before creating an audit, but allows security (16356 ms)
[passed] automatic maintainability context::forwards the latest usable JSON unchanged and pins its identity in the audit snapshot (12795 ms)
[passed] automatic maintainability context::rejects manual substitution, failed-only context and malformed availability queries (14913 ms)

#### tests/integration/backend/agent-execution/agent-catalog.integration.test.ts

[passed] HTTP discovery synchronizes only declared agents and optional children, preserving selections and history (15994 ms)

#### tests/integration/backend/agent-execution/agent-category-settings.integration.test.ts

[passed] category assignments cover declared model owners atomically and shared agents verify effective access (11064 ms)

#### tests/integration/backend/agent-execution/agent-configuration-execution.integration.test.ts

[passed] model access gates execution; immutable snapshots, credentials and verification revisions (12719 ms)

#### tests/integration/backend/agent-execution/agent-settings.integration.test.ts

[passed] agent settings list discovered types and preserve assignments without exposing keys (10905 ms)

#### tests/integration/backend/agent-execution/audit-cancellation.integration.test.ts

[passed] project cancellation validates ownership, persists one request and broadcasts without claiming termination (10802 ms)
[passed] persisted requests resume after restart and finish only after agent-server confirms cancellation (12313 ms)
[passed] persistent dispatch admission cannot win after cancellation and terminal runs remain unchanged (9647 ms)
[passed] a persisted request without run_id is delivered after a late running callback, including after restart (15905 ms)

#### tests/integration/backend/agent-execution/execution-events.integration.test.ts

[passed] durable events are append-only, idempotent, chronological, isolated and content-free (11507 ms)

#### tests/integration/backend/agent-execution/trace.integration.test.ts

[passed] writes a parseable NDJSON trace for the audit lifecycle with schema-valid envelopes (12094 ms)
[passed] VERAUD_TRACE_ENABLED=0 disables trace writes without breaking the audit (10674 ms)

#### tests/integration/backend/project/project-deletion.integration.test.ts

[passed] delete wipes the project database rows, event streams, tasks, artifacts and the checkout (14105 ms)
[passed] an open audit execution is asked to cancel first; nothing is deleted until it terminates (11267 ms)
[passed] a project with a queued/running git task cannot be deleted (9434 ms)

#### tests/integration/backend/project/project-graph.integration.test.ts

[passed] runs Graphify as a detached Task, persists callback state and isolates it from audit execution (13726 ms)

#### tests/integration/backend/quality-audit/maintainability-v2.integration.test.ts

[passed] replaces V1 without deleting history and automatically forwards the version's stored context (16326 ms)

#### tests/integration/backend/quality-audit/quality-audit-list.integration.test.ts

[passed] paginates lightweight audit summaries without materializing stored artifacts (17885 ms)

#### tests/integration/backend/quality-audit/quality-audit.integration.test.ts

[passed] runs exploratory functional adequacy through the unchanged audit endpoint without functional credentials (security: false) (16797 ms)
[passed] runs exploratory functional adequacy through the unchanged audit endpoint without functional credentials (security: true) (11403 ms)
[passed] runs a maintainability audit and persists one partial report and Word artifact independently of architecture (10882 ms)
[passed] runs a security audit and persists one partial report and Word artifact independently of architecture (9915 ms)
[passed] runs a maintainability+security audit and persists one partial report and Word artifact independently of architecture (8490 ms)
[passed] runs a security+maintainability audit and persists one partial report and Word artifact independently of architecture (7704 ms)
[passed] runs a functional_adequacy audit and persists one partial report and Word artifact independently of architecture (5187 ms)
[passed] runs a maintainability+functional_adequacy audit and persists one partial report and Word artifact independently of architecture (6132 ms)
[passed] runs a security+functional_adequacy audit and persists one partial report and Word artifact independently of architecture (7023 ms)
[passed] runs a maintainability+security+functional_adequacy audit and persists one partial report and Word artifact independently of architecture (6339 ms)
[passed] runs a maintainability audit after losing its HTTP connection and persists one partial report and Word artifact independently of architecture (6324 ms)

#### tests/integration/backend/quality-audit/verification-suite.integration.test.ts

[passed] runs the verification suite end-to-end over HTTP against a completed audit with artifacts (17687 ms)

#### tests/integration/backend/security/credential-boot.integration.test.ts

[passed] boots over a plaintext legacy database: encrypts in place, preserves IDs, and is idempotent across reboots (16349 ms)
[passed] fails closed and refuses to boot when the local master key is corrupted after credentials were encrypted (8556 ms)

#### tests/integration/backend/task/tasks.integration.test.ts

[passed] lists only Queued/Running tasks in id order with mapped project fields and no internals (11503 ms)

### frontend

#### tests/integration/frontend/audit-monitor/AuditMonitorIssues.test.tsx

[passed] shows the reason button only for project-scoped partial or failed audits (1742 ms)
[passed] opens a modal listing the recorded reasons per agent (418 ms)
[passed] reports an empty outcome when no actionable incidents exist (267 ms)
[passed] shows a retry action when the report cannot be loaded (536 ms)
[passed] does not load reports before opening and aborts the request when closed (277 ms)
[passed] leaves the loading state after 15 seconds even if the request never settles (467 ms)

#### tests/integration/frontend/features/AuditIncidentsTab.test.tsx

[passed] adds Incidents after Evidence, deduplicates inherited causes, sorts chronologically and opens individual details (1833 ms)
[passed] loads only on opening, caches tab revisits and reloads on Refresh (793 ms)
[passed] offers retry after a safe loading error and works for unfinished audits without a report (389 ms)
[passed] does not manufacture incidents from failed states or cancellation without a recorded error (108 ms)
[passed] shows recorded root and child errors even when cancellation is confirmed (229 ms)
[passed] rejects a mismatched execution and ignores responses for a previously selected audit (89 ms)
[passed] synchronizes top and bottom pagination with 5, 10 and 20 items without refetching (1398 ms)

#### tests/integration/frontend/features/AuditValidationHistory.test.tsx

[passed] AuditValidationHistory replaces history with the chosen revalidation details and returns to the previous branch state (2375 ms)
[passed] AuditValidationHistory localizes details and uses the selected node rather than a fixed revalidation (559 ms)
[passed] AuditValidationHistory opens the shared modal for the chosen revalidation and enables its mock form after selecting a target (1124 ms)
[passed] AuditValidationHistory opens a localized form from another branch and closes via the Modal close button (396 ms)
[passed] AuditValidationHistory provides a clearly marked mockup with multiple branches and nested revalidations (169 ms)
[passed] AuditValidationHistory starts with only the actual initial audit, without invented revalidations (56 ms)
[passed] AuditValidationHistory places icons and numbered markers outside the cards along connected branch rails (69 ms)
[passed] AuditValidationHistory preserves parent branches and supports revalidations of revalidations at multiple levels (77 ms)
[passed] AuditValidationHistory collapses only the chosen branch and preserves nested collapse state when it is reopened (1255 ms)
[passed] AuditValidationHistory can toggle the entire tree from Initial Audit using the keyboard (427 ms)
[passed] AuditValidationHistory marks every branch tip as Latest rather than only the globally newest revalidation (225 ms)
[passed] AuditValidationHistory shows each commit and primary/secondary mockup actions on every revalidation (249 ms)
[passed] AuditValidationHistory sorts siblings chronologically and numbers globally without mutating history (91 ms)
[passed] AuditValidationHistory uses the creation date when the initial audit has no start date (10 ms)
[passed] AuditValidationHistory does not render an invalid date (44 ms)
[passed] AuditValidationHistory localizes the section title while keeping the requested item names (112 ms)

#### tests/integration/frontend/features/ExecutionExplorerModal.test.tsx

[passed] ExecutionExplorerModal renders nothing when closed (141 ms)
[passed] ExecutionExplorerModal opens through the provider, closes with the cross and restores focus to the trigger (864 ms)
[passed] ExecutionExplorerModal closes on Escape (102 ms)
[passed] ExecutionExplorerModal preselects the audit requested by the provider (589 ms)
[passed] ExecutionExplorerModal lists audits and architecture context runs, never other evaluation types (666 ms)
[passed] ExecutionExplorerModal narrows the list to audits or standalone agents with the type filter (843 ms)
[passed] ExecutionExplorerModal renders the cancel action only for running quality audits (892 ms)
[passed] ExecutionExplorerModal shows standalone agents without a hierarchy and with their own detail (561 ms)
[passed] ExecutionExplorerModal expands the verification suite's generator receipts with their token usage (711 ms)
[passed] ExecutionExplorerModal shows joint audits as a single grouped row with both attributes (373 ms)
[passed] ExecutionExplorerModal filters audits by status, keeping the completed ones under their tab (683 ms)
[passed] ExecutionExplorerModal filters audits by free text and reports an empty result (1391 ms)
[passed] ExecutionExplorerModal selects an audit in the list and renders its agent hierarchy (820 ms)
[passed] ExecutionExplorerModal collapses and expands the audit tree branches (1384 ms)
[passed] ExecutionExplorerModal shows joint audits with one root per attribute (602 ms)
[passed] ExecutionExplorerModal reserves events, traces and results as disabled tabs (225 ms)
[passed] ExecutionExplorerModal switches between list and detail panes for the small-screen navigation (932 ms)
[passed] ExecutionExplorerModal localizes the chrome in Spanish (137 ms)

#### tests/integration/frontend/features/MaintainabilityConfiguration.test.tsx

[passed] maintainability configuration discovers investigators from catalog relationships and toggles them independently (2679 ms)
[passed] maintainability configuration deselects a subcharacteristic when its last investigator is disabled and restores defaults when reselected (908 ms)
[passed] maintainability configuration selects only registered, available subcharacteristics by default and hides unimplemented ones (419 ms)
[passed] maintainability configuration renders testability as available with its registered investigators once registered (325 ms)
[passed] maintainability configuration does not assume availability while loading or after a failure and allows retrying (257 ms)

#### tests/integration/frontend/features/qualityAuditApi.test.ts

[passed] requests only the selected page and forwards cancellation (12 ms)
[passed] retains the requirements-based API contract although its UI is hidden (2 ms)

#### tests/integration/frontend/features/QualityAuditResults.test.tsx

[passed] dedicated audit results executes the selected commit without changing baseline creation or prior result identity (1820 ms)
[passed] dedicated audit results does not mix a previous execution with a newly generated suite (533 ms)
[passed] dedicated audit results can rerun an existing ZIP after a completed execution without recreating it (587 ms)
[passed] dedicated audit results can rerun an existing ZIP after a failed execution without recreating it (522 ms)
[passed] dedicated audit results does not enable execution when a summary has no ZIP (237 ms)
[passed] dedicated audit results places suite creation and download in the audit header while keeping execution in verification (667 ms)
[passed] dedicated audit results opens the verification tab directly from the URL (305 ms)
[passed] dedicated audit results resumes an existing recovery on page entry without starting a new suite (308 ms)
[passed] dedicated audit results keeps polling through recovery and displays the result without a second generation request (471 ms)
[passed] dedicated audit results refreshes active audit metadata automatically and stops after completion (136 ms)
[passed] dedicated audit results shows the explicit empty result while retaining metadata and the zero-count summary (470 ms)
[passed] dedicated audit results does not present unfinished Waiting audit artifacts as final results (306 ms)
[passed] dedicated audit results does not present unfinished Running audit artifacts as final results (295 ms)
[passed] dedicated audit results reveals results after refreshing an audit that has finished, keeping the selected tab (412 ms)
[passed] dedicated audit results retries metadata errors from the findings tab without navigating away (536 ms)
[passed] dedicated audit results paginates cached findings by severity without downloading another report or section (1627 ms)
[passed] dedicated audit results defaults to General Overview and shows findings directly in their own tab, sharing the section cache (1864 ms)
[passed] dedicated audit results supports keyboard tab navigation and retries findings independently (999 ms)
[passed] dedicated audit results does not expose finding revalidation and falls back to the overview for its URL (215 ms)
[passed] dedicated audit results does not request findings when the audit has no report (171 ms)
[passed] dedicated audit results loads grouped findings only when quality results are expanded and keeps the original details available (685 ms)
[passed] dedicated audit results summarizes original findings by attribute and severity without fetching another section (337 ms)
[passed] dedicated audit results shows zero for absent counter categories and preserves other attributes and undetermined severity (118 ms)
[passed] dedicated audit results does not invent zero counts when a historical report has no finding statistics (117 ms)
[passed] dedicated audit results shows the stored revision, partial report and traceability, and downloads the same audit (474 ms)
[passed] dedicated audit results shows failed audits even when no report was produced (81 ms)
[passed] dedicated audit results uses the available historical execution date when the start date was not recorded (49 ms)
[passed] dedicated audit results does not present the creation date as execution when no execution timestamp exists (57 ms)
[passed] dedicated audit results does not fetch a report for an audit outside this project (57 ms)
[passed] dedicated audit results allows retrying a failed request (167 ms)
[passed] dedicated audit results shows metadata while sections load independently, caches them, and renders long lists in batches (643 ms)
[passed] dedicated audit results retries a failed section without reloading metadata or the complete report (211 ms)
[passed] dedicated audit results cancels an unfinished section when it is collapsed and ignores its late response (277 ms)

#### tests/integration/frontend/features/qualityAuditVerification.test.ts

[passed] requests a verification suite with the default create action (20 ms)
[passed] forwards green control, target commit and group for an execute (2 ms)
[passed] surfaces the server error body when requesting the suite fails (2 ms)
[passed] falls back to the client message when the error body carries no message (2 ms)
[passed] reads verification suite state with the action in the query string and supports the group filter (2 ms)
[passed] forwards pagination parameters for the verification commits listing (2 ms)
[passed] downloads the verification suite ZIP and triggers the browser download (9 ms)
[passed] throws an ApiError instead of saving an empty artifact when the suite download fails (1 ms)

#### tests/integration/frontend/features/ReuseAuditConfiguration.test.tsx

[passed] reuse configuration action loads the catalog only after an explicit history reuse action (687 ms)
[passed] reuse configuration action preserves the form on failure and translates the error (173 ms)
[passed] reuse configuration action aborts requests on unmount so a late response cannot alter a different form (101 ms)

#### tests/integration/frontend/features/VerificationWorkspace.test.tsx

[passed] keeps the descendant commit list visible and selecting one targets execution (1448 ms)
[passed] shows no execution metrics for a created-only suite and keeps execution distinct (248 ms)
[passed] counts real outcomes separately and exposes full diagnostics only in expanded detail (669 ms)
[passed] opens only supplied relative file references through the existing baseline source reader (414 ms)
[passed] keeps running disabled without an available artifact (98 ms)
[passed] exposes dynamic group scope tabs from the unified suite and forwards scope changes (115 ms)
[passed] renders a group badge per row in the results table (64 ms)
[passed] keeps technical identifiers collapsed and paginates large result lists (1039 ms)

#### tests/integration/frontend/infrastructure/auditCancellation.test.ts

[passed] posts to the project-scoped endpoint and deduplicates in-flight requests (12 ms)
[passed] allows retrying after a failed request and rejects another audit's response (4 ms)
[passed] never sends requests for DEMO or invalid project identifiers (2 ms)

#### tests/integration/frontend/infrastructure/httpClient.test.ts

[passed] listAiProviders returns the provider details (20 ms)
[passed] listAiProviders throws an ApiError when the backend fails (6 ms)
[passed] listAiProviders uses the fixed GET error without parsing a failed response body (2 ms)
[passed] createAiModel posts the name and returns the model (2 ms)
[passed] createAiModel reports duplicates with the backend message (2 ms)
[passed] createAiModel uses the endpoint fallback when an error response has no message (2 ms)
[passed] createAiModel preserves JSON parsing errors for malformed mutation responses (2 ms)
[passed] keeps the registration request timeout signal (2 ms)
[passed] deleteAiModel resolves on 204 without a body (3 ms)
[passed] deleteAiModel reports missing models (2 ms)
[passed] createAiCredential posts the name and key returning only the preview (4 ms)
[passed] deleteAiCredential resolves on 204 without a body (1 ms)
[passed] deleteAiCredential reports in-use credentials (1 ms)
[passed] requestProjectArchitecture posts the selected version and returns all three runs (3 ms)
[passed] requestProjectArchitecture reports a missing stage configuration with the backend message (2 ms)
[passed] getAgentExecution returns the execution by id (1 ms)
[passed] getAgentExecution throws an ApiError when the execution is unknown (1 ms)
[passed] listVersions returns the analyzed versions (1 ms)
[passed] listVersions throws an ApiError for unknown projects (1 ms)

#### tests/integration/frontend/pages/AgentSettingsCard.test.tsx

[passed] AgentSettingsCard allows applying unchanged root access to a mixed category through the bulk endpoint (1075 ms)
[passed] AgentSettingsCard verifies shared access through its effective owner and omits controls for deterministic agents (173 ms)
[passed] AgentSettingsCard filters credentials, clears them on provider changes, retains them for same-provider models and saves (1995 ms)
[passed] AgentSettingsCard keeps selections on failure and disables controls while saving (1018 ms)
[passed] AgentSettingsCard Spanish translates status, selectors and actions to Spanish (113 ms)

#### tests/integration/frontend/pages/AgentSettingsDrawer.test.tsx

[passed] shows inherited output and persists an override or restores inheritance (initial null) (1573 ms)
[passed] shows inherited output and persists an override or restores inheritance (initial 8000) (399 ms)
[passed] shows the agent runtime output default when no category override is saved (146 ms)

#### tests/integration/frontend/pages/AgentsSettings.test.tsx

[passed] AgentsSettings configures shared verification-suite generation from the audit tab without fake budget controls (1807 ms)
[passed] AgentsSettings renders discovered types including unconfigured agents and shows saved configuration (727 ms)
[passed] AgentsSettings shows catalog failures and reloads on retry (105 ms)
[passed] AgentsSettings edits and saves drawer selections and generation parameters, retaining values on failure (2158 ms)
[passed] AgentsSettings cancels requests when leaving the agents section (22 ms)
[passed] AgentsSettings Spanish translates headings, statuses and the drawer to Spanish (384 ms)
[passed] AgentsSettings Spanish translates catalog failures to Spanish keeping backend details (40 ms)

#### tests/integration/frontend/pages/AppNavigation.test.tsx

[passed] settings navigation opens settings without navigating and closes only with the X (1247 ms)
[passed] executions navigation opens the global Execution Explorer without navigating (292 ms)
[passed] executions navigation shows the active-execution counter only when executions are live (116 ms)

#### tests/integration/frontend/pages/HomePage.test.tsx

[passed] HomePage sends the current clone preference (false) when registering (2118 ms)
[passed] HomePage sends the current clone preference (true) when registering (1102 ms)
[passed] HomePage persists the shallow clone preference and restores it when reopening the page (450 ms)
[passed] HomePage migrates the previous full-clone preference (false) (101 ms)
[passed] HomePage migrates the previous full-clone preference (true) (93 ms)
[passed] HomePage shows the registration use case (230 ms)
[passed] HomePage shows Wait on the button while submitting (1025 ms)
[passed] HomePage toasts success in the dock after registering (1045 ms)
[passed] HomePage toasts the backend error in the dock (1114 ms)
[passed] HomePage does not show the settings demo button (282 ms)

#### tests/integration/frontend/pages/layout.test.tsx

[passed] route layouts switches headers while retaining shared services, notifications and Dock (636 ms)
[passed] route layouts opens project detail directly with shared status and one common container (15 ms)

### agent-server

#### tests/integration/agent-server/http/test_audit_artifacts_http.py

[passed] test_audit_artifacts_http::test_published_artifacts_roundtrip_over_http_and_enforce_integrity (580 ms)

#### tests/integration/agent-server/http/test_http_trace_middleware.py

[passed] test_http_trace_middleware::test_middleware_traces_a_successful_request (136 ms)
[passed] test_http_trace_middleware::test_middleware_marks_4xx_as_error_with_status_code (28 ms)
[passed] test_http_trace_middleware::test_requests_without_trace_headers_leave_no_trace_files (21 ms)

#### tests/integration/agent-server/pipeline/test_functional_quality_audit.py

[passed] test_functional_quality_audit::test_impossible_output_is_rejected_before_accepting_an_audit[category] (10 ms)
[passed] test_functional_quality_audit::test_impossible_output_is_rejected_before_accepting_an_audit[individual] (8 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes0] (1350 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes1] (925 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes2] (972 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes3] (1014 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes0] (894 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes1] (974 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes2] (970 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes3] (1057 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes0] (894 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes1] (935 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes2] (1013 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes3] (1007 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes0] (886 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes1] (938 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes2] (1010 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes3] (1030 ms)
[passed] test_functional_quality_audit::test_functional_requirements_are_validated_before_audit_execution[requirements0] (3 ms)
[passed] test_functional_quality_audit::test_functional_requirements_are_validated_before_audit_execution[requirements1] (2 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[False-None] (1537 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[False-requirements1] (1509 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[True-None] (1933 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[True-requirements1] (1910 ms)
[passed] test_functional_quality_audit::test_exploration_with_unverified_classifications_does_not_degrade_status (1755 ms)
[passed] test_functional_quality_audit::test_exploration_without_source_retains_uncertainty_in_audit_status (902 ms)

#### tests/integration/agent-server/pipeline/test_maintainability_v2_integration.py

[passed] test_maintainability_v2_integration::test_quality_pipeline_executes_only_v2_and_returns_portable_unreviewed_findings (1990 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection0] (4 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection1] (4 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection2] (5 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection3] (5 ms)
[passed] test_maintainability_v2_integration::test_v2_child_without_output_remains_visible_in_web_diagnostics (4 ms)

#### tests/integration/agent-server/pipeline/test_quality_audit_pipeline.py

[passed] test_quality_audit_pipeline::test_pipeline_preserves_partial_audit_and_returns_the_existing_report_and_docx[False] (811 ms)
[passed] test_quality_audit_pipeline::test_pipeline_preserves_partial_audit_and_returns_the_existing_report_and_docx[True] (986 ms)
[passed] test_quality_audit_pipeline::test_security_pipeline_resolves_its_own_stage_and_returns_portable_artifacts (784 ms)
[passed] test_quality_audit_pipeline::test_joint_pipeline_applies_common_and_security_overrides_to_the_real_toolsets (819 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[None] (1013 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[maintainability] (1103 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[security] (865 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[security_timeout] (1053 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[shared_token_limit] (1293 ms)
[passed] test_quality_audit_pipeline::test_pipeline_reports_the_run_id_before_the_audit_finishes (761 ms)
[passed] test_quality_audit_pipeline::test_failed_pipeline_cancels_its_audit_and_leaves_the_service_open (1193 ms)
[passed] test_quality_audit_pipeline::test_direct_audit_rejects_incomplete_agent_models_before_scheduling (17 ms)
[passed] test_quality_audit_pipeline::test_direct_audit_resolves_distinct_models_and_closes_all_clients (101 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes0] (3 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes1] (3 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes2] (3 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes3] (3 ms)
[passed] test_quality_audit_pipeline::test_changed_revision_is_rejected_before_spending_model_calls (88 ms)
[passed] test_quality_audit_pipeline::test_git_verification_failure_is_controlled_before_audit_start[failure0-timed out] (5 ms)
[passed] test_quality_audit_pipeline::test_git_verification_failure_is_controlled_before_audit_start[failure1-could not start] (7 ms)

#### tests/integration/agent-server/project_analysis/test_graphify_integration.py

[passed] test_graphify_integration::test_extract_python_and_typescript_modules_symbols_and_relationships (1515 ms)
[skipped] test_graphify_integration::test_extract_real_veraud_repository (1 ms)
- error: sin motivo registrado

#### tests/integration/agent-server/reporting/test_audits.py

[passed] test_audits::test_http_cancellation_retains_evidence_and_does_not_cancel_sibling (185 ms)
[passed] test_audits::test_cancellation_before_first_task_turn_prevents_repository_and_model_work (438 ms)
[passed] test_audits::test_late_work_stays_cancelling_and_cannot_start_new_stages (130 ms)
[passed] test_audits::test_http_starts_without_waiting_and_manager_uses_the_server_blackboard (108 ms)
[passed] test_audits::test_absolute_audit_deadline_expires_even_while_all_work_is_waiting_for_quota (494 ms)
[passed] test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[partial-partial] (180 ms)
[passed] test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[failed-failed] (108 ms)
[passed] test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[error-failed] (84 ms)
[passed] test_audits::test_legacy_scope_is_rejected_before_provider_calls (15 ms)
[passed] test_audits::test_shutdown_cancels_running_audits_before_releasing_blackboard (93 ms)
[passed] test_audits::test_timeout_is_recorded_and_releases_clients (1017 ms)
[passed] test_audits::test_audit_stays_running_during_quota_wait_and_resumes_after_timeout_duration (1384 ms)
[passed] test_audits::test_rejects_invalid_paths_and_configuration_before_scheduling (79 ms)
[passed] test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides0] (113 ms)
[passed] test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides1] (98 ms)
[passed] test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides2] (103 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[False-None] (103 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[False-3000000] (144 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[True-None] (102 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[True-3000000] (98 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults0] (16 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults1] (20 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults2] (25 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults3] (16 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults4] (15 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults5] (15 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults6] (15 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults7] (15 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults8] (15 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults9] (17 ms)
[passed] test_audits::test_invalid_global_token_cap_is_rejected_before_scheduling (14 ms)
[passed] test_audits::test_partial_defaults_preserve_agent_specific_values (4 ms)
[passed] test_audits::test_shutdown_cancels_audit_that_has_not_started_yet (6 ms)
[passed] test_audits::test_status_includes_live_records_and_preserves_them_after_completion_or_failure[False] (213 ms)
[passed] test_audits::test_status_includes_live_records_and_preserves_them_after_completion_or_failure[True] (199 ms)
[passed] test_audits::test_shutdown_waits_for_cleanup_of_a_completed_audit (83 ms)

#### tests/integration/agent-server/verification_suite/test_verification_suite_http.py

[failed] test_verification_suite_http::test_verification_suite_http_lifecycle (290 ms)
- error:  +  where 500 = <Response [500 Internal Server Error]>.status_code
[passed] test_verification_suite_http::test_verification_suite_requires_llm_config_or_explicit_none (222 ms)

## Notas

- `history/` guarda los resúmenes de las últimas corridas y sus logs comprimidos.
