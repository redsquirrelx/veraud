# Informe de tests de integración — Veraud

Generado: 2026-12-13T13:33:45.187Z

Ejecución de la suite de integración `frontend` desde `tests/integration/frontend/`, con el resultado de cada test.

## Índice

- [Cómo se ejecutaron los tests](#como-se-ejecutaron-los-tests)
- [Resultado de la corrida](#resultado-de-la-corrida)
  - [Captura de la corrida](#captura-de-la-corrida)
- [Detalle de la suite: frontend](#detalle-de-la-suite-frontend)
  - [Por categoría](#por-categoria)
  - [Fallos: 0](#fallos-0)
- [Inventario de tests](#inventario-de-tests)
  - [Fuentes de los tests](#fuentes-de-los-tests)
  - [Inventario: frontend](#inventario-frontend)
    - [audit-monitor (1 archivos · 6 tests)](#audit-monitor-1-archivos-6-tests)
      - [audit-monitor/AuditMonitorIssues.test.tsx](#audit-monitor-auditmonitorissues-test-tsx)
    - [features (9 archivos · 100 tests)](#features-9-archivos-100-tests)
      - [features/AuditIncidentsTab.test.tsx](#features-auditincidentstab-test-tsx)
      - [features/AuditValidationHistory.test.tsx](#features-auditvalidationhistory-test-tsx)
      - [features/ExecutionExplorerModal.test.tsx](#features-executionexplorermodal-test-tsx)
      - [features/MaintainabilityConfiguration.test.tsx](#features-maintainabilityconfiguration-test-tsx)
      - [features/qualityAuditApi.test.ts](#features-qualityauditapi-test-ts)
      - [features/QualityAuditResults.test.tsx](#features-qualityauditresults-test-tsx)
      - [features/qualityAuditVerification.test.ts](#features-qualityauditverification-test-ts)
      - [features/ReuseAuditConfiguration.test.tsx](#features-reuseauditconfiguration-test-tsx)
      - [features/VerificationWorkspace.test.tsx](#features-verificationworkspace-test-tsx)
    - [infrastructure (2 archivos · 22 tests)](#infrastructure-2-archivos-22-tests)
      - [infrastructure/auditCancellation.test.ts](#infrastructure-auditcancellation-test-ts)
      - [infrastructure/httpClient.test.ts](#infrastructure-httpclient-test-ts)
    - [pages (6 archivos · 30 tests)](#pages-6-archivos-30-tests)
      - [pages/AgentSettingsCard.test.tsx](#pages-agentsettingscard-test-tsx)
      - [pages/AgentSettingsDrawer.test.tsx](#pages-agentsettingsdrawer-test-tsx)
      - [pages/AgentsSettings.test.tsx](#pages-agentssettings-test-tsx)
      - [pages/AppNavigation.test.tsx](#pages-appnavigation-test-tsx)
      - [pages/HomePage.test.tsx](#pages-homepage-test-tsx)
      - [pages/layout.test.tsx](#pages-layout-test-tsx)

## Cómo se ejecutaron los tests

La suite se ejecuta con `tests/integration/frontend/run.cmd`, que puede lanzarse desde cualquier carpeta:

`frontend/run.cmd → runner/bootstrap.ps1 → run-and-report.mjs → run-integration-tests.mjs → frontend.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.

1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.
2) **Ejecución.** `run-integration-tests.mjs` corre el comando `npx vitest run --dir ../tests/integration/frontend --reporter=default --reporter=json --outputFile.json=tests/integration/frontend/frontend-results.json` desde el directorio de la app, con la salida visible en terminal. El resultado queda en tres archivos: `frontend.log` (salida), `frontend-results.json` (crudo) y `frontend.json` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). Antes de sobrescribir, la corrida anterior se archiva en `history/`.
3) **Informe.** `build-report.mjs` lee `frontend.json` y genera este documento en Markdown y PDF (Chromium).
4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow` sin enfocarla ni minimizarla. Guarda `frontend-screenshot.png` y su `frontend-metadata.json` (con el código de salida de la captura), y cierra la ventana.
5) **Verificación y cierre.** Se comprueban enlaces, conteos contra el crudo y limpieza de artefactos. El código de salida del `run.cmd` refleja la orquestación; en esta corrida la suite terminó con código 0.

## Resultado de la corrida

**158 tests · 158 passed (100.0 %) · 0 failed · 0 skipped.**

Los fallos se detallan por aplicación. Versión imprimible: [integration-tests-report.pdf](./integration-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| frontend | 158 | 158 | 0 | 0 | 30.1 | [frontend.log](./frontend.log) | [frontend.json](./frontend.json) |

### Captura de la corrida

Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Captura de la corrida en Windows Terminal](./frontend-screenshot.png)

| app | captura final | metadatos |
| --- | --- | --- |
| frontend | [frontend-screenshot.png](./frontend-screenshot.png) | [frontend-metadata.json](./frontend-metadata.json) |

## Detalle de la suite: frontend

Comando: `npx vitest run --dir ../tests/integration/frontend --reporter=default --reporter=json --outputFile.json=tests/integration/frontend/frontend-results.json`

Captura de consola: [frontend.log](./frontend.log) · Resultado crudo: [frontend-results.json](./frontend-results.json)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| audit-monitor | 6 | 6 | 0 | 0 |
| features | 100 | 100 | 0 | 0 |
| infrastructure | 22 | 22 | 0 | 0 |
| pages | 30 | 30 | 0 | 0 |

### Fallos: 0

Sin fallos.

## Inventario de tests

Fecha: 2026-12-13T13:33:45.126Z

Resultados: `{passed: 158, failed: 0, skipped: 0, total: 158}`

Descripciones catalogadas: 158/158

Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.

### Fuentes de los tests

- Resultados por test: [frontend.json](./frontend.json) — 158 tests, generado el 2026-12-13T13:33:45.126Z.
- Captura de terminal: [frontend.log](./frontend.log)
- Resultado crudo del runner: [frontend-results.json](./frontend-results.json) — 158 casos.
- Captura real de Windows Terminal: [frontend-screenshot.png](./frontend-screenshot.png) · [frontend-metadata.json](./frontend-metadata.json)

### Inventario: frontend

#### audit-monitor (1 archivos · 6 tests)

##### audit-monitor/AuditMonitorIssues.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | shows the reason button only for project-scoped partial or failed audits | 1503 | Verifies that 'View reason' appears only for project-scoped partial/failed audits, not for completed or project-less audits. |
| **passed** | opens a modal listing the recorded reasons per agent | 400 | Verifies that opening the modal fetches execution-issues and lists per-agent reasons/diagnostics, excluding silent branches without reasons. |
| **passed** | reports an empty outcome when no actionable incidents exist | 226 | Verifies that a report with only a non-actionable partial assessment shows the empty 'no incidents recorded' outcome in the modal. |
| **passed** | shows a retry action when the report cannot be loaded | 371 | Verifies that a failed report load shows an error with Retry, and retrying reloads and displays the per-agent reasons. |
| **passed** | does not load reports before opening and aborts the request when closed | 275 | Verifies that no report request is made before opening and closing the modal aborts the pending request signal. |
| **passed** | leaves the loading state after 15 seconds even if the request never settles | 408 | Verifies that a never-settling report request leaves loading after 15 seconds, aborting it and showing a load error. |

#### features (9 archivos · 100 tests)

##### features/AuditIncidentsTab.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | adds Incidents after Evidence, deduplicates inherited causes, sorts chronologically and opens individual details | 1564 | Verifies that Incidents follows Evidence, deduplicates inherited causes, sorts chronologically, and opens individual sanitized error details. |
| **passed** | loads only on opening, caches tab revisits and reloads on Refresh | 621 | Verifies that incidents load only when the tab opens, are cached on revisits, and reload once when Refresh is clicked. |
| **passed** | offers retry after a safe loading error and works for unfinished audits without a report | 221 | Verifies that a safe load error on a running audit hides private transport text and Retry shows its recorded incident. |
| **passed** | does not manufacture incidents from failed states or cancellation without a recorded error | 120 | Verifies that failed or cancelled invocations without recorded errors produce no manufactured incident articles. |
| **passed** | shows recorded root and child errors even when cancellation is confirmed | 225 | Verifies that recorded root and child errors appear despite confirmed cancellation, with sanitized public detail and no raw root text. |
| **passed** | rejects a mismatched execution and ignores responses for a previously selected audit | 74 | Verifies that a late response for a previously selected audit is ignored and a mismatched evaluationId execution is rejected with an alert. |
| **passed** | synchronizes top and bottom pagination with 5, 10 and 20 items without refetching | 1194 | Verifies that top and bottom pagination controls stay synchronized at 5, 10, and 20 items per page without refetching incidents. |

##### features/AuditValidationHistory.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AuditValidationHistory replaces history with the chosen revalidation details and returns to the previous branch state | 1979 | Verifies that View details replaces history with the chosen revalidation's commit, counts and findings, and Back restores the prior branch collapse state. |
| **passed** | AuditValidationHistory localizes details and uses the selected node rather than a fixed revalidation | 539 | Verifies that the Spanish detail view uses the selected #7 node's data with localized statuses/findings badges, not a fixed revalidation. |
| **passed** | AuditValidationHistory opens the shared modal for the chosen revalidation and enables its mock form after selecting a target | 1089 | Verifies that New revalidation opens the shared modal for the chosen node, enables Start only after selecting a target commit, and shows the mockup notice. |
| **passed** | AuditValidationHistory opens a localized form from another branch and closes via the Modal close button | 373 | Verifies that a Spanish New revalidation form from another branch (#5) shows its last-evaluated commit and closes via the Modal close button. |
| **passed** | AuditValidationHistory provides a clearly marked mockup with multiple branches and nested revalidations | 163 | Verifies that the preview is clearly marked Sample data and shows 8 items across multiple branches with nested revalidations (#6 containing #7). |
| **passed** | AuditValidationHistory starts with only the actual initial audit, without invented revalidations | 40 | Verifies that with only real audit data the history shows just the Initial Audit dated by its start time and no invented revalidations. |
| **passed** | AuditValidationHistory places icons and numbered markers outside the cards along connected branch rails | 60 | Verifies that icons/numbered toggle markers sit outside the cards on connected rows, with correct has-children/latest data attributes. |
| **passed** | AuditValidationHistory preserves parent branches and supports revalidations of revalidations at multiple levels | 81 | Verifies that the tree preserves parent branches across levels, e.g. #3 under #1 and #4 under #3, with leaf nodes having no child list. |
| **passed** | AuditValidationHistory collapses only the chosen branch and preserves nested collapse state when it is reopened | 1246 | Verifies that collapsing a branch hides only its descendants and preserves nested collapse state when the branch is reopened. |
| **passed** | AuditValidationHistory can toggle the entire tree from Initial Audit using the keyboard | 421 | Verifies that the Initial Audit toggle collapses and expands the whole tree via Enter/Space keyboard activation. |
| **passed** | AuditValidationHistory marks every branch tip as Latest rather than only the globally newest revalidation | 192 | Verifies that every branch tip (#4, #5, #7) is marked Latest with a success badge, while internal nodes are not. |
| **passed** | AuditValidationHistory shows each commit and primary/secondary mockup actions on every revalidation | 177 | Verifies that every revalidation shows its truncated commit with full hash in title plus primary New and secondary View details actions. |
| **passed** | AuditValidationHistory sorts siblings chronologically and numbers globally without mutating history | 64 | Verifies that siblings are sorted chronologically and numbered globally (#1,#3,#4,#2) without mutating the input history order. |
| **passed** | AuditValidationHistory uses the creation date when the initial audit has no start date | 11 | Verifies that the Initial Audit uses its creation date as the displayed time when no start date is recorded. |
| **passed** | AuditValidationHistory does not render an invalid date | 27 | Verifies that an invalid audit creation date renders no time element while still showing the Initial Audit. |
| **passed** | AuditValidationHistory localizes the section title while keeping the requested item names | 88 | Verifies that in Spanish the section title is localized while item names remain 'Initial Audit' and 'Revalidation #1'. |

##### features/ExecutionExplorerModal.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ExecutionExplorerModal renders nothing when closed | 118 | Verifies that the Execution Explorer renders no dialog when closed. |
| **passed** | ExecutionExplorerModal opens through the provider, closes with the cross and restores focus to the trigger | 718 | Verifies that opening via the provider shows a modal Execution Explorer dialog, and closing with the cross restores focus to the trigger. |
| **passed** | ExecutionExplorerModal closes on Escape | 97 | Verifies that pressing Escape while the explorer is open calls its onClose handler once. |
| **passed** | ExecutionExplorerModal preselects the audit requested by the provider | 580 | Verifies that the provider-requested execution id 104 is preselected, showing its Maintainability detail heading on open. |
| **passed** | ExecutionExplorerModal lists audits and architecture context runs, never other evaluation types | 661 | Verifies that the list shows audits, Architecture Context and Verification Suite runs, but never analysis pipeline or finding-resolution executions. |
| **passed** | ExecutionExplorerModal narrows the list to audits or standalone agents with the type filter | 703 | Verifies that the type filter tabs narrow the list exclusively to audits or to standalone agents (Architecture Context / Verification Suite). |
| **passed** | ExecutionExplorerModal renders the cancel action only for running quality audits | 907 | Verifies that Cancel audit appears for the running quality audit #101 but never for standalone agents such as Architecture Context. |
| **passed** | ExecutionExplorerModal shows standalone agents without a hierarchy and with their own detail | 547 | Verifies that a standalone Architecture Context run shows its own detail heading and Execution panel with no hierarchy toggle buttons. |
| **passed** | ExecutionExplorerModal expands the verification suite's generator receipts with their token usage | 648 | Verifies that selecting Verification Suite #501 shows its generator receipt entries for finding test generation and testability probe. |
| **passed** | ExecutionExplorerModal shows joint audits as a single grouped row with both attributes | 377 | Verifies that a joint audit appears as one grouped Maintainability + Security row (#102) instead of separate per-attribute rows. |
| **passed** | ExecutionExplorerModal filters audits by status, keeping the completed ones under their tab | 543 | Verifies that status tabs filter the list so Completed shows completed audits only and Failed shows failed audits only. |
| **passed** | ExecutionExplorerModal filters audits by free text and reports an empty result | 1021 | Verifies that free-text search narrows to matching audits (security) and shows 'No executions match the current filters' when nothing matches. |
| **passed** | ExecutionExplorerModal selects an audit in the list and renders its agent hierarchy | 680 | Verifies that selecting audit #101 in the list renders its detail heading and agent hierarchy including the Modularity investigator. |
| **passed** | ExecutionExplorerModal collapses and expands the audit tree branches | 1193 | Verifies that toggling the Maintainability manager branch collapses its investigators/coordinator and expanding restores them. |
| **passed** | ExecutionExplorerModal shows joint audits with one root per attribute | 596 | Verifies that a joint audit detail shows one root per attribute: a Security root and a Maintainability manager root. |
| **passed** | ExecutionExplorerModal reserves events, traces and results as disabled tabs | 201 | Verifies that Events, Traces, and Results tabs are present in the explorer but disabled. |
| **passed** | ExecutionExplorerModal switches between list and detail panes for the small-screen navigation | 655 | Verifies that small-screen navigation switches data-mobile-view from list to detail on selection and back via Back to list. |
| **passed** | ExecutionExplorerModal localizes the chrome in Spanish | 125 | Verifies that in Spanish the explorer dialog and search box are labeled 'Explorador de ejecuciones' and 'Buscar ejecuciones'. |

##### features/MaintainabilityConfiguration.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | maintainability configuration discovers investigators from catalog relationships and toggles them independently | 2298 | Verifies that investigators are discovered from catalog child/parent relationships and toggle independently, with unavailable ones disabled or hidden. |
| **passed** | maintainability configuration deselects a subcharacteristic when its last investigator is disabled and restores defaults when reselected | 837 | Verifies that disabling the last investigator deselects its subcharacteristic, and reselecting restores default investigators. |
| **passed** | maintainability configuration selects only registered, available subcharacteristics by default and hides unimplemented ones | 420 | Verifies that by default only registered available subcharacteristics are checked, unimplemented ones stay disabled/unchecked, and unregistered ones are hidden. |
| **passed** | maintainability configuration renders testability as available with its registered investigators once registered | 340 | Verifies that once testability is registered as available it is checked by default and expands to show its checked registered investigators. |
| **passed** | maintainability configuration does not assume availability while loading or after a failure and allows retrying | 272 | Verifies that checkboxes stay disabled while loading and after an availability failure an alert's Retry loads testability as checked. |

##### features/qualityAuditApi.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | requests only the selected page and forwards cancellation | 7 | Verifies that listQualityAuditPage requests only the selected limit/offset page for the project and forwards the caller's AbortSignal to fetch. |
| **passed** | retains the requirements-based API contract although its UI is hidden | 1 | Verifies that startQualityAudit still sends branch, commit, attributes plus functional_requirements/config in the request body despite the hidden UI. |

##### features/QualityAuditResults.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | dedicated audit results executes the selected commit without changing baseline creation or prior result identity | 1747 | Verifies that Run verification suite executes the newly selected descendant commit once, without issuing a baseline-creation request. |
| **passed** | dedicated audit results does not mix a previous execution with a newly generated suite | 543 | Verifies that creating a new suite clears the previous execution's old-check results and shows no execution results yet, without mixing them. |
| **passed** | dedicated audit results can rerun an existing ZIP after a completed execution without recreating it | 499 | Verifies that after a completed execution the existing ZIP can be rerun with execute calls only (no create) and download stays enabled. |
| **passed** | dedicated audit results can rerun an existing ZIP after a failed execution without recreating it | 555 | Verifies that after a failed execution the existing ZIP can be rerun with execute calls only (no create) once enabled again. |
| **passed** | dedicated audit results does not enable execution when a summary has no ZIP | 224 | Verifies that a ready summary with zip_path null leaves Run verification suite and every Download suite button disabled. |
| **passed** | dedicated audit results places suite creation and download in the audit header while keeping execution in verification | 683 | Verifies that Create/Download suite live in the audit header (create prepares, not executes) while Run stays only in the Verification tab. |
| **passed** | dedicated audit results opens the verification tab directly from the URL | 266 | Verifies that opening with ?tab=verification selects the Verification tab directly (aria-selected) and shows Create verification suite. |
| **passed** | dedicated audit results resumes an existing recovery on page entry without starting a new suite | 282 | Verifies that on page entry an existing recovering suite is resumed by polling to ready/downloadable, with no new suite-creation request. |
| **passed** | dedicated audit results keeps polling through recovery and displays the result without a second generation request | 466 | Verifies that polling survives a transient fetch failure during recovery, displays the generated result, and issues only one generation request. |
| **passed** | dedicated audit results refreshes active audit metadata automatically and stops after completion | 77 | Verifies that active audit metadata auto-refreshes after 3s to completion/Final status and then stops polling. |
| **passed** | dedicated audit results shows the explicit empty result while retaining metadata and the zero-count summary | 394 | Verifies that a completed audit with zero findings shows the explicit empty result while retaining metadata and nine zero counts. |
| **passed** | dedicated audit results does not present unfinished Waiting audit artifacts as final results | 222 | Verifies that a Waiting audit shows only 'has not finished yet' (no final status, report, download, or findings request), in English and Spanish. |
| **passed** | dedicated audit results does not present unfinished Running audit artifacts as final results | 198 | Verifies that a Running audit, even with reportAvailable true, shows only 'has not finished yet' and requests no report sections. |
| **passed** | dedicated audit results reveals results after refreshing an audit that has finished, keeping the selected tab | 288 | Verifies that Refresh after a running audit finishes reveals its empty findings in the still-selected Findings tab. |
| **passed** | dedicated audit results retries metadata errors from the findings tab without navigating away | 454 | Verifies that retrying metadata errors from the Findings tab stays on that tab, sanitizes the server error, and finally loads findings. |
| **passed** | dedicated audit results paginates cached findings by severity without downloading another report or section | 1340 | Verifies that cached findings paginate (10/page, then 20) and sort by severity locally with no extra audit, section, or full-report calls. |
| **passed** | dedicated audit results defaults to General Overview and shows findings directly in their own tab, sharing the section cache | 1421 | Verifies that General Overview defaults selected, Findings shows grouped findings/drawer metadata from the shared cache without refetching. |
| **passed** | dedicated audit results supports keyboard tab navigation and retries findings independently | 711 | Verifies that ArrowRight/Home keyboard navigation moves between tabs and a failed findings section retries independently to the empty result. |
| **passed** | dedicated audit results does not expose finding revalidation and falls back to the overview for its URL | 207 | Verifies that ?tab=revalidation exposes no revalidation tab/panel in English or Spanish and falls back to General Overview without new section calls. |
| **passed** | dedicated audit results does not request findings when the audit has no report | 183 | Verifies that an audit with reportAvailable false shows 'did not produce a report' in Findings and never requests a report section. |
| **passed** | dedicated audit results loads grouped findings only when quality results are expanded and keeps the original details available | 521 | Verifies that grouped findings load only on expanding Quality results, and the drawer retains component/agent plus original justification on demand. |
| **passed** | dedicated audit results summarizes original findings by attribute and severity without fetching another section | 353 | Verifies that the summary shows exact total/attribute/severity counts from the executive summary (also in Spanish) with only one section fetch. |
| **passed** | dedicated audit results shows zero for absent counter categories and preserves other attributes and undetermined severity | 152 | Verifies that absent summary categories show 0 while functional adequacy counts under Other attributes and undetermined severity is preserved. |
| **passed** | dedicated audit results does not invent zero counts when a historical report has no finding statistics | 123 | Verifies that a historical report lacking finding statistics shows nine 'Not recorded' values instead of inventing zero counts. |
| **passed** | dedicated audit results shows the stored revision, partial report and traceability, and downloads the same audit | 438 | Verifies that the partial audit shows stored branch/commit/run/traceability and source refs, and Download Word downloads audit 8 of project 5. |
| **passed** | dedicated audit results shows failed audits even when no report was produced | 79 | Verifies that a failed audit with no report shows a sanitized error and 'did not produce a report' with no section/full-report fetch or download. |
| **passed** | dedicated audit results uses the available historical execution date when the start date was not recorded | 41 | Verifies that when startedAt is null the execution date shown falls back to the available finishedAt timestamp. |
| **passed** | dedicated audit results does not present the creation date as execution when no execution timestamp exists | 56 | Verifies that with neither startedAt nor finishedAt the execution date shows 'Not recorded' instead of the creation date. |
| **passed** | dedicated audit results does not fetch a report for an audit outside this project | 54 | Verifies that a 404 audit metadata error shows 'This audit does not exist in the project' and never fetches the full report. |
| **passed** | dedicated audit results allows retrying a failed request | 156 | Verifies that a failed initial audit-results request shows a load alert whose Retry reloads and shows the Audit report heading. |
| **passed** | dedicated audit results shows metadata while sections load independently, caches them, and renders long lists in batches | 611 | Verifies that metadata/download appear while sections load independently, quality_results is cached, and 55-item lists render in batches. |
| **passed** | dedicated audit results retries a failed section without reloading metadata or the complete report | 207 | Verifies that retrying a failed section reloads only that section to its recovered conclusion, without reloading metadata or the full report. |
| **passed** | dedicated audit results cancels an unfinished section when it is collapsed and ignores its late response | 286 | Verifies that collapsing an unfinished section aborts its request and its late stale response is ignored for the reopened section's response. |

##### features/qualityAuditVerification.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | requests a verification suite with the default create action | 19 | Verifies that requesting a suite defaults to a POST create action for project 5 audit 8 and returns the building run. |
| **passed** | forwards green control, target commit and group for an execute | 2 | Verifies that an execute request forwards action, targetCommit, group, and greenControl exactly in the POST body. |
| **passed** | surfaces the server error body when requesting the suite fails | 2 | Verifies that a 422 suite-request failure throws an ApiError carrying the server message verbatim with source 'server'. |
| **passed** | falls back to the client message when the error body carries no message | 2 | Verifies that a 400 response with no message throws an ApiError with the fallback client message 'Could not request the verification suite'. |
| **passed** | reads verification suite state with the action in the query string and supports the group filter | 2 | Verifies that suite state reads use ?action=create by default and ?action=execute&group=testability when filtered, with an AbortSignal. |
| **passed** | forwards pagination parameters for the verification commits listing | 1 | Verifies that listVerificationCommits forwards limit=40 and offset=20 to the project/audit verification-commits endpoint. |
| **passed** | downloads the verification suite ZIP and triggers the browser download | 7 | Verifies that downloading fetches the suite ZIP endpoint once, creates an object URL, and triggers the browser download anchor. |
| **passed** | throws an ApiError instead of saving an empty artifact when the suite download fails | 1 | Verifies that a 404 suite download throws an ApiError instead of saving an empty artifact. |

##### features/ReuseAuditConfiguration.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | reuse configuration action loads the catalog only after an explicit history reuse action | 606 | Verifies that a lazy catalog loads nothing until Reuse is clicked, then loads once with an AbortSignal and emits the mapped security-only configuration. |
| **passed** | reuse configuration action preserves the form on failure and translates the error | 153 | Verifies that a failed reuse-configuration load preserves the form (no onReuse call) and shows the error translated in English and Spanish. |
| **passed** | reuse configuration action aborts requests on unmount so a late response cannot alter a different form | 109 | Verifies that unmounting during a reuse fetch aborts its signal so the late response cannot call onReuse or alter another form. |

##### features/VerificationWorkspace.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | keeps the descendant commit list visible and selecting one targets execution | 1046 | Verifies that the descendant commit selector loads from verification-commits and selecting a commit calls onTargetChange only, without executing. |
| **passed** | shows no execution metrics for a created-only suite and keeps execution distinct | 256 | Verifies that a created-only suite shows no execution metrics/Total tab, and Run invokes execute separately with the baseline temporary-copy note. |
| **passed** | counts real outcomes separately and exposes full diagnostics only in expanded detail | 577 | Verifies that outcome tabs count Total/Error/Other/Passed separately and full diagnostics appear only after expanding a row and View full message. |
| **passed** | opens only supplied relative file references through the existing baseline source reader | 383 | Verifies that clicking a supplied relative reference (src/report.py) opens it via the baseline source reader with the not-evidence note. |
| **passed** | keeps running disabled without an available artifact | 114 | Verifies that Run verification suite stays disabled when no suite artifact is available. |
| **passed** | exposes dynamic group scope tabs from the unified suite and forwards scope changes | 110 | Verifies that dynamic group tabs (All, modularity (2), testability (2)) are exposed and clicking one forwards the scope change. |
| **passed** | renders a group badge per row in the results table | 55 | Verifies that a grouped execution row renders its testability group badge in the results table. |
| **passed** | keeps technical identifiers collapsed and paginates large result lists | 935 | Verifies that technical identifiers stay collapsed behind Technical details and 63 results paginate 50 then 13 rows. |

#### infrastructure (2 archivos · 22 tests)

##### infrastructure/auditCancellation.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | posts to the project-scoped endpoint and deduplicates in-flight requests | 10 | Verifies that concurrent cancels for project 5 audit 41 share one in-flight POST to the project-scoped endpoint and resolve as cancelling. |
| **passed** | allows retrying after a failed request and rejects another audit's response | 5 | Verifies that after a failed cancel a retry is allowed, and a response for another audit id (42) is rejected instead of accepted. |
| **passed** | never sends requests for DEMO or invalid project identifiers | 2 | Verifies that DEMO (-1,-1) and invalid (5,0) project/audit ids reject without ever calling fetch. |

##### infrastructure/httpClient.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | listAiProviders returns the provider details | 13 | Verifies that listAiProviders returns the stubbed 200 provider details (OpenAI with its model and credential preview) unchanged. |
| **passed** | listAiProviders throws an ApiError when the backend fails | 4 | Verifies that listAiProviders rejects with an ApiError of status 500 when the backend returns a 500 error body. |
| **passed** | listAiProviders uses the fixed GET error without parsing a failed response body | 1 | Verifies that a 503 non-JSON providers response rejects with the fixed client message 'Could not load AI providers' without parsing the body. |
| **passed** | createAiModel posts the name and returns the model | 2 | Verifies that createAiModel POSTs {name:'gpt-4o'} to provider 1's models endpoint and returns the created 201 model. |
| **passed** | createAiModel reports duplicates with the backend message | 2 | Verifies that a 409 duplicate-model response rejects with an ApiError carrying the server's duplicate message verbatim. |
| **passed** | createAiModel uses the endpoint fallback when an error response has no message | 2 | Verifies that a 400 createAiModel error with an empty body rejects with the endpoint fallback 'AI provider request failed' from the client. |
| **passed** | createAiModel preserves JSON parsing errors for malformed mutation responses | 2 | Verifies that a malformed non-JSON mutation response for createAiModel propagates the JSON SyntaxError instead of an ApiError fallback. |
| **passed** | keeps the registration request timeout signal | 2 | Verifies that registerProject passes an AbortSignal (its timeout signal) to fetch while registering the repository URL. |
| **passed** | deleteAiModel resolves on 204 without a body | 3 | Verifies that deleteAiModel resolves to undefined on a body-less 204 response. |
| **passed** | deleteAiModel reports missing models | 2 | Verifies that deleting a missing model rejects with an ApiError of status 404. |
| **passed** | createAiCredential posts the name and key returning only the preview | 3 | Verifies that createAiCredential POSTs name plus a non-empty apiKey to provider 3 and returns only the ****1234 preview, with no apiKey property. |
| **passed** | deleteAiCredential resolves on 204 without a body | 1 | Verifies that deleteAiCredential resolves to undefined on a body-less 204 response. |
| **passed** | deleteAiCredential reports in-use credentials | 1 | Verifies that deleting an in-use credential rejects with an ApiError of status 409. |
| **passed** | requestProjectArchitecture posts the selected version and returns all three runs | 2 | Verifies that requestProjectArchitecture POSTs branch/commit to project 2 and returns all three waiting runs (orientation, architecture, semantic). |
| **passed** | requestProjectArchitecture reports a missing stage configuration with the backend message | 1 | Verifies that a 422 missing stage-configuration response rejects requestProjectArchitecture with an ApiError of status 422. |
| **passed** | getAgentExecution returns the execution by id | 1 | Verifies that getAgentExecution returns the stubbed Waiting execution by id 11 unchanged. |
| **passed** | getAgentExecution throws an ApiError when the execution is unknown | 1 | Verifies that getAgentExecution rejects with an ApiError of status 404 for an unknown execution id. |
| **passed** | listVersions returns the analyzed versions | 1 | Verifies that listVersions returns the stubbed analyzed versions list for the project unchanged. |
| **passed** | listVersions throws an ApiError for unknown projects | 1 | Verifies that listVersions rejects with an ApiError of status 404 for an unknown project id. |

#### pages (6 archivos · 30 tests)

##### pages/AgentSettingsCard.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AgentSettingsCard allows applying unchanged root access to a mixed category through the bulk endpoint | 923 | Verifies that saving unchanged root Google access on a mixed server_quality category PUTs model/credential to the bulk endpoint and reports the saved agent. |
| **passed** | AgentSettingsCard verifies shared access through its effective owner and omits controls for deterministic agents | 143 | Verifies that a shared agent configured for security shows no Save, verifies via POST /dummy/verify, and a deterministic agent shows no access controls. |
| **passed** | AgentSettingsCard filters credentials, clears them on provider changes, retains them for same-provider models and saves | 1638 | Verifies that credentials filter by provider, clear on cross-provider model change but retain for same-provider change, and save via PUT with a saved status. |
| **passed** | AgentSettingsCard keeps selections on failure and disables controls while saving | 728 | Verifies that during save controls are disabled, a 422 failure shows the backend alert, and chosen model/credential selections are retained and re-enabled. |
| **passed** | AgentSettingsCard Spanish translates status, selectors and actions to Spanish | 149 | Verifies that in Spanish the card shows translated unconfigured status, model/credential selectors, configure/save actions, and initial budget text. |

##### pages/AgentSettingsDrawer.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | shows inherited output and persists an override or restores inheritance (initial null) | 1798 | Verifies that with initial null output the drawer shows the inherited 16,000 placeholder/text, and saving 24000 persists it as an override via PUT. |
| **passed** | shows inherited output and persists an override or restores inheritance (initial 8000) | 580 | Verifies that with an initial 8000 override the drawer labels it individual, and clearing and saving persists maxTokens null to restore inheritance. |
| **passed** | shows the agent runtime output default when no category override is saved | 160 | Verifies that with no category override the drawer shows the agent runtime output default 32000 from /output-default, without inherited-from-audit wording. |

##### pages/AgentsSettings.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AgentsSettings configures shared verification-suite generation from the audit tab without fake budget controls | 1828 | Verifies that the audit-tab verification-suite drawer exposes only temperature/max-output spinbuttons (no budget controls) and saves maxTokens 24000 via PUT. |
| **passed** | AgentsSettings renders discovered types including unconfigured agents and shows saved configuration | 618 | Verifies that discovered types render including unconfigured new-agent, and opening configured analyzer shows its saved model, credential, and parameters. |
| **passed** | AgentsSettings shows catalog failures and reloads on retry | 133 | Verifies that a 500 catalog failure shows its alert and Retry reloads to the empty 'No agent types are declared' state clearing the alert. |
| **passed** | AgentsSettings edits and saves drawer selections and generation parameters, retaining values on failure | 2451 | Verifies that drawer edits validate temperature, retain values after a 500 save failure, and a retry saves model/parameters (null budgets) and closes. |
| **passed** | AgentsSettings cancels requests when leaving the agents section | 18 | Verifies that unmounting AgentsSettings while its catalog fetch is pending aborts the request signal. |
| **passed** | AgentsSettings Spanish translates headings, statuses and the drawer to Spanish | 444 | Verifies that in Spanish headings/statuses and the drawer (Model & access, Generation parameters, Temperature, Save) are translated. |
| **passed** | AgentsSettings Spanish translates catalog failures to Spanish keeping backend details | 38 | Verifies that in Spanish a catalog failure shows the translated prefix while preserving the backend detail 'backend exploded' and a Reintentar button. |

##### pages/AppNavigation.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | settings navigation opens settings without navigating and closes only with the X | 1236 | Verifies that Settings opens its dialog at the same route ('/'), ignores overlay click and Escape, and closes only via the Close (X) button. |
| **passed** | executions navigation opens the global Execution Explorer without navigating | 252 | Verifies that Executions opens the global Execution Explorer dialog in place at route '/' without navigating, and Close dismisses it. |
| **passed** | executions navigation shows the active-execution counter only when executions are live | 124 | Verifies that Executions navigation shows a '1 active execution' counter only when an execution is live, otherwise the plain label. |

##### pages/HomePage.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | HomePage sends the current clone preference (false) when registering | 2111 | Verifies that registering with an unchecked Shallow clone checkbox sends shallowClone false with the repository URL. |
| **passed** | HomePage sends the current clone preference (true) when registering | 1059 | Verifies that registering with a checked Shallow clone checkbox sends shallowClone true with the repository URL. |
| **passed** | HomePage persists the shallow clone preference and restores it when reopening the page | 452 | Verifies that toggling Shallow clone persists 'false'/'true' to localStorage and restores the unchecked state when reopened. |
| **passed** | HomePage migrates the previous full-clone preference (false) | 150 | Verifies that a legacy full-clone preference of false migrates to shallowClone true, stores it, and removes the old localStorage key. |
| **passed** | HomePage migrates the previous full-clone preference (true) | 93 | Verifies that a legacy full-clone preference of true migrates to shallowClone false, stores it, and removes the old localStorage key. |
| **passed** | HomePage shows the registration use case | 282 | Verifies that HomePage shows the registration use case: 'Projects and repositories' heading, repository URL input, and Register project button. |
| **passed** | HomePage shows Wait on the button while submitting | 955 | Verifies that while a registration submission is in progress the submit button label changes to 'Wait'. |
| **passed** | HomePage toasts success in the dock after registering | 839 | Verifies that a successful 201 registration shows the success toast 'Project acme/Demo registered' in the Dock. |
| **passed** | HomePage toasts the backend error in the dock | 802 | Verifies that a 422 registration failure shows an alert toast in the Dock for the inaccessible repository. |
| **passed** | HomePage does not show the settings demo button | 179 | Verifies that HomePage shows no 'Settings demo' button and no settings dialog. |

##### pages/layout.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | route layouts switches headers while retaining shared services, notifications and Dock | 861 | Verifies that switching route headers retains the same Dock node, shared backend/agent status, and persistent notifications with one status call. |
| **passed** | route layouts opens project detail directly with shared status and one common container | 19 | Verifies that deep-linking to project detail uses the project-layout main container with shared status and exactly one Dock. |

