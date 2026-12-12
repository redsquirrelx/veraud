# Informe de tests unitarios — Veraud

Generado: 2026-12-12T22:00:01.454Z

Ejecución de la suite unitaria `frontend` desde `tests/units/frontend/`, con el resultado de cada test.

## Índice

- [Cómo se ejecutaron los tests](#como-se-ejecutaron-los-tests)
- [Resultado de la corrida](#resultado-de-la-corrida)
  - [Captura de la corrida](#captura-de-la-corrida)
- [Detalle de la suite: frontend](#detalle-de-la-suite-frontend)
  - [Por categoría](#por-categoria)
  - [Fallos: 2](#fallos-2)
- [Inventario de tests](#inventario-de-tests)
  - [Fuentes de los tests](#fuentes-de-los-tests)
  - [Inventario: frontend](#inventario-frontend)
    - [agent-monitor (3 archivos · 14 tests)](#agent-monitor-3-archivos-14-tests)
      - [agent-monitor/agentMonitor.test.tsx](#agent-monitor-agentmonitor-test-tsx)
      - [agent-monitor/AgentTokenUsage.test.tsx](#agent-monitor-agenttokenusage-test-tsx)
      - [agent-monitor/mergeExecution.test.ts](#agent-monitor-mergeexecution-test-ts)
    - [audit-monitor (12 archivos · 115 tests)](#audit-monitor-12-archivos-115-tests)
      - [audit-monitor/AgentHierarchy.test.tsx](#audit-monitor-agenthierarchy-test-tsx)
      - [audit-monitor/AuditActions.test.tsx](#audit-monitor-auditactions-test-tsx)
      - [audit-monitor/AuditEvidenceNavigation.test.tsx](#audit-monitor-auditevidencenavigation-test-tsx)
      - [audit-monitor/AuditStatusDisclosure.test.tsx](#audit-monitor-auditstatusdisclosure-test-tsx)
      - [audit-monitor/AuditStatusDrawer.test.tsx](#audit-monitor-auditstatusdrawer-test-tsx)
      - [audit-monitor/AuditStatusView.test.tsx](#audit-monitor-auditstatusview-test-tsx)
      - [audit-monitor/CompactAgentCards.test.tsx](#audit-monitor-compactagentcards-test-tsx)
      - [audit-monitor/executionAudits.test.ts](#audit-monitor-executionaudits-test-ts)
      - [audit-monitor/ExecutionError.test.tsx](#audit-monitor-executionerror-test-tsx)
      - [audit-monitor/LiveAuditMonitor.test.tsx](#audit-monitor-liveauditmonitor-test-tsx)
      - [audit-monitor/PublicErrorSecurity.test.tsx](#audit-monitor-publicerrorsecurity-test-tsx)
      - [audit-monitor/useExpansion.test.ts](#audit-monitor-useexpansion-test-ts)
    - [features (47 archivos · 389 tests)](#features-47-archivos-389-tests)
      - [features/architectureContextApi.test.ts](#features-architecturecontextapi-test-ts)
      - [features/ArchitectureContextCard.test.tsx](#features-architecturecontextcard-test-tsx)
      - [features/AuditAgentEvidence.test.tsx](#features-auditagentevidence-test-tsx)
      - [features/AuditAttributeSummary.test.tsx](#features-auditattributesummary-test-tsx)
      - [features/AuditChronologyTab.test.tsx](#features-auditchronologytab-test-tsx)
      - [features/AuditConfigurationDetails.test.tsx](#features-auditconfigurationdetails-test-tsx)
      - [features/AuditEvidenceBrowser.test.tsx](#features-auditevidencebrowser-test-tsx)
      - [features/AuditEvidenceCode.test.tsx](#features-auditevidencecode-test-tsx)
      - [features/AuditEvidenceHistory.test.tsx](#features-auditevidencehistory-test-tsx)
      - [features/AuditEvidencePreview.test.tsx](#features-auditevidencepreview-test-tsx)
      - [features/AuditEvidenceSource.test.tsx](#features-auditevidencesource-test-tsx)
      - [features/auditEvidenceSymbols.test.ts](#features-auditevidencesymbols-test-ts)
      - [features/auditReadiness.test.ts](#features-auditreadiness-test-ts)
      - [features/ExecutionEventDescription.test.tsx](#features-executioneventdescription-test-tsx)
      - [features/executionEventsApi.test.ts](#features-executioneventsapi-test-ts)
      - [features/functionalAuditUi.test.ts](#features-functionalauditui-test-ts)
      - [features/github.test.ts](#features-github-test-ts)
      - [features/graphAdapter.test.ts](#features-graphadapter-test-ts)
      - [features/PipelineResult.test.tsx](#features-pipelineresult-test-tsx)
      - [features/ProjectCard.test.tsx](#features-projectcard-test-tsx)
      - [features/ProjectList.i18n.test.tsx](#features-projectlist-i18n-test-tsx)
      - [features/ProjectList.test.tsx](#features-projectlist-test-tsx)
      - [features/projectPins.test.ts](#features-projectpins-test-ts)
      - [features/projectPipeline.test.ts](#features-projectpipeline-test-ts)
      - [features/ProjectRegistrationForm.test.tsx](#features-projectregistrationform-test-tsx)
      - [features/ProjectSettingsSection.test.tsx](#features-projectsettingssection-test-tsx)
      - [features/QualityAuditEvidenceTab.test.tsx](#features-qualityauditevidencetab-test-tsx)
      - [features/QualityAuditFindings.test.tsx](#features-qualityauditfindings-test-tsx)
      - [features/QualityAudits.test.tsx](#features-qualityaudits-test-tsx)
      - [features/reuseAuditSelection.test.ts](#features-reuseauditselection-test-ts)
      - [features/SecurityScanWorkspace.test.tsx](#features-securityscanworkspace-test-tsx)
      - [features/StructuralGraph.test.tsx](#features-structuralgraph-test-tsx)
      - [features/structuralGraphModel.test.ts](#features-structuralgraphmodel-test-ts)
      - [features/useAiProviders.test.ts](#features-useaiproviders-test-ts)
      - [features/useAnalysis.test.tsx](#features-useanalysis-test-tsx)
      - [features/useAnalyzedVersions.test.ts](#features-useanalyzedversions-test-ts)
      - [features/useArchitectureContext.test.ts](#features-usearchitecturecontext-test-ts)
      - [features/useArchitectureContextAvailability.test.ts](#features-usearchitecturecontextavailability-test-ts)
      - [features/useAuditEvidenceAgents.test.tsx](#features-useauditevidenceagents-test-tsx)
      - [features/useProjectFile.test.tsx](#features-useprojectfile-test-tsx)
      - [features/useProjectGraph.test.ts](#features-useprojectgraph-test-ts)
      - [features/useProjectPipeline.test.ts](#features-useprojectpipeline-test-ts)
      - [features/useProjects.test.ts](#features-useprojects-test-ts)
      - [features/useProjectTree.test.tsx](#features-useprojecttree-test-tsx)
      - [features/usePublishedAuditEvidence.test.tsx](#features-usepublishedauditevidence-test-tsx)
      - [features/useRegisterProject.test.tsx](#features-useregisterproject-test-tsx)
      - [features/VersionSelector.test.tsx](#features-versionselector-test-tsx)
    - [i18n (4 archivos · 40 tests)](#i18n-4-archivos-40-tests)
      - [i18n/format.test.ts](#i18n-format-test-ts)
      - [i18n/i18n.providers.test.tsx](#i18n-i18n-providers-test-tsx)
      - [i18n/i18n.test.ts](#i18n-i18n-test-ts)
      - [i18n/language.test.ts](#i18n-language-test-ts)
    - [infrastructure (1 archivos · 4 tests)](#infrastructure-1-archivos-4-tests)
      - [infrastructure/LocalStorage.test.ts](#infrastructure-localstorage-test-ts)
    - [pages (19 archivos · 126 tests)](#pages-19-archivos-126-tests)
      - [pages/AgentAccessVerification.test.tsx](#pages-agentaccessverification-test-tsx)
      - [pages/AuditSettingsDrawer.test.tsx](#pages-auditsettingsdrawer-test-tsx)
      - [pages/CredentialListItem.test.tsx](#pages-credentiallistitem-test-tsx)
      - [pages/dock.test.tsx](#pages-dock-test-tsx)
      - [pages/DrawerExamples.test.tsx](#pages-drawerexamples-test-tsx)
      - [pages/HelpModal.test.tsx](#pages-helpmodal-test-tsx)
      - [pages/HelpPage.test.tsx](#pages-helppage-test-tsx)
      - [pages/HomePage.i18n.test.tsx](#pages-homepage-i18n-test-tsx)
      - [pages/LanguageSelector.test.tsx](#pages-languageselector-test-tsx)
      - [pages/ModelListItem.test.tsx](#pages-modellistitem-test-tsx)
      - [pages/project-navigation.test.tsx](#pages-project-navigation-test-tsx)
      - [pages/ProjectAuditSummary.test.tsx](#pages-projectauditsummary-test-tsx)
      - [pages/ProjectDetailPage.i18n.test.tsx](#pages-projectdetailpage-i18n-test-tsx)
      - [pages/ProjectDetailPage.test.tsx](#pages-projectdetailpage-test-tsx)
      - [pages/ProjectSidebar.test.tsx](#pages-projectsidebar-test-tsx)
      - [pages/SettingsPage.test.tsx](#pages-settingspage-test-tsx)
      - [pages/TestPages.i18n.test.tsx](#pages-testpages-i18n-test-tsx)
      - [pages/toasts.test.tsx](#pages-toasts-test-tsx)
      - [pages/useBackendStatus.test.ts](#pages-usebackendstatus-test-ts)
    - [task-manager (3 archivos · 23 tests)](#task-manager-3-archivos-23-tests)
      - [task-manager/TaskMenu.test.tsx](#task-manager-taskmenu-test-tsx)
      - [task-manager/taskVisibility.test.ts](#task-manager-taskvisibility-test-ts)
      - [task-manager/useTasks.test.ts](#task-manager-usetasks-test-ts)
    - [ui-kit (30 archivos · 259 tests)](#ui-kit-30-archivos-259-tests)
      - [ui-kit/Accordion.test.tsx](#ui-kit-accordion-test-tsx)
      - [ui-kit/Badge.test.tsx](#ui-kit-badge-test-tsx)
      - [ui-kit/Button.test.tsx](#ui-kit-button-test-tsx)
      - [ui-kit/CodeExplanations.test.tsx](#ui-kit-codeexplanations-test-tsx)
      - [ui-kit/CodeViewer.scroll.test.tsx](#ui-kit-codeviewer-scroll-test-tsx)
      - [ui-kit/codeViewer.test.ts](#ui-kit-codeviewer-test-ts)
      - [ui-kit/CodeViewer.test.tsx](#ui-kit-codeviewer-test-tsx)
      - [ui-kit/contrast.test.ts](#ui-kit-contrast-test-ts)
      - [ui-kit/Controls.test.tsx](#ui-kit-controls-test-tsx)
      - [ui-kit/directoryTree.test.ts](#ui-kit-directorytree-test-ts)
      - [ui-kit/DirectoryTree.test.tsx](#ui-kit-directorytree-test-tsx)
      - [ui-kit/Drawer.test.tsx](#ui-kit-drawer-test-tsx)
      - [ui-kit/DropdownLinks.test.tsx](#ui-kit-dropdownlinks-test-tsx)
      - [ui-kit/DropdownMenu.test.tsx](#ui-kit-dropdownmenu-test-tsx)
      - [ui-kit/FilterTabs.test.tsx](#ui-kit-filtertabs-test-tsx)
      - [ui-kit/FormControls.test.tsx](#ui-kit-formcontrols-test-tsx)
      - [ui-kit/IconButton.test.tsx](#ui-kit-iconbutton-test-tsx)
      - [ui-kit/ItemList.test.tsx](#ui-kit-itemlist-test-tsx)
      - [ui-kit/ItemSearcher.test.tsx](#ui-kit-itemsearcher-test-tsx)
      - [ui-kit/ItemSelector.test.tsx](#ui-kit-itemselector-test-tsx)
      - [ui-kit/MermaidDiagram.test.tsx](#ui-kit-mermaiddiagram-test-tsx)
      - [ui-kit/Modal.test.tsx](#ui-kit-modal-test-tsx)
      - [ui-kit/Pagination.test.tsx](#ui-kit-pagination-test-tsx)
      - [ui-kit/Sidebar.test.tsx](#ui-kit-sidebar-test-tsx)
      - [ui-kit/SplitView.test.tsx](#ui-kit-splitview-test-tsx)
      - [ui-kit/Surface.test.tsx](#ui-kit-surface-test-tsx)
      - [ui-kit/TextInput.test.tsx](#ui-kit-textinput-test-tsx)
      - [ui-kit/Toast.test.tsx](#ui-kit-toast-test-tsx)
      - [ui-kit/Tooltip.test.tsx](#ui-kit-tooltip-test-tsx)
      - [ui-kit/useAsyncAction.test.ts](#ui-kit-useasyncaction-test-ts)

## Cómo se ejecutaron los tests

La suite se ejecuta con `tests/units/frontend/run.cmd`, que puede lanzarse desde cualquier carpeta:

`frontend/run.cmd → runner/bootstrap.ps1 → run-and-report.mjs → run-unit-tests.mjs → frontend.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.

1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.
2) **Ejecución.** `run-unit-tests.mjs` corre el comando `npx vitest run --dir ../tests/units/frontend --reporter=default --reporter=json --outputFile.json=tests/units/frontend/frontend-results.json` desde el directorio de la app, con la salida visible en terminal. El resultado queda en tres archivos: `frontend.log` (salida), `frontend-results.json` (crudo) y `frontend.json` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). Antes de sobrescribir, la corrida anterior se archiva en `history/`.
3) **Informe.** `build-report.mjs` lee `frontend.json` y genera este documento en Markdown y PDF (Chromium).
4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow` sin enfocarla ni minimizarla. Guarda `frontend-screenshot.png` y su `frontend-metadata.json` (con el código de salida de la captura), y cierra la ventana.
5) **Verificación y cierre.** Se comprueban enlaces, conteos contra el crudo y limpieza de artefactos. El código de salida del `run.cmd` refleja la orquestación; en esta corrida la suite terminó con código 1.

## Resultado de la corrida

**970 tests · 968 passed (99.8 %) · 2 failed · 0 skipped.**

Los fallos se detallan en este informe. Versión imprimible: [unit-tests-report.pdf](./unit-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| frontend | 970 | 968 | 2 | 0 | 168.9 | [frontend.log](./frontend.log) | [frontend.json](./frontend.json) |

### Captura de la corrida

Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Captura de la corrida en Windows Terminal](./frontend-screenshot.png)

| app | captura final | metadatos |
| --- | --- | --- |
| frontend | [frontend-screenshot.png](./frontend-screenshot.png) | [frontend-metadata.json](./frontend-metadata.json) |

## Detalle de la suite: frontend

Comando: `npx vitest run --dir ../tests/units/frontend --reporter=default --reporter=json --outputFile.json=tests/units/frontend/frontend-results.json`

Captura de consola: [frontend.log](./frontend.log) · Resultado crudo: [frontend-results.json](./frontend-results.json)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| agent-monitor | 14 | 14 | 0 | 0 |
| audit-monitor | 115 | 115 | 0 | 0 |
| features | 389 | 389 | 0 | 0 |
| i18n | 40 | 40 | 0 | 0 |
| infrastructure | 4 | 4 | 0 | 0 |
| pages | 126 | 124 | 2 | 0 |
| task-manager | 23 | 23 | 0 | 0 |
| ui-kit | 259 | 259 | 0 | 0 |

### Fallos: 2

| test | categoría | duración (ms) | error |
| --- | --- | --- | --- |
| ProjectDetailPage shows an empty structural graph in its own section, separate from audit setup | pages | 770 |     at file:///C:/Users/Duck/Desktop/Taller/veraud/frontend/node_modules/.pnpm/vitest@5.0.3_@types+node@24_8c796c68c02f086848c8a70c51909164/node_modules/vitest/dist/chunks/run.BTlFXlnv.js:2783:20 |
| ProjectDetailPage opens dedicated audit results and keeps the Audits sidebar selected (direct: false) | pages | 1172 |                     rx |

## Inventario de tests

Fecha: 2026-12-12T22:00:01.386Z

Resultados: `{passed: 968, failed: 2, skipped: 0, total: 970}`

Descripciones catalogadas: 970/970

Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.

### Fuentes de los tests

- Resultados por test: [frontend.json](./frontend.json) — 970 tests, generado el 2026-12-12T22:00:01.386Z.
- Captura de terminal: [frontend.log](./frontend.log)
- Resultado crudo del runner: [frontend-results.json](./frontend-results.json) — 970 casos.
- Captura real de Windows Terminal: [frontend-screenshot.png](./frontend-screenshot.png) · [frontend-metadata.json](./frontend-metadata.json)

### Inventario: frontend

#### agent-monitor (3 archivos · 14 tests)

##### agent-monitor/agentMonitor.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AgentExecutionsProvider polls discovery to recover missed opened events and aborts requests on unmount | 148 | Verifies that polling discovery recovers a missed opened execution and aborts pending requests on unmount. |
| **passed** | AgentExecutionsProvider discovers architecture-context executions after reload without local IDs or socket events | 103 | Verifies that discovery after reload finds an architecture-context execution without local IDs or socket events and stores its ID. |
| **passed** | AgentExecutionsProvider rediscovers work on reconnect even if its opened event was missed | 122 | Verifies that reconnecting the socket triggers rediscovery of work whose opened event was missed. |
| **passed** | AgentExecutionsProvider merges cancellation responses and terminal events without reopening a confirmed audit | 27 | Verifies that cancellation responses and terminal events merge without reopening a confirmed cancelled audit. |
| **passed** | AgentExecutionsProvider keeps live children and terminal usage when a stale hydration response arrives | 52 | Verifies that a stale hydration response does not overwrite live child invocations or terminal token usage. |
| **passed** | AgentExecutionsProvider hydrates context and terminal audit output even when completion races the initial lookup | 120 | Verifies that context and terminal audit output hydrate even when completion races the initial lookup. |
| **passed** | AgentExecutionsProvider collects opened runs and applies later updates | 166 | Verifies that opened executions are collected and later socket updates apply status and result changes. |
| **passed** | AgentExecutionsProvider ignores unrelated socket messages | 34 | Verifies that unrelated, malformed, or incomplete socket messages are ignored without adding executions. |
| **passed** | AgentExecutionsProvider reconnects after the socket closes | 85 | Verifies that a closed socket is reconnected by creating a new socket instance. |

##### agent-monitor/AgentTokenUsage.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AgentTokenUsage Spanish keeps reporting known tokens while showing that some attempts are unmetered | 970 | Verifies that known token counts still update in Spanish while a partial-count warning notes unmetered attempts. |
| **passed** | AgentTokenUsage Spanish translates token budget states and breakdown labels | 67 | Verifies that Spanish labels appear for token-budget states, absolute limit, breakdown, and reported input. |

##### agent-monitor/mergeExecution.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | keeps the newest phase across stale hydration and clears it at completion | 8 | Verifies that merging keeps the newest invocation phase over stale hydration and clears it on completion. |
| **passed** | preserves the original incident across stale and metadata-less root updates | 6 | Verifies that merging preserves the original root incident across stale or metadata-less updates. |
| **passed** | enriches terminal child receipts with missing metadata without reopening or replacing the cause | 2 | Verifies that terminal child receipts gain missing error metadata without reopening or replacing the cause. |

#### audit-monitor (12 archivos · 115 tests)

##### audit-monitor/AgentHierarchy.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | updates a restarted agent in place while preserving collapsed branches | 2305 | Verifies that a restarted agent updates in place, preserving collapsed branches and their persisted expansion on remount. |
| **passed** | renders manager, coordinators and investigators as independently collapsible branches | 618 | Verifies that manager, coordinators, and investigators render as independently collapsible branches without a pipeline label. |
| **passed** | uses the root as the group header before children arrive and for security | 206 | Verifies that the root agent acts as the group header before children arrive and for security pipelines, collapsibly. |

##### audit-monitor/AuditActions.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | keeps a single cancel action visible when execution cards are collapsed | 999 | Verifies that one icon-only cancel button stays visible beside the project link whether cards are folded or expanded. |
| **passed** | identifies the audit, warns about pending tasks and dismisses without changing execution | 519 | Verifies that the confirmation identifies the audit, warns pending tasks will stop, and dismissing restores focus without cancelling. |
| **passed** | keeps DEMO isolated without sending any real request | 324 | Verifies that confirming cancellation for a DEMO audit sends no request and leaves the audit running. |
| **passed** | shows pending progress, blocks duplicate submissions and waits for a confirmed terminal state | 577 | Verifies that submission shows pending progress, blocks duplicates, sends one request, and waits for confirmed cancelled state. |
| **passed** | allows retrying after an error without claiming cancellation | 430 | Verifies that after a cancellation request error, retry is offered without claiming cancellation and clears the alert on success. |
| **passed** | restores a server-requested cancellation without offering another request | 74 | Verifies that an audit already in cancelling state shows a disabled pending button and sends no new request. |
| **passed** | never offers cancellation for analysis-only or unidentified executions | 55 | Verifies that cancellation is not offered for analysis-only or unidentified executions disallowed by the model. |
| **passed** | does not offer cancellation for completed audits | 60 | Verifies that no cancel button is offered for a completed audit. |
| **passed** | does not offer cancellation for failed audits | 66 | Verifies that no cancel button is offered for a failed audit. |
| **passed** | closes confirmation if the audit finishes while it is open | 179 | Verifies that the confirmation dialog closes and cancel disappears when the audit completes while it is open. |
| **passed** | shows the confirmation in Spanish | 197 | Verifies that the cancellation confirmation and pending-task warning appear in Spanish. |

##### audit-monitor/AuditEvidenceNavigation.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | opens registered evidence in the main area while preserving the open audit menu | 3805 | Verifies that evidence links open agents in main, keep the drawer open, show no-evidence state, and support back navigation. |
| **passed** | translates the registered evidence and action into Spanish | 1121 | Verifies that the View evidence action and registered-evidence heading are translated into Spanish. |
| **passed** | does not offer project evidence navigation without a project context | 261 | Verifies that no evidence navigation link is shown without a project context. |
| **passed** | keeps catalog investigator identity on the invocation used by evidence links | 9 | Verifies that executionAudits keeps the catalog investigator role and name on the invocation used by evidence links. |

##### audit-monitor/AuditStatusDisclosure.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AuditStatusDisclosure restores audit and pipeline expansion after remounting | 1152 | Verifies that audit and pipeline expansion states are restored after remounting the disclosure. |
| **passed** | AuditStatusDisclosure folds and unfolds from its summary row | 245 | Verifies that clicking the summary row toggles aria-expanded and inert/aria-hidden detail state. |
| **passed** | AuditStatusDisclosure summarises the audit without opening it | 258 | Verifies that the folded summary shows identity, state, progress, and report availability while details stay hidden. |
| **passed** | AuditStatusDisclosure keeps the project link separate from the disclosure button | 97 | Verifies that the project link sits outside the disclosure toggle button inside the header. |
| **passed** | AuditStatusDisclosure keeps folded agents mounted but out of the accessibility tree | 67 | Verifies that folded detail keeps agents mounted but inert and out of the accessibility tree. |
| **passed** | AuditStatusDisclosure shows the identity once, whether folded or open | 281 | Verifies that audit identity and project link appear once whether folded or opened. |
| **passed** | AuditStatusDisclosure exposes its state so the card can carry the accent | 49 | Verifies that the disclosure wrapper exposes data-state completed for accent colouring. |
| **passed** | AuditStatusDisclosure opens and closes with the keyboard | 236 | Verifies that Enter opens and Space closes the disclosure via keyboard. |
| **passed** | AuditStatusDisclosure opens by default unless the caller asks otherwise | 107 | Verifies that the disclosure opens by default and shows its agent run. |
| **passed** | AuditStatusDisclosure surfaces an audit error only once the audit is opened | 389 | Verifies that a failed audit's error stays hidden until opening and invoking View error, which withholds unverified details. |
| **passed** | AuditStatusDisclosure Spanish translates the summary while keeping the identifier | 84 | Verifies that the Spanish summary accessible name and project link label translate while the audit number stays. |

##### audit-monitor/AuditStatusDrawer.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AuditStatusDrawer keeps the current width as its minimum and allows a bounded keyboard expansion | 1163 | Verifies that the panel width separator is bounded 420-560px and keyboard arrows/Home/End adjust it within range. |
| **passed** | AuditStatusDrawer resizes with the pointer, clamps both ends and retains the width when reopened | 854 | Verifies that pointer dragging resizes the panel, clamps at both ends, captures/releases pointer, and retains width on reopen. |
| **passed** | AuditStatusDrawer starts closed and keeps the panel out of the accessibility tree | 391 | Verifies that the drawer starts closed with the panel aria-hidden, inert, unreachable, and shell data-open false. |
| **passed** | AuditStatusDrawer puts the tab in the sliding shell, beside the panel it controls | 83 | Verifies that the tab precedes the panel inside the sliding shell that moves both together. |
| **passed** | AuditStatusDrawer counts the audits on the tab in both numbers | 514 | Verifies that the tab label counts audits as '2 audits' or singular '1 audit'. |
| **passed** | AuditStatusDrawer marks the tab while an audit is running or queued | 111 | Verifies that the tab gets the active marker for a running audit and not for a completed one. |
| **passed** | AuditStatusDrawer reveals every audit stacked in the panel | 524 | Verifies that opening the drawer expands it, un-inerts the panel, and lists each audit with its own project link. |
| **passed** | AuditStatusDrawer closes from the header button and from Escape | 487 | Verifies that the drawer closes via its Close header button and via the Escape key. |
| **passed** | AuditStatusDrawer moves focus into the panel and back to the tab | 198 | Verifies that opening moves focus to the panel and Escape closing returns focus to the tab. |
| **passed** | AuditStatusDrawer never steals focus on mount while closed | 46 | Verifies that mounting a closed drawer does not steal focus from an outside button. |
| **passed** | AuditStatusDrawer does not trap focus or lock the page behind it | 430 | Verifies that the open drawer is non-modal, locks no scroll, and lets Tab move from panel to Close to tab without trapping. |
| **passed** | AuditStatusDrawer folds finished audits and leaves the unfinished ones open | 246 | Verifies that opening the drawer leaves the running audit expanded and folds the completed audit. |
| **passed** | AuditStatusDrawer shows an empty state when there are no audits | 119 | Verifies that an empty audit list shows a 'No audits to show' empty state when opened. |
| **passed** | AuditStatusDrawer Spanish translates the tab, the panel and its audits | 287 | Verifies that the tab, panel title, close button, and audit link translate into Spanish. |

##### audit-monitor/AuditStatusView.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | updates the active phase dot in place and clears it on completion | 1440 | Verifies that the active phase badge updates in place on rerender, changes with phase, and disappears on completion. |
| **passed** | holds the phase highlight, clears it, and restarts it only for a new phase | 350 | Verifies that the phase highlight holds 240ms, clears, ignores token-only rerenders, restarts for a new phase, and cleans timers on unmount. |
| **passed** | AuditStatusView exposes a labelled region and shows the audit identity | 244 | Verifies that the view exposes an 'Audit status' group showing audit number, branch/commit, and Running state. |
| **passed** | AuditStatusView links the audited project to its audits section | 124 | Verifies that the project name links to that project's audits section. |
| **passed** | AuditStatusView keeps the project link on its own repository for another audit | 126 | Verifies that changing the project keeps the link targeting that audit's own repository. |
| **passed** | AuditStatusView sums agent progress across every pipeline in the header | 121 | Verifies that the header sums finished agents across all pipelines (1 of 2) including empty ones. |
| **passed** | AuditStatusView names known quality attributes | 102 | Verifies that a known maintainability pipeline is labelled 'Maintainability' in its header. |
| **passed** | AuditStatusView falls back to the raw identifier for an unknown quality attribute | 45 | Verifies that an unknown quality attribute pipeline shows its raw identifier instead of a friendly name. |
| **passed** | AuditStatusView keeps the header when a pipeline has no agents | 69 | Verifies that an agent-less pipeline still shows its header with 'No agents recorded' and 'No agents yet' counts. |
| **passed** | AuditStatusView shows tokens, timestamps and the agent identifier verbatim | 125 | Verifies that the agent card shows its identifier, total and split tokens, and Started/Finished labels verbatim. |
| **passed** | AuditStatusView hides the tokens section when the agent reported no token usage | 136 | Verifies that an agent reporting no tokens hides its token section while a reported agent still shows tokens. |
| **passed** | AuditStatusView uses the previous agent menu's budget bar and expandable token breakdown | 379 | Verifies that execution details show the token budget bar and percentage, with breakdown expanding input/output counts. |
| **passed** | AuditStatusView reveals audit and agent errors on demand at their own level | 574 | Verifies that audit and agent errors stay hidden until their View error controls reveal withheld-detail dialogs at each level. |
| **passed** | AuditStatusView falls back to a readable revision when the audit has none | 164 | Verifies that an audit without branch or commit shows 'No revision recorded' instead of an @ revision. |
| **passed** | AuditStatusView flags an available report and the finished timestamp | 151 | Verifies that a completed audit with a report shows 'Report available' and a Finished timestamp in metadata. |
| **passed** | AuditStatusView distinguishes a partial audit from a completed one at the header | 101 | Verifies that a partial audit's header shows 'Partial' and not 'Completed'. |
| **passed** | AuditStatusView pipeline folding opens every pipeline by default and names each toggle from its contents | 100 | Verifies that pipeline toggles start expanded with accessible names combining attribute, state, and progress. |
| **passed** | AuditStatusView pipeline folding wires each toggle to the region it controls | 80 | Verifies that each pipeline toggle's aria-controls points to its expanded, non-inert region. |
| **passed** | AuditStatusView pipeline folding hides and reveals a pipeline's agents with the keyboard | 199 | Verifies that Enter folds a pipeline hiding agents inertly while keeping rows mounted, and clicking reopens it. |
| **passed** | AuditStatusView pipeline folding folds pipelines independently | 156 | Verifies that folding one pipeline leaves the other pipeline expanded. |
| **passed** | AuditStatusView pipeline folding marks the folded pipeline's own progress and the audit total visible | 130 | Verifies that folded pipeline and audit headers still show the pipeline's agent progress count. |
| **passed** | AuditStatusView state accents exposes the state on the audit, its pipelines and its agents for colouring | 83 | Verifies that data-state is exposed on audit, pipeline, and agent elements for colouring across levels. |
| **passed** | AuditStatusView state accents gives the waiting state its own accent at every level | 65 | Verifies that the waiting state sets data-state='waiting' on audit, pipeline, and agent for its accent. |
| **passed** | AuditStatusView state accents gives the running state its own accent at every level | 68 | Verifies that the running state sets data-state='running' on audit, pipeline, and agent for its accent. |
| **passed** | AuditStatusView state accents gives the completed state its own accent at every level | 65 | Verifies that the completed state sets data-state='completed' on audit, pipeline, and agent for its accent. |
| **passed** | AuditStatusView state accents gives the partial state its own accent at every level | 99 | Verifies that the partial state sets data-state='partial' on audit, pipeline, and agent for its accent. |
| **passed** | AuditStatusView state accents gives the failed state its own accent at every level | 77 | Verifies that the failed state sets data-state='failed' on audit, pipeline, and agent for its accent. |
| **passed** | AuditStatusView Spanish translates chrome while keeping backend identifiers and errors verbatim | 260 | Verifies that Spanish UI text applies while backend/agent identifiers and the withheld-error message stay verbatim. |

##### audit-monitor/CompactAgentCards.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | starts with compact headers and exposes independent details and branch controls | 1975 | Verifies that cards start as compact headers, and details and branch toggles work independently including from a folded branch. |
| **passed** | preserves both choices on remount and across new invocation IDs | 662 | Verifies that details-open and branch-folded choices persist across remount and a restarted root invocation ID. |
| **passed** | opens leaf details from the agent name using the keyboard | 349 | Verifies that Enter/Space on a leaf agent name toggles its details and token visibility. |
| **passed** | groups execution identity, dates and tokens into separate labelled sections | 323 | Verifies that expanded details group identity, Timeline dates (with Not recorded finish), and Token usage into labelled regions. |
| **passed** | keeps errors in their own section and preserves missing-date information | 524 | Verifies that errors stay in their own section behind View error (withheld dialog) and missing dates show Not recorded twice. |
| **passed** | updates phase and state while the entire branch is folded | 256 | Verifies that a folded root updates its phase badge and failed state/label on rerender without expanding. |
| **passed** | shows separate state-border and graph-phase colour legends above the audits | 683 | Verifies that the drawer shows a 7-item execution-state legend and a separate 5-item graph-phase legend above audits. |

##### audit-monitor/executionAudits.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | executionAudits keeps recovered token updates and partial-count metadata through stale events and final reports | 18 | Verifies that recovered token counts and unknown-usage metadata survive stale merges and final report receipts. |
| **passed** | executionAudits shows independent context with native complete outcome, not as a maintainability audit | 3 | Verifies that independent architecture context with native complete outcome is shown completed, not cancellable, in its own pipeline. |
| **passed** | executionAudits shows independent context with native partial outcome, not as a maintainability audit | 1 | Verifies that independent architecture context with native partial outcome is shown partial, not cancellable, in its own pipeline. |
| **passed** | executionAudits shows independent context with native failed outcome, not as a maintainability audit | 1 | Verifies that independent architecture context with native failed outcome is shown failed, not cancellable, in its own pipeline. |
| **passed** | executionAudits retains root and child incident provenance when compact report traces omit metadata | 6 | Verifies that root and child incident details are retained in audit and tree when compact report traces omit error metadata. |
| **passed** | executionAudits normalizes retained incident fields without guessing legacy exception types or dates | 2 | Verifies that snake_case incident fields normalize to camelCase details, while legacy error text yields no guessed detail. |
| **passed** | executionAudits distinguishes a persisted request from confirmed cancellation, including compact events | 2 | Verifies that a requested cancellation stays 'cancelling' until a terminal cancelled reason/state, even via compact events. |
| **passed** | executionAudits does not offer audit cancellation for architecture pipelines or direct executions | 1 | Verifies that Analysis evaluationType and direct executions without evaluation/context get canCancel false. |
| **passed** | executionAudits renders live invocations before a report and reconciles final receipts by invocation id | 6 | Verifies that live invocations render before a report with root configuration only, then reconcile by invocation ID to final receipt. |
| **passed** | executionAudits reuses one row per agent for repeated coordinator and investigator invocations | 4 | Verifies that repeated invocations reuse one row per agent (latest wins), keeping progress counts and orphan handling correct. |
| **passed** | executionAudits uses start time rather than callback order and reconnects retained children to the current coordinator | 3 | Verifies that latest-by-start-time coordinator wins over callback order and retained children are reconnected to it. |
| **passed** | executionAudits places a joint audit manager in maintainability before the report (catalog loaded: false) | 2 | Verifies that before any report, a joint manager sits in maintainability (security unknown/empty) when catalog is not loaded. |
| **passed** | executionAudits places a joint audit manager in maintainability before the report (catalog loaded: true) | 1 | Verifies that before any report, a joint manager sits in maintainability (security unknown/empty) when catalog is loaded. |
| **passed** | executionAudits keeps joint audit roots and descendants in their own attributes after completion (catalog loaded: false) | 2 | Verifies that after completion, joint roots and descendants stay split by attribute when catalog is not loaded. |
| **passed** | executionAudits keeps joint audit roots and descendants in their own attributes after completion (catalog loaded: true) | 1 | Verifies that after completion, joint roots and descendants stay split by attribute when catalog is loaded. |
| **passed** | executionAudits shows real report invocations with their own outcomes, not duplicate backend totals | 5 | Verifies that real report invocations show their own outcomes and tokens, not duplicated backend totals, in a partial audit with report. |
| **passed** | executionAudits groups project stages by evaluation without merging different evaluations or direct runs | 36 | Verifies that project-stage executions group by evaluationId, keeping different evaluations and direct project-less runs separate. |
| **passed** | executionAudits keeps malformed output visible as a run and does not turn failed evaluation into success | 2 | Verifies that malformed JSON output still yields a failed, report-less run preserving its error, and empty state maps to unknown. |

##### audit-monitor/ExecutionError.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | indicates audit and agent errors and reveals each message only on demand | 1717 | Verifies that audit and agent error indicators are visible and each message/metadata dialog appears only via its View error control. |
| **passed** | does not offer error controls without a recorded message | 69 | Verifies that with no error message/detail, no View error control is offered but the error indicator still shows. |
| **passed** | propagates a message-less child failure through collapsed ancestors without changing their states | 734 | Verifies that a message-less failed child marks audit and ancestors with error icons while their states stay completed/partial and no control appears. |
| **passed** | shows unknown incident fields for legacy messages rather than inferring dates or exception types | 273 | Verifies that a legacy error dialog shows 'Not recorded' for date/type, audit identity as affected, and withheld message without a time element. |
| **passed** | identifies the actual child when a parent forwards an incident and supports metadata-only errors | 505 | Verifies that a forwarded incident names the actual child agent/invocation (not the parent) in the dialog, including metadata-only errors. |
| **passed** | does not crash on an invalid incident date and traps focus within the modal | 328 | Verifies that an invalid incident date shows 'Not recorded' without crashing and dialog Tab cycles focus within the modal. |

##### audit-monitor/LiveAuditMonitor.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | drives the shared drawer with live rows, preserves direct executions and updates finished status | 2236 | Verifies that LiveAuditMonitor drives the shared drawer with live/direct rows, hides cancel/links for direct runs, and reflects a later failed rerender. |

##### audit-monitor/PublicErrorSecurity.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | hides an unverifiable historical error without receiving any credential configuration: sk-proj-fake-key-only-for-tests | 819 | Verifies that an unverifiable historical error with a fake API key shows only the hidden message and the key never reaches the DOM. |
| **passed** | hides an unverifiable historical error without receiving any credential configuration: password=fake-password-731 | 127 | Verifies that an unverifiable historical error with a fake password shows only the hidden message and the password never reaches the DOM. |
| **passed** | hides an unverifiable historical error without receiving any credential configuration: Authorization: Bearer fake-bearer-942 | 123 | Verifies that an unverifiable historical error with a fake bearer token shows only the hidden message and the token never reaches the DOM. |
| **passed** | hides an unverifiable historical error without receiving any credential configuration: https://fake-user:fake-pass@provider.invalid?api_key=fake-query-315 | 173 | Verifies that an unverifiable historical error with a fake credentialed URL shows only the hidden message and the URL never reaches the DOM. |
| **passed** | reconstructs structured messages even when a callback claims a safe error code: sk-proj-fake-key-only-for-tests | 187 | Verifies that a structured message containing a fake API key is replaced by the safe public message for its code, without rendering the key. |
| **passed** | reconstructs structured messages even when a callback claims a safe error code: password=fake-password-731 | 113 | Verifies that a structured message containing a fake password is replaced by the safe public message for its code, without rendering it. |
| **passed** | reconstructs structured messages even when a callback claims a safe error code: Authorization: Bearer fake-bearer-942 | 125 | Verifies that a structured message containing a fake bearer token is replaced by the safe public message for its code, without rendering it. |
| **passed** | reconstructs structured messages even when a callback claims a safe error code: https://fake-user:fake-pass@provider.invalid?api_key=fake-query-315 | 120 | Verifies that a structured message containing a fake credentialed URL is replaced by the safe public message for its code, without rendering it. |

##### audit-monitor/useExpansion.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | persists toggles through the storage service and restores them on remount | 132 | Verifies that toggling expansion writes via the storage service under the path key and restores on remount. |
| **passed** | isolates audits, pipelines and parent branches even when the mounted view changes identity | 21 | Verifies that expansion is isolated per audit, pipeline, and parent branch path even as the hook path changes. |
| **passed** | honors defaults and ignores malformed or non-boolean saved values | 32 | Verifies that the caller default is honored and malformed or non-boolean saved values are ignored. |
| **passed** | keeps toggles usable when browser storage is unavailable | 5 | Verifies that toggling still flips in-memory state when storage get/set throws. |

#### features (47 archivos · 389 tests)

##### features/architectureContextApi.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | architecture context launch identifies model/credential configuration rejection without displaying backend/provider details | 27 | Verifies that a 422 missing model/credential preflight rejection surfaces as a configuration error without backend details. |
| **passed** | architecture context launch does not call other 422 responses a credential problem | 3 | Verifies that a non-credential 422 preflight response is not labelled a credential problem and stays a client-sourced error. |
| **passed** | architecture context launch keeps the preflight token out of query parameters and sends it with the bound project target | 18 | Verifies that the preflight token is sent in the start request body with the bound project and never in query parameters. |

##### features/ArchitectureContextCard.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ArchitectureContextCard completes evaluated documentary gaps without claiming sufficient documentation and shows their rationale | 1326 | Verifies that an evaluated coverage gap counts as reviewed (7/7) while still showing its insufficiency rationale. |
| **passed** | ArchitectureContextCard does not promote failed, historical partial or unevaluated categories | 3 | Verifies that failed, partial, or unevaluated coverage categories are not promoted to covered. |
| **passed** | ArchitectureContextCard renders coverage in canonical order and claim details without counters | 1367 | Verifies that coverage renders in canonical order with counts, claim details, documents, issues, and validation errors. |
| **passed** | ArchitectureContextCard fills the coverage bar with partial areas in yellow | 193 | Verifies that the coverage bar fills 14% in the partial style when a category is only partially covered. |
| **passed** | ArchitectureContextCard shows the version loading indicator in the card and hides context content | 19 | Verifies that versionLoading shows a spinner and message in the card while hiding all context content. |
| **passed** | ArchitectureContextCard shows the applying indicator in the card | 16 | Verifies that versionApplying shows the applying message and spinner inside the card. |
| **passed** | ArchitectureContextCard opens category sources on card selection and closes the modal | 856 | Verifies that selecting a category opens its sources modal and that Close dismisses it. |
| **passed** | ArchitectureContextCard opens an evidence in the same modal and returns to the preserved list | 1666 | Verifies that opening an evidence inside the modal shows its excerpt and Back restores the preserved source list. |
| **passed** | ArchitectureContextCard filters knowledge items and navigates from knowledge detail to evidence viewer and back | 1862 | Verifies that knowledge items filter by category and navigate detail-to-evidence and back with state preserved. |
| **passed** | ArchitectureContextCard shows an empty evidence state for a category without sources | 395 | Verifies that a category without sources shows an empty evidence message in its modal. |

##### features/AuditAgentEvidence.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | includes every invocation of the recorded investigator, not URL identity or other agents | 1335 | Verifies that all invocations of the recorded investigator appear, excluding URL identity, other agents, and unattributed records. |
| **passed** | selects real evidence in the viewer without requesting additional data | 600 | Verifies that selecting another stored evidence shows it in the viewer without requesting additional data. |
| **passed** | does not request or display final report artifacts while the audit is running | 56 | Verifies that while the audit runs no final report section is requested or displayed. |
| **passed** | shows published evidence before the audit finishes without generating a report | 150 | Verifies that partial published evidence is shown while running, labelled partial, without generating a report. |
| **passed** | switches to persisted report evidence when the live endpoint observes completion | 189 | Verifies that observing completion switches from published evidence to persisted report evidence. |
| **passed** | does not request an unavailable report | 44 | Verifies that an unavailable report is never requested and an explanatory message is shown instead. |
| **passed** | distinguishes missing traceability, empty evidence and unavailable inventory (0) | 53 | Verifies that an empty evidence inventory shows the no-evidence-registered message for the agent. |
| **passed** | distinguishes missing traceability, empty evidence and unavailable inventory (1) | 66 | Verifies that an execution absent from traceability shows the not-recorded-in-traceability message. |
| **passed** | distinguishes missing traceability, empty evidence and unavailable inventory (2) | 45 | Verifies that a null report shows the unavailable-evidence-inventory message. |
| **passed** | distinguishes missing traceability, empty evidence and unavailable inventory (3) | 37 | Verifies that a report without an evidence inventory shows the unavailable-inventory message. |
| **passed** | retains an explicit empty state when no historical content is recorded | 101 | Verifies that evidence recorded without content keeps an explicit empty state and no invented line range. |
| **passed** | retries section failures independently | 175 | Verifies that a failed evidence-section load can be retried independently and then displays the evidence. |
| **passed** | retries metadata failures before requesting evidence | 177 | Verifies that a metadata failure is retried before any evidence section is requested. |
| **passed** | keeps all investigator evidence when switching between its invocations without refetching | 141 | Verifies that switching between an investigator's invocations keeps all its evidence without refetching. |
| **passed** | finds earlier evidence even when the selected latest invocation produced none | 4 | Verifies that earlier-invocation evidence is found when the selected latest invocation produced none. |
| **passed** | replaces the list when selecting a different investigator | 169 | Verifies that selecting a different investigator replaces the evidence list with that agent's records. |
| **passed** | uses a recorded live identity when the latest invocation is absent from the report | 2 | Verifies that a recorded live agent identity resolves earlier evidence when the latest invocation is absent. |
| **passed** | ignores malformed inventory entries without inventing provenance or locations | 1 | Verifies that malformed inventory entries are ignored without inventing provenance or source locations. |
| **passed** | aborts an obsolete section request and never replaces the newly selected audit with its data | 252 | Verifies that an obsolete section request is aborted and never replaces the newly selected audit's data. |

##### features/AuditAttributeSummary.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | audit attribute summary groups active investigators under their subcharacteristic titles without descriptions or controls | 766 | Verifies that active investigators group under subcharacteristic headings with no descriptions or controls. |
| **passed** | audit attribute summary reflects the selected scope and translates its titles | 98 | Verifies that the summary reflects the selected scope and translates its titles into Spanish. |
| **passed** | audit attribute summary uses registered child names, excluding unavailable components | 24 | Verifies that registered child display names are used and unavailable components are excluded. |
| **passed** | audit attribute summary does not invent a summary while loading or on failure and offers retry | 250 | Verifies that loading shows no summary and failure shows unavailable with a working Retry button. |

##### features/AuditChronologyTab.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | shows real events with catalog names, parent paths and the event's own state and time | 1489 | Verifies that real events show catalog names, parent paths, and each event's own state and time. |
| **passed** | loads only when the tab is opened and refreshes from the beginning | 409 | Verifies that events load only after opening the tab and that Refresh reloads them from the start. |
| **passed** | offers retry on failure instead of presenting an empty or successful history | 282 | Verifies that a load failure offers Retry instead of an empty or successful history, hiding the raw error. |
| **passed** | shows an honest empty state for older audits and supports English | 149 | Verifies that an audit without recorded events shows an honest English empty state noting no backfill. |
| **passed** | builds paths without mixing audits and handles cycles | 2 | Verifies that invocation paths do not mix audits and resolve parents correctly across runs. |
| **passed** | uses incident-style pagination above and below with synchronized page sizes | 731 | Verifies that pagination appears above and below with synchronized page sizes and navigation. |
| **passed** | orders the entire history before pagination and resets the page without refetching | 617 | Verifies that the full history is ordered before pagination and reordering resets the page without refetching. |
| **passed** | aborts history requests when leaving the tab | 140 | Verifies that leaving the chronology tab aborts its pending history request. |
| **passed** | groups consecutive same-path events with different timestamps into a time interval | 247 | Verifies that consecutive same-path events group into one interval showing both timestamps and ordered articles. |
| **passed** | never merges a route across intervening routes, even at the same timestamp | 703 | Verifies that routes are never merged across intervening routes, even when timestamps coincide. |
| **passed** | opens event details in the shared modal, traps focus and closes with Escape | 805 | Verifies that event details open in a focus-trapped modal closed by Escape or Close, restoring row focus. |
| **passed** | shows unrecorded duration rather than assuming zero in the event modal | 258 | Verifies that the event modal shows unrecorded duration instead of assuming zero seconds. |
| **passed** | polls active history, reads late events after completion, then keeps the final history without polling | 133 | Verifies that active history polls, catches late events after completion, then stops polling keeping final history. |
| **passed** | retains the visible history on polling failures, recovers and stops requests when the tab is hidden | 82 | Verifies that polling failures retain visible history, recover later, and stop with no requests once hidden. |
| **passed** | keeps an existing route mounted when newer events have lexically smaller IDs | 73 | Verifies that an expanded route stays mounted and open when newer events arrive with smaller IDs. |
| **passed** | reveals a route's events in batches of 20 and resets the batch when changing order | 1971 | Verifies that a route reveals events in batches of 20 and resets to the first batch when order changes. |

##### features/AuditConfigurationDetails.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | audit configuration history loads the saved revision and participants on demand without exposing editable settings | 1285 | Verifies that the saved revision and participants load on demand read-only, without editable controls. |
| **passed** | audit configuration history does not invent configurations for historical runs | 30 | Verifies that historical runs without a saved configuration get no invented configuration and no request. |
| **passed** | audit configuration history allows retrying a failed history request | 269 | Verifies that a failed configuration-history request shows an alert and Retry then loads the saved branch. |

##### features/AuditEvidenceBrowser.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | displays stored file content and highlights the recorded range without fetching anything | 913 | Verifies that stored file content displays read-only with original numbering and the recorded range highlighted. |
| **passed** | selects stored symbol excerpts with original numbering and the matching language | 761 | Verifies that stored symbol excerpts select with original numbering, matching language, and update on new content. |
| **passed** | does not retain the previous evidence content when selecting a record without content | 282 | Verifies that selecting a content-less record clears previous content and shows the missing-content message. |
| **passed** | keeps unsupported evidence kinds explicit instead of labelling them as code files | 217 | Verifies that unsupported evidence kinds stay explicitly labelled instead of being called code files. |
| **passed** | does not invent source positions when the content cannot be mapped reliably | 83 | Verifies that unmappable content shows local numbering without inventing source positions or highlights. |
| **passed** | preserves an explicitly empty source file instead of treating it as missing content | 42 | Verifies that an explicitly empty source file renders an empty viewer instead of a missing-content message. |
| **passed** | does not mark an invalid or out-of-bounds source range | 1 | Verifies that invalid or out-of-bounds source ranges produce no highlighted range. |
| **passed** | initially selects evidence with code instead of the first metadata-only record | 142 | Verifies that the initially selected evidence is the first containing code, not a metadata-only record. |
| **passed** | keeps the read-only viewer visible even when no record includes source content | 54 | Verifies that the read-only viewer stays visible with a missing-content note when no record has source. |
| **passed** | independently collapses metadata without hiding the evidence or viewer and preserves it on updates | 802 | Verifies that metadata collapses independently, preserving state on updates without hiding evidence or viewer. |

##### features/AuditEvidenceCode.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | automatically loads the selected complete file through the Files endpoint and marks evidence lines | 1063 | Verifies that the complete file auto-loads via the Files endpoint and marks the evidence lines. |
| **passed** | keeps recorded evidence and allows retrying when the checkout file cannot be read | 444 | Verifies that an unreadable checkout file keeps the recorded excerpt and Retry then loads the full file. |
| **passed** | does not display a late file response after selecting a different evidence source | 374 | Verifies that a late response for a previously selected source is never displayed over the new selection. |
| **passed** | reuses a loaded file when another evidence points to the same source and updates the marked range | 492 | Verifies that another evidence for the same loaded source reuses it and updates the marked range. |
| **passed** | does not duplicate an in-flight read when selecting another evidence for the same path | 431 | Verifies that selecting another evidence for the same path reuses the in-flight read without duplicating it. |
| **passed** | retains the viewport frame while loading and smoothly replaces its content | 220 | Verifies that the viewport frame is retained while loading and its content is replaced in place. |
| **passed** | does not reread the selected file on evidence polling updates or StrictMode effects | 200 | Verifies that polling-style updates and StrictMode effects do not reread the selected file. |
| **passed** | does not attempt repository access for URI or absolute evidence sources | 157 | Verifies that URI evidence sources get no repository access attempt and show an invalid-source message. |
| **passed** | does not turn an invalid source into a file request: ../secret | 2 | Verifies that a parent-traversal source ('../secret') is rejected and never becomes a file request. |
| **passed** | does not turn an invalid source into a file request: /absolute/file.ts | 1 | Verifies that an absolute-path source is rejected and never becomes a file request. |
| **passed** | does not turn an invalid source into a file request: C:\workspace\file.ts | 1 | Verifies that a Windows absolute-path source is rejected and never becomes a file request. |
| **passed** | does not turn an invalid source into a file request: https://scanner/result | 0 | Verifies that a URL source is rejected and never becomes a file request. |
| **passed** | does not turn an invalid source into a file request: .git/config | 3 | Verifies that a '.git/config' source is rejected and never becomes a file request. |
| **passed** | does not turn an invalid source into a file request: src//file.ts | 1 | Verifies that a double-slash source path is rejected and never becomes a file request. |
| **passed** | does not turn an invalid source into a file request: src/./file.ts | 1 | Verifies that a dot-segment source path is rejected and never becomes a file request. |
| **passed** | normalizes repository-prefixed relative paths like the Files section | 6 | Verifies that repository-prefixed paths normalize to repository-relative paths like the Files section. |

##### features/AuditEvidenceHistory.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | keeps recorded symbols in a compact dropdown with their type and source location | 957 | Verifies that recorded symbols appear in a compact dropdown with type and location and select without fetching. |
| **passed** | never loads current files or exposes content when the audit commit cannot match: later-commit | 139 | Verifies that a mismatched later audit commit never loads current files or exposes recorded content. |
| **passed** | never loads current files or exposes content when the audit commit cannot match: null | 117 | Verifies that a null audit commit never loads current files or exposes recorded content. |
| **passed** | never loads current files or exposes content when the audit commit cannot match:  | 109 | Verifies that an empty audit commit never loads current files or exposes recorded content. |
| **passed** | hides explicitly unverified evidence even if its declared commit matches | 46 | Verifies that explicitly unverified evidence stays hidden even when its declared commit matches. |
| **passed** | opens only findings that reference the selected evidence, including multiple links | 408 | Verifies that only findings referencing the selected evidence open, including multi-link findings. |
| **passed** | does not invent symbol metadata when records are missing or contradictory | 112 | Verifies that missing or contradictory symbol records show 'Not recorded' instead of invented metadata. |
| **passed** | scrolls internally and changes highlighting without remounting or requesting source files | 463 | Verifies that symbol selection scrolls internally and re-highlights without remounting or fetching files. |
| **passed** | allows selecting unavailable symbols without highlighting unrelated evidence lines | 463 | Verifies that unavailable symbols stay selectable with an unresolved-location note and no unrelated highlighting. |
| **passed** | resets symbol selection when another evidence reuses the same source file | 338 | Verifies that symbol selection resets when switching to another evidence reusing the same source. |
| **passed** | highlights only the recorded portion when a symbol extends beyond the excerpt | 149 | Verifies that a symbol extending beyond the excerpt highlights only the recorded portion. |

##### features/AuditEvidencePreview.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | selects file, symbol and fragment examples in a read-only highlighted viewer without requests | 1704 | Verifies that file, symbol, and fragment examples select in a highlighted read-only viewer without requests. |
| **passed** | supports keyboard selection and translates the mockup into Spanish | 340 | Verifies that keyboard Enter selects an example and the mockup translates into Spanish. |

##### features/AuditEvidenceSource.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | automatically loads audited full source even when evidence has no content, marks source lines and navigates symbols | 2226 | Verifies that audited full source auto-loads without recorded content, marks lines, and navigates symbols. |
| **passed** | reuses an in-flight historical read for another evidence at the same normalized path | 667 | Verifies that another evidence at the same path reuses the in-flight historical read without a second request. |
| **passed** | retains a valid recorded excerpt on historical read failure and supports retry without requesting current files | 619 | Verifies that historical-read failure retains the recorded excerpt and Retry reloads only audited files. |
| **passed** | rejects a response for a different commit and ignores an obsolete audit response | 253 | Verifies that responses for another commit or obsolete audit are rejected and the old request aborted. |
| **passed** | shows the historical file but never applies evidence ranges explicitly attributed to another version | 317 | Verifies that the historical file shows but ranges attributed to another version are never highlighted. |
| **passed** | resolves report reference labels and navigates symbols despite an invalid evidence range | 441 | Verifies that reference-label symbols navigate and highlight despite an invalid recorded evidence range. |

##### features/auditEvidenceSymbols.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | uses audit-wide symbol metadata and resolves file IDs without adding other agents' evidence | 19 | Verifies that audit-wide symbol metadata resolves file IDs while other agents' evidence stays excluded. |
| **passed** | reads explicit canonical reference-label coordinates, without guessing symbol kinds | 2 | Verifies that canonical reference-label coordinates resolve name, source, and lines without guessing the kind. |
| **passed** | reads structured symbol metadata retained as tool results | 2 | Verifies that structured symbol metadata retained in tool results resolves name, kind, source, and lines. |
| **passed** | does not invent coordinates for an unresolved label: Service.run | 2 | Verifies that a bare-name reference label yields no invented coordinates or source. |
| **passed** | does not invent coordinates for an unresolved label: Service.run — src/service.ts | 2 | Verifies that a reference label without a line range yields no invented coordinates. |
| **passed** | does not invent coordinates for an unresolved label: Service.run — src/service.ts:22–20 | 1 | Verifies that a reversed-range reference label yields no invented coordinates or source. |
| **passed** | does not invent coordinates for an unresolved label: Service.run — https://example.test:20–22 | 1 | Verifies that a URL reference label yields no invented coordinates or source. |
| **passed** | does not use reference labels to override conflicting structured declarations | 1 | Verifies that reference labels never override conflicting structured symbol declarations. |

##### features/auditReadiness.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | audit readiness checks only selected roots and accepts model access that will be verified on start | 7 | Verifies that readiness checks only selected roots and accepts model access to be verified at start. |
| **passed** | audit readiness reports missing, unavailable, unconfigured and failed model access | 4 | Verifies that missing, unavailable, unconfigured, and failed model access each report their specific reason. |
| **passed** | audit readiness resolves inherited model ownership without requiring models for deterministic participants | 1 | Verifies that inherited model ownership passes and deterministic participants need no model. |

##### features/ExecutionEventDescription.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | keeps the row compact with three priority metrics and no inline disclosure | 731 | Verifies that the compact row shows three priority metrics with no inline disclosure or extra metrics. |
| **passed** | explains provider recovery and includes only allowlisted recorded metrics in detailed mode | 113 | Verifies that detailed mode explains provider recovery and shows only allowlisted metrics, hiding private ones. |
| **passed** | uses catalog names and translates phases and publication types | 3 | Verifies that catalog names replace agent IDs and phase/publication titles translate correctly. |
| **passed** | preserves unknown identifiers without inventing information | 63 | Verifies that unknown event types preserve their identifier with an explicit no-description note. |

##### features/executionEventsApi.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | fetches all pages, sorts by occurrence (not reception), and preserves repeated actions | 65 | Verifies that all pages are fetched and events sorted by occurrence with the offset/limit pagination calls. |
| **passed** | rejects incomplete pagination and aborted responses | 9 | Verifies that incomplete pagination and aborted signals reject instead of returning partial events. |

##### features/functionalAuditUi.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | keeps requirements-based mode explicitly hidden without removing its identity | 3 | Verifies that requirements-based mode stays explicitly hidden while keeping its distinct identity. |
| **passed** | filters stale LLM drafts and can clear a visible limit without deleting hidden configuration | 3 | Verifies that stale LLM drafts filter out and clearing a visible limit preserves hidden configuration values. |

##### features/github.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | githubRepoUrl builds the public repository url | 8 | Verifies that githubRepoUrl builds https://github.com/acme/Demo from owner and repository. |
| **passed** | githubRepoUrl encodes unsafe characters | 1 | Verifies that githubRepoUrl URL-encodes spaces and ampersands in owner and repository segments. |

##### features/graphAdapter.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | architecture graph adapter reads the real Graphify JSON shape and preserves original data | 54 | Verifies that the real Graphify shape indexes with original raw data and module/class/function counts preserved. |
| **passed** | architecture graph adapter preserves IDs and never invents relations | 3 | Verifies that node and relation IDs are preserved exactly and no relations are invented. |
| **passed** | architecture graph adapter builds module hierarchy and synthetic modules for missing file nodes | 3 | Verifies that module hierarchy assigns nodes to modules, creating synthetic modules for missing files. |
| **passed** | architecture graph adapter aggregates module dependencies with traceability to original relations | 3 | Verifies that module dependencies aggregate with weight equal to their traced original relation IDs. |
| **passed** | architecture graph adapter maps module edges to active directory groups at different depths (System Overview) | 2 | Verifies that module edges map onto directory groups at depths 1 and 2 while retaining relation traceability. |
| **passed** | architecture graph adapter computes incoming/outgoing module degrees from dependency relations | 2 | Verifies that incoming and outgoing module degrees are computed from dependency relations. |
| **passed** | architecture graph adapter groups modules by directories (structural) and communities (computed) when available | 1 | Verifies that modules group by directory and by community when available, covering every module once. |
| **passed** | architecture graph adapter traverses impact with configurable depth and separates directions | 2 | Verifies that impact traversal respects configurable depth and reports observed directional hits. |
| **passed** | architecture graph adapter handles isolated nodes and incomplete data | 2 | Verifies that isolated nodes and incomplete links are tolerated without inventing relations. |
| **passed** | architecture graph adapter detects cycles and accepts graphs with cycles | 3 | Verifies that cycles are detected and cyclic graphs still build module edges. |
| **passed** | architecture graph adapter rejects payloads that are not graph artifacts | 3 | Verifies that empty or null payloads are rejected as invalid structural graphs. |
| **passed** | architecture graph adapter keeps moduleIdFor compatible with Graphify-style IDs | 0 | Verifies that moduleIdFor produces Graphify-style IDs from file paths. |

##### features/PipelineResult.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | PipelineRunStatus shows the run and its failure error | 194 | Verifies that PipelineRunStatus shows the failed run while withholding unverified error details. |
| **passed** | parseOrientationResult parses the orientation verdict dropping empty entries | 6 | Verifies that parseOrientationResult parses type, purpose, components, and starting points dropping empty entries. |
| **passed** | parseOrientationResult rejects malformed payloads and missing orientation | 2 | Verifies that parseOrientationResult returns null for malformed payloads or missing orientation. |
| **passed** | parseProjectArchitectureResult parses units, connections, classification and diagram shape | 7 | Verifies that parseProjectArchitectureResult parses units, connections, pattern, deviations, infrastructure, and diagram shape. |
| **passed** | parseProjectArchitectureResult parses the merged pipeline mermaid and ignores malformed diagram payloads | 3 | Verifies that merged pipeline mermaid parses while malformed or blank diagram payloads are ignored. |
| **passed** | parseProjectArchitectureResult rejects malformed payloads and missing reports | 1 | Verifies that parseProjectArchitectureResult returns null for malformed payloads or missing reports. |
| **passed** | parseSemanticValidationResult parses verdict, findings and corrections | 3 | Verifies that parseSemanticValidationResult parses verdict, findings, and their corrections. |
| **passed** | parseSemanticValidationResult rejects unknown verdicts and malformed payloads | 2 | Verifies that parseSemanticValidationResult returns null for unknown verdicts or malformed payloads. |
| **passed** | OrientationResultView renders type, purpose, components and starting points | 90 | Verifies that OrientationResultView renders type, purpose, components, starting points, and uncertainties. |
| **passed** | ProjectArchitectureResultView localizes only the fallback diagram title | 617 | Verifies that only the fallback diagram title localizes, with the region name translating to Spanish. |
| **passed** | ProjectArchitectureResultView renders independent diagram views with external color legends and deviation details | 269 | Verifies that independent diagram views render with external color legends and deviation details each. |
| **passed** | ProjectArchitectureResultView shows the developed explanation, independent findings and pattern contrast | 178 | Verifies that the view shows the explanation, relationship coverage, supporting findings, and pattern contrast. |
| **passed** | ProjectArchitectureResultView renders units, connections, pattern and diagram shape | 85 | Verifies that ProjectArchitectureResultView renders units, connections, pattern, deviations, infrastructure, and shape. |
| **passed** | ProjectArchitectureResultView renders the merged mermaid diagram instead of the shape footnote | 45 | Verifies that the merged mermaid diagram renders instead of the diagram shape footnote. |
| **passed** | SemanticValidationResultView renders verdict, findings and corrections | 22 | Verifies that SemanticValidationResultView renders verdict, findings with reasons, and proposed corrections. |
| **passed** | parseStageStatus explains failed runs without a report | 2 | Verifies that parseStageStatus explains failed report-less runs with issues and limitations, dropping empty ones. |
| **passed** | parseStageStatus rejects payloads without a completion status | 1 | Verifies that parseStageStatus returns null when no completion status is present. |
| **passed** | StageStatusView renders issues and limitations with a bare-status fallback | 28 | Verifies that StageStatusView renders stage issues and limitations with the safe withheld-error fallback text. |
| **passed** | StageStatusView falls back to the run status when nothing parses | 15 | Verifies that StageStatusView falls back to the run status when no stage result parses. |

##### features/ProjectCard.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectCard shows the HTTPS protocol badge | 295 | Verifies that an HTTPS project shows the HTTPS protocol badge. |
| **passed** | ProjectCard shows the SSH protocol badge | 45 | Verifies that an SSH project shows the SSH protocol badge. |
| **passed** | ProjectCard gates Inspect and the title link on status READY | 586 | Verifies that a READY project enables both Inspect and the title link. |
| **passed** | ProjectCard gates Inspect and the title link on status QUEUED | 100 | Verifies that a QUEUED project disables both Inspect and the title link. |
| **passed** | ProjectCard gates Inspect and the title link on status SYNCING | 86 | Verifies that a SYNCING project disables both Inspect and the title link. |
| **passed** | ProjectCard toggles the pin with pressed state and handler | 254 | Verifies that clicking Pin calls the handler with the project id and pressed state reflects pinning. |
| **passed** | ProjectCard keeps the pin enabled for non-ready projects | 53 | Verifies that the pin control stays enabled even for a non-ready QUEUED project. |
| **passed** | ProjectCard links to the GitHub repository in a new tab | 49 | Verifies that the GitHub link points to the repository in a new tab with noreferrer. |

##### features/ProjectList.i18n.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectList in Spanish translates the listing chrome while keeping repository names intact | 1216 | Verifies that Spanish translates the listing chrome and card controls while repository names stay intact. |
| **passed** | ProjectList in Spanish translates the empty state | 91 | Verifies that the empty state translates into Spanish with a zero registered-projects count. |
| **passed** | ProjectList in Spanish translates the load error | 75 | Verifies that a load failure shows the translated Spanish load-error message. |

##### features/ProjectList.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectList shows the registered count and every project | 721 | Verifies that the list shows the registered count and every loaded project. |
| **passed** | ProjectList narrows by search text | 1134 | Verifies that typing search text narrows the list to matching repository names. |
| **passed** | ProjectList sorts by registration date | 334 | Verifies that projects sort by registration date and the Date tab reverses the order. |
| **passed** | ProjectList shows skeletons while loading | 47 | Verifies that three skeleton cards display while projects are loading. |
| **passed** | ProjectList sorts alphabetically and flips direction | 432 | Verifies that alphabetical sorting flips direction with the sort-direction button. |
| **passed** | ProjectList filters by status tab | 202 | Verifies that the status tab filters the list to projects of that status. |
| **passed** | ProjectList shows the empty state when none match | 44 | Verifies that an empty project list shows the 'No projects yet' empty state. |
| **passed** | ProjectList shows a load error instead of the empty state | 34 | Verifies that a load failure shows the load error instead of the empty state. |
| **passed** | ProjectList pins a project above the sorted rest from its card | 170 | Verifies that pinning from a card moves that project above the sorted rest and persists the pin. |
| **passed** | ProjectList paginates ten projects per page | 702 | Verifies that the list paginates ten projects per page with a next-page control. |

##### features/projectPins.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | projectPins starts empty without stored pins | 9 | Verifies that loadPinnedProjects returns an empty list when nothing is stored. |
| **passed** | projectPins roundtrips pinned ids | 3 | Verifies that saved pinned ids roundtrip through localStorage unchanged. |
| **passed** | projectPins ignores non-array payloads | 1 | Verifies that a non-array stored payload is ignored and loads as an empty list. |
| **passed** | projectPins keeps only integer ids | 1 | Verifies that only integer ids survive loading, dropping strings, floats, and nulls. |
| **passed** | projectPins falls back on corrupt json | 1 | Verifies that corrupt stored JSON falls back to an empty pinned list. |

##### features/projectPipeline.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project pipeline blocks before graph extraction when context model access is missing | 19 | Verifies that missing context model access blocks the pipeline before any graph extraction or context start. |
| **passed** | project pipeline preflights before the graph, then runs context after graph completion using the preflight token | 17 | Verifies that preflight precedes the graph and context starts only after graph completion using the preflight token. |
| **passed** | project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Completed","result":null} | 5 | Verifies that a null architecture-context result stops the pipeline without running the next step. |
| **passed** | project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"failed\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} | 2 | Verifies that a failed context execution_status stops the pipeline without running the next step. |
| **passed** | project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb\"}}"} | 2 | Verifies that a context output for a different commit stops the pipeline without running the next step. |
| **passed** | project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Failed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} | 1 | Verifies that a Failed context execution stops the pipeline without running the next step. |
| **passed** | project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture","evaluationId":10,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} | 2 | Verifies that a context result from the wrong agent type stops the pipeline without running the next step. |
| **passed** | project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":null,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} | 2 | Verifies that a context execution without an evaluation id stops the pipeline without running the next step. |
| **passed** | project pipeline aborts architecture-context tracking without another poll or subsequent step | 5 | Verifies that aborting architecture-context tracking stops polling and never runs a subsequent step. |
| **passed** | project pipeline passes results in order using a fixed revision, without starting later steps early | 5 | Verifies that steps pass results in order under a fixed revision and later steps never start early. |
| **passed** | project pipeline stops on errors and rejects duplicate step IDs before any work | 4 | Verifies that a step error stops the pipeline and duplicate step IDs are rejected before any work. |
| **passed** | project pipeline waits for a completed artifact, not the graph submission | 6 | Verifies that the pipeline waits for the completed graph artifact, not merely its submission. |
| **passed** | project pipeline reuses a saved artifact and adopts running tasks without submitting duplicates | 4 | Verifies that saved completed artifacts are reused and running tasks adopted without duplicate submissions. |
| **passed** | project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","taskId":8,"status":"Failed","phase":"extracting","graphAvailable":true,"error":null,"previousGraphTaskId":7} | 3 | Verifies that a failed graph artifact stops the pipeline without running the next step. |
| **passed** | project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","taskId":8,"status":"Succeded","phase":"completed","graphAvailable":false,"error":null} | 2 | Verifies that a completed-status artifact without an available graph stops the pipeline before the next step. |
| **passed** | project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","taskId":8,"status":"Succeded","phase":"completed","graphAvailable":true,"error":null} | 2 | Verifies that a stale graph artifact for another commit stops the pipeline without running the next step. |
| **passed** | project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","taskId":9,"status":"Succeded","phase":"completed","graphAvailable":true,"error":null} | 3 | Verifies that a replaced graph task artifact stops the pipeline without running the next step. |
| **passed** | project pipeline aborts waiting and never starts subsequent steps | 3 | Verifies that aborting while waiting for the graph prevents further polls and subsequent steps. |

##### features/ProjectRegistrationForm.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectRegistrationForm enables submit only with a url | 1324 | Verifies that Register submit stays disabled until a repository URL is typed. |
| **passed** | ProjectRegistrationForm enters loading while registering | 700 | Verifies that submitting enters the loading state while registration is in flight. |

##### features/ProjectSettingsSection.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectSettingsSection shows the danger zone with the exact repository slug and asks for it before deleting | 1731 | Verifies that deletion requires typing the exact repository slug before one DELETE request navigates home. |
| **passed** | ProjectSettingsSection keeps the user on the section when executions are still cancelling and allows a retry | 418 | Verifies that a 202 cancelling response keeps the user on the settings section with a still-running status. |
| **passed** | ProjectSettingsSection surfaces a backend refusal such as in-flight git operations | 466 | Verifies that a backend refusal for in-flight git operations surfaces in an alert. |

##### features/QualityAuditEvidenceTab.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | embeds real selected-agent evidence without navigation, filtering configured participants by actual executions | 2723 | Verifies that the tab embeds selected-agent evidence filtered to executed agents, without navigation or foreign records. |
| **passed** | retains agent selection, source content and section caches when switching tabs | 960 | Verifies that agent selection, source content, and section caches survive switching away from and back to Evidence. |
| **passed** | supports keyboard navigation and Spanish translations for the new tab and agent selector | 691 | Verifies that keyboard End/arrows/Home navigate tabs and the Evidence tab and agent selector translate to Spanish. |
| **passed** | retries configuration failures and distinguishes an audit with no executed participants | 395 | Verifies that configuration failure retries into a distinct no-executed-participants state with no selector. |
| **passed** | keeps legacy receipts usable without borrowing names or participants from today's catalog | 2 | Verifies that legacy receipts list completed historical agents by their own id without today's catalog names. |
| **passed** | shows published evidence for the selected executed agent while the audit is running | 560 | Verifies that published partial evidence shows for the selected agent while running and aborts when leaving the tab. |
| **passed** | transitions from published evidence to persisted evidence when completion is observed | 551 | Verifies that observing completion transitions published evidence to persisted evidence, keeping the agent selection. |
| **passed** | links finding evidence to the exact evidence tab selection using inventory ownership, not the detecting agent | 1456 | Verifies that finding evidence links select the exact evidence by inventory ownership, not the detecting agent. |
| **passed** | resolves a shared direct link after loading metadata and allows choosing another agent afterwards | 529 | Verifies that a shared evidence link resolves after metadata loads and another agent can then be chosen. |
| **passed** | does not substitute unrelated evidence for an unavailable or disallowed target: missing-evidence | 179 | Verifies that a missing-evidence link shows an unavailable alert instead of substituting unrelated evidence. |
| **passed** | does not substitute unrelated evidence for an unavailable or disallowed target: E-foreign | 184 | Verifies that a foreign-evidence link shows an unavailable alert instead of substituting unrelated evidence. |
| **passed** | encodes evidence identifiers as URL query values rather than route or parameter fragments | 2 | Verifies that evidence identifiers encode as query values, never as route segments or URL fragments. |
| **passed** | opens evidence links from the General Overview finding drawer and closes that drawer | 1017 | Verifies that an evidence link from the General Overview drawer opens Evidence and closes the drawer. |
| **passed** | restores exact evidence selections with browser back/forward without rereading the same source file | 1223 | Verifies that back/forward restores the exact evidence selection without rereading the same source file. |
| **passed** | distinguishes findings without evidence references instead of inventing evidence links | 494 | Verifies that a finding without evidence references shows that fact instead of invented evidence links. |

##### features/QualityAuditFindings.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | audit findings list groups findings and shows their description, severity, components and original detecting agent | 2448 | Verifies that findings group by attribute showing description, severity, and detecting agent, with details in the drawer. |
| **passed** | audit findings list does not invent missing provenance, components or severity | 271 | Verifies that missing provenance, components, and severity show 'Not recorded' instead of invented values. |
| **passed** | audit findings list does not mark the reported inconclusive validation status as verified | 37 | Verifies that an inconclusive validation status is shown without any Validation/Verified label. |
| **passed** | audit findings list does not mark the reported discarded validation status as verified | 45 | Verifies that a discarded validation status is shown without any Validation/Verified label. |
| **passed** | audit findings list does not mark the reported unreviewed validation status as verified | 43 | Verifies that an unreviewed validation status is shown without any Validation/Verified label. |
| **passed** | audit findings list does not mark the reported pending_review validation status as verified | 28 | Verifies that a pending-review validation status is shown without any Validation/Verified label. |
| **passed** | audit findings list sorts globally by severity and paginates ten findings at a time without modifying the original order | 1756 | Verifies that findings sort globally by severity, paginate ten per page, and never mutate the original order. |
| **passed** | audit findings list allows 10, 20 or 50 findings per page and resets the current page when the size changes | 2505 | Verifies that page sizes 10, 20, and 50 are offered and changing size resets to the first page. |
| **passed** | audit findings list allows ascending or descending severity, keeps unknown values last and resets the page on sort changes | 1438 | Verifies that ascending/descending severity sorts keep unknown values last and reset the page on change. |
| **passed** | audit findings list distinguishes an empty list from missing report data | 8 | Verifies that an empty findings list differs from missing report data, which shows 'Not recorded'. |
| **passed** | audit findings list opens a documentary reference in the shared evidence viewer and returns to the inspector | 574 | Verifies that a documentary reference opens in the shared evidence viewer and Back returns to the finding inspector. |

##### features/QualityAudits.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project quality audits removes manual V2 JSON input and leaves saved context resolution to the backend | 2846 | Verifies that manual V2 JSON input is absent and starting sends only project, revision, and attributes to the backend. |
| **passed** | project quality audits blocks missing context and keeps security available without silently dropping maintainability | 1501 | Verifies that missing context disables start and maintainability while security stays available when explicitly selected. |
| **passed** | project quality audits shows a loading indicator before the empty history and while refreshing | 469 | Verifies that a loading indicator replaces history before load and during refresh, hiding empty and existing rows. |
| **passed** | project quality audits stops the loading indicator on failure without showing an empty history | 61 | Verifies that a history load failure stops loading, shows an alert, and never shows the empty history. |
| **passed** | project quality audits refreshes history on confirmed cancellation events without refetching every usage update | 188 | Verifies that a confirmed cancellation refreshes history once while mere usage updates do not refetch. |
| **passed** | project quality audits shows the server's cancelling outcome instead of a successful execution label | 77 | Verifies that a server 'cancelling' audit shows 'Cancelling…' rather than a successful execution label. |
| **passed** | project quality audits shows the server's cancelled outcome instead of a successful execution label | 63 | Verifies that a server 'cancelled' audit shows 'Cancelled' rather than a successful execution label. |
| **passed** | project quality audits loads only one summary page without fetching audit details or the agent catalog | 428 | Verifies that history loads one summary page only, fetching no audit details or agent catalog. |
| **passed** | project quality audits aborts history requests when leaving the page | 24 | Verifies that leaving the page aborts the pending history page request. |
| **passed** | project quality audits orders history newest first and starts with five records per page | 855 | Verifies that history orders newest first with five per page and synchronized paging controls above and below. |
| **passed** | project quality audits allows 5 records per page and resets to the first page | 668 | Verifies that five records per page can be selected and paging resets to the first page. |
| **passed** | project quality audits allows 10 records per page and resets to the first page | 738 | Verifies that ten records per page can be selected and paging resets to the first page. |
| **passed** | project quality audits allows 15 records per page and resets to the first page | 870 | Verifies that fifteen records per page can be selected and paging resets to the first page. |
| **passed** | project quality audits allows 20 records per page and resets to the first page | 904 | Verifies that twenty records per page can be selected and paging resets to the first page. |
| **passed** | project quality audits handles the final partial page and clamps the page after history shrinks | 1269 | Verifies that the final partial page works and shrinking history clamps paging without stale page controls. |
| **passed** | project quality audits does not show paging controls for an empty history | 30 | Verifies that an empty history shows no paging controls. |
| **passed** | project quality audits still blocks starting when a running audit is outside the visible page | 265 | Verifies that a running audit outside the visible page still blocks starting a new audit. |
| **passed** | project quality audits starts audits from the configuration view without rendering history | 146 | Verifies that the configuration view starts an audit without rendering the history heading or list. |
| **passed** | project quality audits keeps history refresh and load errors available without setup controls | 141 | Verifies that history view keeps Refresh and load errors available without any setup controls. |
| **passed** | project quality audits groups the audit count with the history title and places refresh in the header | 212 | Verifies that the audit count badge sits with the history title and Refresh in the header reloads. |
| **passed** | project quality audits uses the same secondary button style for the visible history actions and keeps secondary actions in the menu | 307 | Verifies that visible history actions use the secondary style and secondary actions stay in the row menu. |
| **passed** | project quality audits blocks an unconfigured selection and allows starting after rechecking the catalog | 1038 | Verifies that an unconfigured selected agent blocks starting until rechecking the catalog enables it. |
| **passed** | project quality audits starts with only maintainability_manager ready, without requiring other agents | 152 | Verifies that starting works with only maintainability_manager ready, requiring no other agents. |
| **passed** | project quality audits starts with only security ready, without requiring other agents | 143 | Verifies that starting works with only security ready, requiring no other agents. |
| **passed** | project quality audits allows a ready selection even when all other agents are absent from the catalog | 169 | Verifies that a ready selected agent starts even when all other agents are absent from the catalog. |
| **passed** | project quality audits explains when no configured agent can be selected by default | 109 | Verifies that no configured default agent shows an explanatory message and disables Start. |
| **passed** | project quality audits rechecks readiness when no default agent was initially configured | 228 | Verifies that rechecking after no configured default enables Start once a ready agent appears. |
| **passed** | project quality audits does not start another audit while an existing audit is Waiting | 126 | Verifies that no new audit can start while an existing audit is Waiting. |
| **passed** | project quality audits does not start another audit while an existing audit is Running | 130 | Verifies that no new audit can start while an existing audit is Running. |
| **passed** | project quality audits explains the project or revision blocker | 74 | Verifies that a missing branch/commit or not-ready project shows its blocker reason and disables Start. |
| **passed** | project quality audits explains the project or revision blocker | 80 | Verifies that a missing branch/commit or not-ready project shows its blocker reason and disables Start. |
| **passed** | project quality audits configures security and exploratory time limits without exposing requirements | 3744 | Verifies that security and exploratory time limits persist per run without exposing requirements or saving global options. |
| **passed** | project quality audits only exposes exploratory limits even when a functional model is configured (false) | 3271 | Verifies that with no functional model only exploratory timeout/wall-time limits are exposed and validated. |
| **passed** | project quality audits only exposes exploratory limits even when a functional model is configured (true) | 3114 | Verifies that even with a configured functional model only exploratory timeout/wall-time limits are exposed. |
| **passed** | project quality audits blocks invalid run settings and can restore local defaults without saving global options | 1724 | Verifies that invalid run settings block Start and restoring defaults re-enables it without saving global options. |
| **passed** | project quality audits retries unavailable parameter schemas and leaves inherited settings untouched | 523 | Verifies that unavailable parameter schemas can be retried without altering inherited settings. |
| **passed** | project quality audits offers results for a finalized Completed audit without a report | 175 | Verifies that a finalized Completed audit without a report still offers its details link. |
| **passed** | project quality audits offers results for a finalized Failed audit without a report | 157 | Verifies that a finalized Failed audit without a report still offers its details link. |
| **passed** | project quality audits reuses historical selections without changing the original audit (separate views: false) | 1084 | Verifies that reusing a historical selection in the combined view leaves the original audit unchanged. |
| **passed** | project quality audits reuses historical selections without changing the original audit (separate views: true) | 871 | Verifies that reusing a historical selection in the separate-views layout leaves the original audit unchanged. |
| **passed** | project quality audits restores ready scope defaults locally without revealing the hidden LLM mode | 3231 | Verifies that restoring defaults locally re-enables ready scopes without revealing the hidden LLM mode or writing settings. |
| **passed** | project quality audits disables restoring defaults when the registered agents cannot be loaded | 439 | Verifies that Restore defaults is disabled when registered agents cannot be loaded. |
| **passed** | project quality audits keeps activation controls visible while independently collapsing enabled attribute content | 2031 | Verifies that activation checkboxes stay visible while enabled attribute content collapses and expands independently. |
| **passed** | project quality audits disables maintainability when the last subcharacteristic loses its last investigator | 1792 | Verifies that removing a subcharacteristic's last investigator disables maintainability until re-enabled. |
| **passed** | project quality audits preserves hierarchy selections across drawer closes and submits only enabled investigators | 2750 | Verifies that hierarchy selections persist across drawer closes and only enabled investigators are submitted. |
| **passed** | project quality audits keeps every attribute section visible and localizes the configuration without starting an audit | 3005 | Verifies that every attribute section stays visible, the drawer localizes to Spanish, and no audit starts. |
| **passed** | project quality audits keeps configuration sections available when all attributes are disabled | 1943 | Verifies that all configuration sections remain available with an enable-one message when every attribute is off. |
| **passed** | project quality audits relocalizes client errors but preserves server messages (client) | 89 | Verifies that client-sourced load errors relocalize into Spanish without refetching. |
| **passed** | project quality audits relocalizes client errors but preserves server messages (server) | 85 | Verifies that server-sourced load errors keep their original message when the language changes. |
| **passed** | project quality audits always starts exploratory functional adequacy (joint: false) | 2173 | Verifies that functional adequacy alone always starts as exploratory with empty requirements. |
| **passed** | project quality audits always starts exploratory functional adequacy (joint: true) | 804 | Verifies that functional adequacy in a joint start always starts as exploratory with empty requirements. |
| **passed** | project quality audits starts exploration without a functional model and never exposes requirements | 2196 | Verifies that exploration starts without a functional model and requirements are never exposed. |
| **passed** | project quality audits offers quality audits separately from Project Architecture in the Analyze menu | 140 | Verifies that the Analyze menu offers Quality audit separately, invoking only the audit action. |
| **passed** | project quality audits starts maintainability independently using the selected revision and attribute list | 2223 | Verifies that maintainability starts independently with the selected revision and attribute list. |
| **passed** | project quality audits links to dedicated results for a completed partial audit and permits downloading its report | 330 | Verifies that a completed partial audit links to dedicated results and its Word report can be downloaded. |
| **passed** | project quality audits keeps historical functional audits generic instead of relabeling them as exploratory | 181 | Verifies that historical functional audits stay generic without an exploratory relabel or extra fetches. |
| **passed** | project quality audits starts security independently with the selected revision | 822 | Verifies that security starts independently with the selected revision. |
| **passed** | project quality audits selects both attributes by default and starts them as one audit request | 227 | Verifies that maintainability and security are selected by default and start as one audit request. |
| **passed** | project quality audits keeps View Details and Reuse Configuration visible while the audit is still running | 245 | Verifies that View Details and Reuse Configuration stay visible while running, with Blackboard linked by run id. |
| **passed** | project quality audits disables the Blackboard menu action while the run id is still starting | 204 | Verifies that the Blackboard menu action is disabled while the run id is still starting. |
| **passed** | project quality audits translates history links and the exploratory label without revealing LLM mode or making requests | 1048 | Verifies that history links and the exploratory label translate to Spanish without revealing LLM mode or new requests. |
| **passed** | project quality audits filters evaluation runs by status before paginating and resets to the first page | 896 | Verifies that status filtering applies before pagination and resets to the first page. |
| **passed** | project quality audits shows an empty state when a status filter has no matching runs | 172 | Verifies that a status filter without matches shows its filtered empty state and no paging controls. |
| **passed** | project quality audits keeps the row menu keyboard accessible with the secondary actions | 500 | Verifies that the row menu opens with Enter, exposes secondary actions, and Escape closes restoring trigger focus. |

##### features/reuseAuditSelection.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | reuse audit selections copies the original selection without adding newly registered investigators or mutating history | 6 | Verifies that reuse copies the original selection exactly, ignoring new investigators and never mutating history. |
| **passed** | reuse audit selections drops unavailable investigators and incompatible techniques rather than silently replacing them | 1 | Verifies that unavailable investigators and incompatible techniques are dropped and flagged adjusted, never replaced. |

##### features/SecurityScanWorkspace.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | runs the deterministic SAST scan and offers the immutable result for download | 2944 | Verifies that running SAST shows finding detail and scanned-commit source, then offers the immutable result download. |
| **passed** | filters and paginates large result sets without changing the scan total | 1872 | Verifies that rule filtering narrows 63 candidates to the matching subset while the scan total stays 63. |

##### features/StructuralGraph.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | structural graph loads the commit artifact and exposes the legend, filters and canvas | 993 | Verifies that loading the commit artifact shows legend and canvas and requests the artifact for the project task. |
| **passed** | structural graph always shows classes and functions without losing the graph | 179 | Verifies that classes and functions always show alongside the graph canvas after loading. |
| **passed** | structural graph shows a retryable state when the artifact cannot be loaded | 340 | Verifies that a failed artifact load shows a retryable state and Retry reloads it successfully. |
| **passed** | structural graph shows architectural explorer controls and allows searching nodes | 517 | Verifies that explorer navigation and grouping controls show and searching finds the matching node. |

##### features/structuralGraphModel.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | structural graph model classifies graphify nodes from their real markers | 10 | Verifies that nodes classify as module, class, function, or other from their real Graphify markers. |
| **passed** | structural graph model builds modules, classes and functions with synthetic modules for missing files | 44 | Verifies that the model builds modules with class/function children and synthetic modules for missing files. |
| **passed** | structural graph model aggregates cross-module relations and keeps intra-module relations node to node | 5 | Verifies that cross-module relations aggregate with weights while intra-module relations stay node-to-node. |
| **passed** | structural graph model lays every node inside its module cluster and produces finite bounds | 6 | Verifies that every node lays out inside its module cluster with finite overall bounds. |
| **passed** | structural graph model rejects payloads that are not graph artifacts | 4 | Verifies that empty or null payloads are rejected as invalid structural graphs. |

##### features/useAiProviders.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useAiProviders loads the providers on mount | 126 | Verifies that providers load on mount, clearing loading with the fetched list and no error. |
| **passed** | useAiProviders reports the backend message when loading fails | 20 | Verifies that a failed provider load leaves an empty list and a generic load-error message. |
| **passed** | useAiProviders adds a model and refreshes the list | 34 | Verifies that adding a model posts it and refreshes the provider list with the new model. |
| **passed** | useAiProviders propagates backend errors without refreshing | 31 | Verifies that backend add-model errors propagate to the caller without refreshing the list. |
| **passed** | useAiProviders removes a model and refreshes the list | 17 | Verifies that removing a model deletes it and refreshes the provider list. |
| **passed** | useAiProviders adds and removes a credential refreshing each time | 15 | Verifies that adding and removing a credential each refresh the provider list, showing the masked preview. |

##### features/useAnalysis.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useAnalysis starts tracking and completes when the socket reports back | 145 | Verifies that starting tracks the validation execution and a socket completion completes it with result and configuration. |
| **passed** | useAnalysis starts a project-architecture run against its endpoint tracking validation | 15 | Verifies that a project-architecture start hits its endpoint and tracks the semantic-validation execution. |
| **passed** | useAnalysis reports a failed start with the backend message | 12 | Verifies that a failed analysis start enters error phase with the backend message and no execution. |
| **passed** | useAnalysis does nothing without a project | 13 | Verifies that starting without a project makes no request and stays idle. |
| **passed** | useAnalysis lands the result through polling when the socket stays silent | 143 | Verifies that polling lands the completed result when no WebSocket event arrives. |
| **passed** | useAnalysis reopens the last run after a reload | 83 | Verifies that the last run stored in localStorage reopens as done after reload. |
| **passed** | useAnalysis displays a stored run without requesting | 9 | Verifies that show() displays a stored run immediately without requesting it. |
| **passed** | useAnalysis tracks launched runs but not shown ones | 13 | Verifies that launched runs are tracked while shown runs are not, both ending done. |

##### features/useAnalyzedVersions.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useAnalyzedVersions stays empty without a project and without fetching | 72 | Verifies that without a project refresh fetches nothing and versions stay empty. |
| **passed** | useAnalyzedVersions loads the versions on refresh | 30 | Verifies that refresh loads the analyzed versions with no error. |
| **passed** | useAnalyzedVersions reports load failures | 23 | Verifies that a load failure reports the analyzed-versions error and leaves the list empty. |
| **passed** | useAnalyzedVersions labels versions with branch, short hash and status | 1 | Verifies that analyzedLabel formats branch, seven-character hash, and status, with '?' fallbacks. |
| **passed** | useAnalyzedVersions drops the versions when the project changes | 11 | Verifies that changing to no project drops the previously loaded versions. |

##### features/useArchitectureContext.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useArchitectureContext loads once and refetches only when the completion revision changes | 224 | Verifies that context loads once and refetches only when the completion revision changes. |
| **passed** | useArchitectureContext stays idle for an invalid commit and never fetches | 9 | Verifies that an invalid commit hash keeps the hook idle and never fetches. |
| **passed** | useArchitectureContext aborts a late response on unmount | 11 | Verifies that unmount aborts the in-flight request and a late response changes nothing. |

##### features/useArchitectureContextAvailability.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | architecture context availability fails closed during loading and ignores late responses from another version | 80 | Verifies that availability fails closed while loading and ignores late responses from another version. |
| **passed** | architecture context availability rechecks after pipeline completion and after missing context becomes available | 36 | Verifies that availability rechecks until missing context appears and rechecks again after pipeline completion. |
| **passed** | architecture context availability keeps failed or mismatched checks disabled and does not query history-only views | 70 | Verifies that mismatched availability checks fail disabled and disabled history-only views are never queried. |

##### features/useAuditEvidenceAgents.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | polls only while the running audit's evidence tab is active and retains receipts on failures | 83 | Verifies that receipts poll only while the tab is active and are retained when a poll fails. |
| **passed** | does not overlap reads and aborts obsolete audit requests | 12 | Verifies that reads never overlap and switching audit aborts the obsolete request. |
| **passed** | refreshes receipts on completion then caches final configuration across tab switches | 13 | Verifies that completion refreshes receipts once, then the final configuration is cached across tab switches. |

##### features/useProjectFile.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useProjectFile fetches nothing until a file is opened | 68 | Verifies that no file is fetched and preview stays null until a file is opened. |
| **passed** | useProjectFile loads the file content on open | 126 | Verifies that opening a file loads its content through the project file endpoint. |
| **passed** | useProjectFile ignores a stale response when opening twice | 102 | Verifies that a stale first response is ignored when opening a second file. |
| **passed** | useProjectFile surfaces backend errors without content | 75 | Verifies that backend file errors surface as the error message with no content. |
| **passed** | useProjectFile clears the preview when the project changes | 79 | Verifies that changing project clears the loaded preview and any error. |
| **passed** | useProjectFile clears the preview and invalidates in-flight loads | 15 | Verifies that clear() empties the preview and invalidates the in-flight load. |
| **passed** | useProjectFile does nothing without a project | 5 | Verifies that opening a file without a project fetches nothing. |

##### features/useProjectGraph.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useProjectGraph submits once without blocking rendering and exposes safe launch errors | 92 | Verifies that start submits once non-blocking and launch failures expose only a safe 'startError'. |
| **passed** | useProjectGraph refreshes progress on same-status WebSocket updates and restores persisted results | 242 | Verifies that same-status task updates refresh graph progress and persisted completed results restore. |
| **passed** | useProjectGraph reuses completed graphs without POST and only regenerates explicitly | 96 | Verifies that completed graphs are reused without POST and only explicit regeneration submits. |
| **passed** | useProjectGraph does not attach a late launch response to a newly selected commit | 12 | Verifies that a late launch response is not attached after the selected commit changes. |
| **passed** | useProjectGraph polls while running when no WebSocket callback is received | 22 | Verifies that the hook polls while running when no WebSocket callback arrives, reaching the failed result. |
| **passed** | useProjectGraph watches tasks launched by a pipeline even after a previous terminal result | 15 | Verifies that pipeline-launched tasks are watched even after a previous terminal result, until completion. |

##### features/useProjectPipeline.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useProjectPipeline blocks duplicate starts, keeps progress until completion and supports another run | 93 | Verifies that duplicate starts are blocked, progress persists until completion, and another run can start. |
| **passed** | useProjectPipeline exposes a safe failure and allows retry | 11 | Verifies that pipeline failure exposes a safe status without private error detail and allows retry. |
| **passed** | useProjectPipeline retains partial documentary coverage without representing it as complete | 9 | Verifies that partial documentary coverage is retained as partial while the pipeline completes. |
| **passed** | useProjectPipeline aborts on project change and unmount, ignoring late outputs | 35 | Verifies that project change and unmount abort the run and late outputs are ignored. |

##### features/useProjects.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useProjects loads every project | 227 | Verifies that all projects load with the correct total. |
| **passed** | useProjects filters by title text | 82 | Verifies that title search filters projects case-insensitively by owner/name text. |
| **passed** | useProjects filters by status with counts | 87 | Verifies that status filtering applies with correct per-status counts. |
| **passed** | useProjects reloads on refresh | 16 | Verifies that refresh reloads projects from the backend. |
| **passed** | useProjects paginates ten projects per page | 92 | Verifies that pagination shows ten projects per page across two pages. |
| **passed** | useProjects resets to the first page when the search changes | 75 | Verifies that changing the search resets pagination to the first page. |
| **passed** | useProjects lists pinned projects first regardless of the sort | 80 | Verifies that pinned projects list first under any sort and unpinning restores pure sorting. |
| **passed** | useProjects persists pins across mounts | 167 | Verifies that pins persist across hook remounts via localStorage. |
| **passed** | useProjects prunes pins of missing projects on load | 80 | Verifies that pins for missing projects are pruned on load and storage is rewritten. |

##### features/useProjectTree.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useProjectTree does nothing until the caller refreshes | 79 | Verifies that the hook fetches nothing and shows no tree until refresh() is called. |
| **passed** | useProjectTree builds the tree from the listed files | 89 | Verifies that refresh builds the directory tree from the listed files. |
| **passed** | useProjectTree keeps the tree visible while refreshing | 169 | Verifies that the existing tree stays visible while a refresh is in flight. |
| **passed** | useProjectTree hides a tree that belongs to another project | 112 | Verifies that a tree from another project is hidden after the project changes. |
| **passed** | useProjectTree surfaces the backend error and clears the tree | 91 | Verifies that backend listing errors surface as the message with the tree cleared. |
| **passed** | useProjectTree tolerates a malformed payload | 91 | Verifies that a malformed files payload tolerates into an empty tree. |
| **passed** | useProjectTree does nothing without a project | 5 | Verifies that without a project refresh fetches nothing and the tree stays null. |
| **passed** | useProjectTree inside a view ignores a late response after the view unmounts | 22 | Verifies that a late response after view unmount causes no errors or state updates. |
| **passed** | useProjectTree inside a view lets the auditor filter the loaded tree | 975 | Verifies that the loaded tree can be filtered by file or folder name inside a view. |

##### features/usePublishedAuditEvidence.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | polls published records, retains them on failure, and stops after the terminal response | 91 | Verifies that published records poll, survive a transient failure, and stop after the terminal response. |
| **passed** | never overlaps requests and aborts pending work when the view closes | 11 | Verifies that requests never overlap and pending work aborts when the view closes. |
| **passed** | does not poll inactive views and discards data on a change of audit | 18 | Verifies that inactive views never poll and changing audit discards loaded data. |

##### features/useRegisterProject.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useRegisterProject registers and reports success | 107 | Verifies that registering a URL reports success with the project and one onRegistered call. |
| **passed** | useRegisterProject clears the input on submit and cools down for 2s | 30 | Verifies that submit clears the input and cools down for exactly two seconds. |
| **passed** | useRegisterProject queues a second submit while the first is still running | 18 | Verifies that a second submit queued during the first run executes afterwards and reports its result. |
| **passed** | useRegisterProject does nothing without a url | 5 | Verifies that registering with an empty URL does nothing and stays idle. |
| **passed** | useRegisterProject reports timeouts from browsers and node | 16 | Verifies that AbortError and TimeoutError both report the request-took-too-long error. |
| **passed** | useRegisterProject reports the backend message on error | 10 | Verifies that backend registration errors report the backend message with no project. |
| **passed** | useRegisterProject resets back to idle | 7 | Verifies that reset() returns the hook to idle with an empty message. |

##### features/VersionSelector.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | VersionSelector shows a spinner and message while the version is loading | 279 | Verifies that a loading version shows the loading message and spinner. |
| **passed** | VersionSelector locks git version selection through the disabled prop | 680 | Verifies that the disabled prop locks git-mode tabs, branch button, and search input. |
| **passed** | VersionSelector locks analyzed version selection through the disabled prop | 204 | Verifies that the disabled prop locks analyzed-mode tabs and the analyzed-version selector. |
| **passed** | VersionSelector defaults to the main branch and its latest commit | 326 | Verifies that the selector defaults to main at its latest commit with commits listed in the dropdown. |
| **passed** | VersionSelector selects the latest commit when the branch changes | 453 | Verifies that changing branch selects its latest commit via checkout-branch. |
| **passed** | VersionSelector does not check out when selecting the applied commit again | 418 | Verifies that reselecting the applied commit performs no checkout and stays attached. |
| **passed** | VersionSelector checks out a non-tip commit on select and shows detached | 359 | Verifies that selecting a non-tip commit checks it out, shows detached HEAD, and disables commit search. |
| **passed** | VersionSelector checks out a typed hash directly | 1349 | Verifies that typing a full hash and pressing Enter checks out that commit directly. |
| **passed** | VersionSelector rejects invalid hashes without calling checkout | 289 | Verifies that an invalid typed hash shows the 7-to-40-hex error without calling checkout. |
| **passed** | VersionSelector shows checkout errors | 287 | Verifies that a failed checkout surfaces its error message. |
| **passed** | VersionSelector restores a detached HEAD on load and blocks commits | 54 | Verifies that a detached HEAD is restored on load with commit selection blocked. |
| **passed** | VersionSelector clears detached by selecting another branch | 308 | Verifies that selecting a branch clears detached HEAD, re-attaches at its tip, and re-enables search. |

#### i18n (4 archivos · 40 tests)

##### i18n/format.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | format follows the active language | 7 | Verifies that getLocale returns en initially and es after initializeI18n('es'). |
| **passed** | format groups numbers per locale | 68 | Verifies that formatNumber groups 1234567.891 as 1,234,567.891 in en and 1.234.567,891 in es. |
| **passed** | format applies caller-provided number options in both locales | 4 | Verifies that formatNumber applies maximumFractionDigits:1 as 12.3 in en and 12,3 in es. |
| **passed** | format renders dates per locale | 26 | Verifies that formatDate renders different en/es strings for the same date, both containing 2026. |
| **passed** | format renders date and time per locale | 4 | Verifies that formatDateTime renders different en/es strings for the same datetime, both containing 2026. |

##### i18n/i18n.providers.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | AppProviders i18n wiring exposes translations and reacts to language changes | 905 | Verifies that AppProviders shows the settings title in Spanish, then in English after changeLanguage('en'). |

##### i18n/i18n.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | i18n resources keeps matching translation keys across languages | 28 | Verifies that the flattened sorted translation keys of resources.es equal those of resources.en. |
| **passed** | i18n resources interpolates values and selects plural forms in both languages | 24 | Verifies that i18n interpolates values and picks correct singular/plural forms in en and es, including formatted counts. |
| **passed** | i18n resources resolves regional variants and falls back to English for unsupported languages | 7 | Verifies that es-CL resolves to Spanish, en-US to English, and unsupported fr falls back to English. |
| **passed** | i18n resources prefers the stored language over the browser language on initialize | 4 | Verifies that initializeI18n uses stored es over browser en-US and sets document lang to es. |
| **passed** | i18n resources falls back to English for unsupported stored and browser languages | 2 | Verifies that initializeI18n falls back to en and document lang en when stored fr and browser de are unsupported. |
| **passed** | i18n resources persists explicit choices and syncs the document language | 3 | Verifies that changeLanguage persists es then en in localStorage, syncs document lang, and translates correctly. |

##### i18n/language.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | normalizeLanguageTag normalizes es to es | 9 | Verifies that normalizeLanguageTag('es') returns 'es'. |
| **passed** | normalizeLanguageTag normalizes en to en | 1 | Verifies that normalizeLanguageTag('en') returns 'en'. |
| **passed** | normalizeLanguageTag normalizes es-CL to es | 2 | Verifies that normalizeLanguageTag('es-CL') returns 'es'. |
| **passed** | normalizeLanguageTag normalizes es_AR to es | 2 | Verifies that normalizeLanguageTag('es_AR') returns 'es'. |
| **passed** | normalizeLanguageTag normalizes en-US to en | 1 | Verifies that normalizeLanguageTag('en-US') returns 'en'. |
| **passed** | normalizeLanguageTag normalizes EN to en | 3 | Verifies that normalizeLanguageTag('EN') returns 'en'. |
| **passed** | normalizeLanguageTag normalizes  es  to es | 1 | Verifies that normalizeLanguageTag(' es ') trims whitespace and returns 'es'. |
| **passed** | normalizeLanguageTag rejects fr | 2 | Verifies that normalizeLanguageTag('fr') returns null. |
| **passed** | normalizeLanguageTag rejects de-DE | 1 | Verifies that normalizeLanguageTag('de-DE') returns null. |
| **passed** | normalizeLanguageTag rejects  | 2 | Verifies that normalizeLanguageTag('') returns null. |
| **passed** | normalizeLanguageTag rejects    | 1 | Verifies that normalizeLanguageTag('  ') returns null. |
| **passed** | normalizeLanguageTag rejects null | 1 | Verifies that normalizeLanguageTag(null) returns null. |
| **passed** | normalizeLanguageTag rejects undefined | 1 | Verifies that normalizeLanguageTag(undefined) returns null. |
| **passed** | normalizeLanguageTag validates supported languages | 1 | Verifies that isSupportedLanguage accepts es/en and rejects fr, null, and non-string objects. |
| **passed** | stored language round-trips through infrastructure storage | 2 | Verifies that setStoredLanguage('es') round-trips via getStoredLanguage and JSON localStorage value. |
| **passed** | stored language discards unsupported stored value fr | 1 | Verifies that getStoredLanguage returns null for stored 'fr'. |
| **passed** | stored language discards unsupported stored value es-CL | 1 | Verifies that getStoredLanguage returns null for stored 'es-CL'. |
| **passed** | stored language discards unsupported stored value  | 1 | Verifies that getStoredLanguage returns null for stored empty string. |
| **passed** | stored language discards non-string and broken stored values | 1 | Verifies that getStoredLanguage returns null for object JSON and for broken '{broken' stored values. |
| **passed** | resolveInitialLanguage prefers the stored language over the browser language | 1 | Verifies that resolveInitialLanguage returns stored es instead of browser en-US. |
| **passed** | resolveInitialLanguage uses the first supported browser language | 1 | Verifies that resolveInitialLanguage skips fr and returns es from browser list [fr, es-CL, en-US]. |
| **passed** | resolveInitialLanguage discards an unsupported stored value and uses the browser language | 1 | Verifies that resolveInitialLanguage ignores stored fr and returns browser es. |
| **passed** | resolveInitialLanguage falls back to English when nothing is supported | 1 | Verifies that resolveInitialLanguage returns en when browser languages are fr/de. |
| **passed** | resolveInitialLanguage falls back to English without browser information | 1 | Verifies that resolveInitialLanguage returns en when navigator languages/language are undefined. |
| **passed** | setDocumentLanguage maps es to <html lang=es> | 1 | Verifies that setDocumentLanguage('es') sets document.documentElement.lang to es. |
| **passed** | setDocumentLanguage maps es-CL to <html lang=es> | 1 | Verifies that setDocumentLanguage('es-CL') sets document.documentElement.lang to es. |
| **passed** | setDocumentLanguage maps en-US to <html lang=en> | 1 | Verifies that setDocumentLanguage('en-US') sets document.documentElement.lang to en. |
| **passed** | setDocumentLanguage maps fr to <html lang=en> | 1 | Verifies that setDocumentLanguage('fr') falls back to document.documentElement.lang en. |

#### infrastructure (1 archivos · 4 tests)

##### infrastructure/LocalStorage.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | LocalStorage returns the fallback for missing keys | 7 | Verifies that LocalStorage.get returns the provided fallback for a missing key. |
| **passed** | LocalStorage round-trips stored values | 2 | Verifies that LocalStorage.set/get round-trips false for sidebar.expanded instead of the true fallback. |
| **passed** | LocalStorage falls back on corrupt values | 1 | Verifies that LocalStorage.get returns the fallback when the stored value is corrupt non-JSON. |
| **passed** | LocalStorage removes stored values | 1 | Verifies that LocalStorage.remove deletes a value so get returns the fallback again. |

#### pages (19 archivos · 126 tests)

##### pages/AgentAccessVerification.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | shows the persisted access_denied category in the current language and clears it after retry | 1079 | Verifies that a persisted access_denied failure shows in English and Spanish and is cleared after a successful retry. |
| **passed** | shows the persisted provider_unavailable category in the current language and clears it after retry | 242 | Verifies that a persisted provider_unavailable failure shows in English and Spanish and is cleared after a successful retry. |
| **passed** | shows the persisted timeout category in the current language and clears it after retry | 194 | Verifies that a persisted timeout failure shows in English and Spanish and is cleared after a successful retry. |
| **passed** | shows failed access and can retry to verified | 176 | Verifies that a failed verification shows its alert and Needs attention state, then a retry shows Verified and clears it. |
| **passed** | requires saved assignments before verifying | 33 | Verifies that Verify access stays disabled with a prompt to save changes before verifying access. |
| **passed** | translates verification chrome to Spanish | 41 | Verifies that the disabled verify button, unverified status and save-before-verifying hint render in Spanish. |
| **passed** | translates verification failures to Spanish keeping backend details | 99 | Verifies that a Spanish verification failure alert keeps the backend detail after the translated prefix. |

##### pages/AuditSettingsDrawer.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | only edits exploratory time limits and preserves every hidden LLM setting on save | 1711 | Verifies that only exploratory time limits are editable and saving preserves hidden LLM and other settings unchanged. |
| **passed** | cancels without saving loaded settings | 166 | Verifies that Cancel closes the drawer without issuing a save request for the loaded settings. |
| **passed** | offers one output control when the legacy security schema also declares it | 132 | Verifies that a duplicated max-output setting in the legacy security schema appears as one control with the saved value. |
| **passed** | translates known field labels without discarding edits | 391 | Verifies that switching field labels to Spanish keeps the edited budget value and enabled save button without refetching. |
| **passed** | does not present the generic 4000 as the maintainability output default | 163 | Verifies that maintainability output shows a generic placeholder and 32,000 tooltip limit, not a 4,000 default. |
| **passed** | hides the call limits section for maintainability but saves its values unchanged | 346 | Verifies that maintainability hides hierarchy call limits yet saves them unchanged alongside the edited token budget. |
| **passed** | hides generic call limits for maintainability but saves them unchanged | 546 | Verifies that generic per-agent call limits stay hidden for maintainability while other edited values save unchanged. |

##### pages/CredentialListItem.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | CredentialListItem shows the name, provider, key preview and usage | 853 | Verifies that the item shows name, provider, masked API key preview, In use badge and a disabled remove button when in use. |
| **passed** | CredentialListItem removes without toggling the row | 171 | Verifies that clicking Remove calls onRemove once without triggering the surrounding row toggle handler. |
| **passed** | CredentialListItem edits without toggling the row | 141 | Verifies that clicking Edit calls onEdit once without triggering the surrounding row toggle handler. |
| **passed** | CredentialListItem translates chrome to Spanish | 116 | Verifies that Spanish renders the API key label, En uso badge and Spanish edit/remove names, keeping name and provider. |

##### pages/dock.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Dock shows live tasks and pushed toasts together | 1474 | Verifies that Dock displays a running task from fetch and a toast pushed through ToastProvider at the same time. |
| **passed** | Dock shows agent runs arriving over the socket | 649 | Verifies that an agent-execution.opened socket event adds the run to the Dock audit-status panel when expanded. |

##### pages/DrawerExamples.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Drawer playground examples discards cancelled edits and retains locally saved values on reopening | 3645 | Verifies that cancelling discards drawer edits, while a saved name is shown on the page and retained when reopened. |
| **passed** | Drawer playground examples translates the form drawer | 252 | Verifies that Spanish translates the open button, dialog title, agent-name field and save button of the form drawer. |

##### pages/HelpModal.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | HelpModal muestra una sola sección y permite navegar por el índice | 1855 | Verifies that only one manual section is shown and the index navigates to it, marking it current and updating the count. |
| **passed** | HelpModal filtra por título y contenido, y permite ocultar el índice | 1210 | Verifies that searching filters index entries by title/content and the index can be hidden and shown again. |
| **passed** | HelpModal muestra las figuras con texto alternativo y captión en el explorador | 235 | Verifies that the first figure shows its alt text, SVG source and caption, plus the styled important notice. |
| **passed** | HelpModal navega con Anterior/Siguiente y abre el manual completo | 956 | Verifies that Next/Previous move between sections and Open full manual closes the modal and opens the full page. |

##### pages/HelpPage.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | HelpPage muestra el manual en español con índice y secciones | 1261 | Verifies that Spanish HelpPage shows the manual heading, index anchors, sections and figures without internal agent names. |
| **passed** | HelpPage muestra el mismo manual en inglés | 223 | Verifies that English HelpPage shows the translated User manual heading and Verification suite section. |

##### pages/HomePage.i18n.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | HomePage in Spanish translates the home chrome while keeping repository content intact | 1677 | Verifies that Spanish home chrome is translated while the repository URL placeholder stays verbatim and the empty state shows. |
| **passed** | HomePage in Spanish toasts the translated registration success | 1441 | Verifies that registering a project in Spanish shows the translated success toast naming acme/Demo. |

##### pages/LanguageSelector.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | LanguageSelector marks the current language | 884 | Verifies that English is initially checked and Español is unchecked in the language selector. |
| **passed** | LanguageSelector reflects a stored preference on initialize | 134 | Verifies that a stored Spanish preference is reflected on initialization with Idioma label and Español checked. |
| **passed** | LanguageSelector applies the change immediately, persists it and keeps sibling state | 493 | Verifies that selecting Español applies and persists it, sets document lang, and preserves sibling checkbox state. |

##### pages/ModelListItem.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ModelListItem shows the name, provider and usage | 628 | Verifies that the item shows model name, provider, In use badge and a remove button. |
| **passed** | ModelListItem removes without toggling the row | 167 | Verifies that clicking Remove calls onRemove once without triggering the surrounding row toggle handler. |
| **passed** | ModelListItem edits without toggling the row | 138 | Verifies that clicking Edit calls onEdit once without triggering the surrounding row toggle handler. |
| **passed** | ModelListItem translates chrome to Spanish | 85 | Verifies that Spanish shows En uso and Spanish edit/remove names while keeping model name and provider. |

##### pages/project-navigation.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | project route navigation opens Settings over the current project and retains sidebar collapse | 3252 | Verifies that Settings opens as a dialog over the project route and the collapsed sidebar is retained after closing it. |
| **passed** | project route navigation renders direct detail URLs and restores the sidebar after a fresh route mount | 1215 | Verifies that opening /projects/2 directly renders the project and restores the persisted collapsed sidebar after remount. |
| **passed** | project route navigation keeps sidebar navigation available while loading and when project loading fails | 338 | Verifies that Home/Settings navigation stays available while loading and after a load failure replaces project context. |
| **passed** | project route navigation keeps global navigation available for a nonexistent project | 348 | Verifies that a nonexistent project shows Project not found while Home and API docs navigation remain available. |

##### pages/ProjectAuditSummary.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectAuditSummary counts audit runs across all statuses and distinguishes the selected commit from the project total | 1175 | Verifies that counts include all statuses, distinguishing selected-commit audits from the project total and updating on selection change. |
| **passed** | ProjectAuditSummary shows zero for an empty history, but not for an unknown selection | 169 | Verifies that empty history shows zero counts, while an unknown selection shows a dash instead of the short commit hash. |
| **passed** | ProjectAuditSummary does not show a false zero while loading or when the request fails, and allows retry | 273 | Verifies that loading/failure shows no false zero or private error detail, and Refresh retries to a successful count. |
| **passed** | ProjectAuditSummary refreshes while an audit is running and stops polling once it finishes | 110 | Verifies that the summary polls while an audit runs and stops fetching once it finishes. |
| **passed** | ProjectAuditSummary aborts on project changes and ignores stale responses | 93 | Verifies that changing project aborts the stale request signal and a late stale response does not overwrite the new count. |
| **passed** | ProjectAuditSummary renders concise Spanish labels | 110 | Verifies that Spanish selected/total labels, counts and the Auditorías link render correctly. |

##### pages/ProjectDetailPage.i18n.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectDetailPage in Spanish translates the header, sections and registered/synced labels | 2427 | Verifies that Spanish translates header status, Sync/Analyze actions, section tabs and registered/last-synced labels. |
| **passed** | ProjectDetailPage in Spanish separates audit setup in Analysis from history in Audits in Spanish | 1890 | Verifies that in Spanish, Analysis shows quality-audit setup while Audits shows history/empty state, without mixing the graph. |
| **passed** | ProjectDetailPage in Spanish translates the not-found message for unknown projects | 350 | Verifies that an unknown project in Spanish shows the translated not-found message. |
| **passed** | ProjectDetailPage in Spanish opens the structural graph as a separate translated section | 1273 | Verifies that /graph in Spanish shows the structural graph placeholder as current section, separate from audit setup. |

##### pages/ProjectDetailPage.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectDetailPage starts an audit on a detached commit with its reference branch (initial detached: false) | 2823 | Verifies that starting an audit on a detached commit sends branch main and the historical hash when initially not detached. |
| **passed** | ProjectDetailPage starts an audit on a detached commit with its reference branch (initial detached: true) | 1025 | Verifies that starting an audit on a detached commit sends branch main and the historical hash when initially detached. |
| **passed** | ProjectDetailPage shows project insight links only when their data exists for the selected commit | 991 | Verifies that insight tiles and section buttons stay disabled with a not-analyzed message when no data exists for the commit. |
| **passed** | ProjectDetailPage enables only the structural graph tile when only the selected commit has a graph | 1222 | Verifies that only the Structural Graph tile links to the graph route while Architecture Context remains disabled when only a graph exists. |
| **failed** | ProjectDetailPage shows an empty structural graph in its own section, separate from audit setup | 770 | Verifies that the graph section shows its empty state for the selected branch/commit separately from audit setup. Error:     at file:///C:/Users/Duck/Desktop/Taller/veraud/frontend/node_modules/.pnpm/vitest@5.0.3_@types+node@24_8c796c68c02f086848c8a70c51909164/node_modules/vitest/dist/chunks/run.BTlFXlnv.js:2783:20 |
| **passed** | ProjectDetailPage renders historical evidence and findings inside project details without reading the working copy | 1978 | Verifies that historical evidence/findings render from recorded audit data in a read-only viewer, without working-copy requests. |
| **passed** | ProjectDetailPage embeds configured executed-agent evidence in the audit results tab while keeping the project context | 3160 | Verifies that the Evidence tab embeds the selected executed agent evidence and finding navigation keeps project context. |
| **passed** | ProjectDetailPage keeps the contextual header and version selection mounted across project sections | 3009 | Verifies that the same contextual header and version controls stay mounted and enabled across sections while content swaps. |
| **passed** | ProjectDetailPage keeps distinct section icons and named destinations when the sidebar is collapsed | 3413 | Verifies that the collapsed sidebar keeps distinct section icons with accessible names and Escape-dismissible hover tooltips. |
| **passed** | ProjectDetailPage shows the project header with sidebar | 700 | Verifies that the header shows repository name, READY/HTTPS badges, last-synced date, Sync button and external GitHub link. |
| **passed** | ProjectDetailPage shows SSH for a repository registered over SSH | 356 | Verifies that an SSH-registered repository shows the SSH badge instead of HTTPS in the header. |
| **passed** | ProjectDetailPage shows not found for unknown projects | 275 | Verifies that an unknown project id shows Project not found. |
| **passed** | ProjectDetailPage syncs on demand and refreshes the header | 813 | Verifies that clicking Sync updates the last-synced date, shows the synced toast and refetches branch data. |
| **passed** | ProjectDetailPage shows the sync error and re-enables the button | 966 | Verifies that a failed sync shows a Could not sync alert and the Sync button becomes enabled again. |
| **passed** | ProjectDetailPage shows running sync tasks in the menu | 278 | Verifies that a running sync task pulling acme/Demo is displayed. |
| **passed** | ProjectDetailPage shows a loading state and then the project files in the files section | 1067 | Verifies that Files first shows Loading project files, then lists src and README.md, and expanding src reveals index.ts. |
| **passed** | ProjectDetailPage previews a file right of the directories when selected | 1039 | Verifies that selecting README.md shows its content in a code viewer pane to the right of the directory tree. |
| **passed** | ProjectDetailPage clears the file preview when the version changes | 1941 | Verifies that applying a new commit version clears the open file preview back to the select-a-file prompt. |
| **passed** | ProjectDetailPage clears the file preview after a sync | 1585 | Verifies that Sync clears the open README preview to the select-a-file prompt and refetches the tree. |
| **passed** | ProjectDetailPage refreshes the files after a sync | 1102 | Verifies that clicking Sync in Files triggers a new tree request after the initial file listing. |
| **passed** | ProjectDetailPage places audit setup in Analysis and keeps Audits for history | 3135 | Verifies that Analysis holds audit setup/configure/start while Audits holds history, and enabling an attribute persists in Analysis. |
| **passed** | ProjectDetailPage starts the extensible pipeline from the header and waits for its graph step without invoking auditors | 1816 | Verifies that Analyze starts pipeline steps 1-2, disables header controls, posts graph extraction and runs no agent executions. |
| **passed** | ProjectDetailPage explains missing context model settings before starting graph extraction | 971 | Verifies that missing Architecture Context model/credential shows a step-1 alert and no graph request is posted. |
| **passed** | ProjectDetailPage reuses saved graphs, regenerates explicitly, retries descriptive failures and confirms completion once | 3504 | Verifies that a saved graph is reused, completion confirms once, and explicit regeneration retries a descriptive failure then succeeds. |
| **passed** | ProjectDetailPage locks revision controls and audit start for project graph tasks until Succeded | 2428 | Verifies that revision controls and Start audit stay locked during a graph task and unlock only after it ends Succeded. |
| **passed** | ProjectDetailPage locks revision controls and audit start for project graph tasks until Failed | 1994 | Verifies that revision controls and Start audit stay locked during a graph task and unlock only after it ends Failed. |
| **failed** | ProjectDetailPage opens dedicated audit results and keeps the Audits sidebar selected (direct: false) | 1172 | Verifies that following View details opens Audit results #8 with Audits selected, then Back to audits returns to the list. Error:                     rx |
| **passed** | ProjectDetailPage opens dedicated audit results and keeps the Audits sidebar selected (direct: true) | 1381 | Verifies that direct audit-results URLs show saved result #8 without requesting the audits list, keeping Audits selected. |
| **passed** | ProjectDetailPage applies the selected version from the selectors above the header | 1412 | Verifies that entering a full commit hash in the header search applies that version, with no Apply version button. |
| **passed** | ProjectDetailPage shows a stored pipeline and its captured configuration in Analysis | 1406 | Verifies that selecting a waiting analyzed version shows its stored pipeline run and captured model/credential configuration in Analysis. |
| **passed** | ProjectDetailPage restores the last validation run without starting another pipeline | 674 | Verifies that the last semantic_validation run is restored on load without posting a new pipeline request. |
| **passed** | ProjectDetailPage renders parsed orientation content once its run completes | 519 | Verifies that a completed orientation run renders the Orientation heading and its parsed project-type description. |
| **passed** | ProjectDetailPage explains a failed architecture run with its issues | 514 | Verifies that a failed architecture run shows its issue code, hidden error message and snapshot-capped note. |
| **passed** | ProjectDetailPage keeps graph extraction enabled after a completed sync task arrives over WebSocket | 644 | Verifies that Analyze disables during a sync task event then re-enables after the completed task.updated WebSocket event. |
| **passed** | ProjectDetailPage prevents starting graph extraction during sync while audit setup remains separate | 1283 | Verifies that starting Sync disables Analyze, while Analysis still shows the Quality audit heading with Start audit disabled. |
| **passed** | ProjectDetailPage checks out an analyzed version and shows its stored run | 2441 | Verifies that selecting an analyzed version checks it out detached and shows its stored run in Analysis. |
| **passed** | ProjectDetailPage does not toast when showing a stored analysis | 1556 | Verifies that selecting a completed analyzed version shows its stored analyzer run without an Analysis completed toast. |
| **passed** | ProjectDetailPage shows the analysis verdict in Overview | 1608 | Verifies that Overview shows the completed analysis Summary with project type/description and no Analyzing label. |
| **passed** | ProjectDetailPage shows an Analyzing badge while the run is open | 676 | Verifies that an open analysis run shows Analyzing the project text and an Analyzing badge in the header row. |
| **passed** | ProjectDetailPage shows the pipeline summary in overview with a button to the analysis | 1804 | Verifies that Overview shows the pipeline Summary and View full analysis opens Orientation, Architecture and Semantic validation runs. |
| **passed** | ProjectDetailPage renders the full analysis at the analysis subpage | 1789 | Verifies that the analysis subpage renders distinct Orientation, Architecture and Semantic validation cards without a Summary. |
| **passed** | ProjectDetailPage redirects unknown sections to overview | 437 | Verifies that an unknown section URL loads the project overview instead of file-preview or no-analysis placeholders. |

##### pages/ProjectSidebar.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ProjectSidebar separates page links, project sections, documentation and shared service status | 1522 | Verifies that the sidebar separates home/settings and project sections from API docs links and backend/agent statuses, wiring selection. |
| **passed** | ProjectSidebar retains named controls and keyboard documentation access after persisted collapse | 1643 | Verifies that after persisted collapse, controls stay named with tooltips, and API docs supports ArrowDown focus and Escape close. |

##### pages/SettingsPage.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | SettingsPage shows a separate Architecture Context card in Audit and saves its own model assignment | 2715 | Verifies that Audit shows a separate Architecture Context card and saving PUTs its model/credential without category calls. |
| **passed** | SettingsPage restores the stored tab and persists mouse and keyboard selection | 422 | Verifies that the stored Preferences tab is restored and mouse or ArrowRight selection persists the active tab. |
| **passed** | SettingsPage falls back to Models & credentials for an unknown stored tab | 150 | Verifies that an unknown stored tab value falls back to Models & credentials as the selected tab. |
| **passed** | SettingsPage opens the audit configuration tab and restores it after a reload | 560 | Verifies that clicking Audit persists the audit tab, shows Quality audit models, and restores it selected after reload. |
| **passed** | SettingsPage reuses the agent card in Audit to save common maintainability model access | 1800 | Verifies that the Maintainability all-agents card saves the selected model/credential and shows Configuration saved. |
| **passed** | SettingsPage explains missing category metadata and loads all quality cards through catalog synchronization | 964 | Verifies that missing category metadata is explained until catalog sync loads all quality cards, with exploratory offering Configure only. |
| **passed** | SettingsPage edits a model through its existing modal, keeping the provider fixed | 1245 | Verifies that editing a model keeps the provider disabled, PATCHes the new name to the model endpoint and closes the dialog. |
| **passed** | SettingsPage edits a credential with an empty API key and keeps add mode clean | 2243 | Verifies that editing a credential starts with an empty key, PATCHes name/new key, and Add credential reopens blank. |
| **passed** | SettingsPage shows the title and separates agent, model and preference settings | 1616 | Verifies that Settings starts on Models & credentials, Agents drawer disables save until configured, and Preferences shows toggles. |
| **passed** | SettingsPage persists muted read tasks as visible | 404 | Verifies that checking a muted read-task visibility toggle persists list-branches true in tasks.visibility storage. |
| **passed** | SettingsPage switches language immediately while keeping the tab and form state | 765 | Verifies that switching to Español persists language, sets html lang, translates UI and keeps tab and checked toggle. |
| **passed** | SettingsPage loads models and credentials from the backend | 635 | Verifies that backend model/credential load with provider, key preview, In use state and correct remove-disabled states. |
| **passed** | SettingsPage reports backend failures while loading | 189 | Verifies that a backend load failure shows Could not load AI providers. |
| **passed** | SettingsPage shows skeleton rows while loading | 92 | Verifies that loading displays six item-list skeleton rows. |
| **passed** | SettingsPage registers a model toasting success | 1276 | Verifies that adding model o1 via the modal closes it, lists o1 and toasts Model o1 registered. |
| **passed** | SettingsPage toasts registration failures keeping the modal open | 1510 | Verifies that a duplicate model registration shows the already-registered message and keeps the Add a model dialog open. |
| **passed** | SettingsPage removes a credential toasting success | 639 | Verifies that removing credential prod calls its endpoint, removes its row and toasts Credential prod deleted. |
| **passed** | SettingsPage toasts deletion failures | 618 | Verifies that a failed credential removal toasts the assigned-model error and leaves the Remove prod button in place. |
| **passed** | SettingsPage translates the settings title and tabs to Spanish and back | 480 | Verifies that Spanish translates the Settings heading and tabs, and switching back restores English heading and Agents tab. |
| **passed** | SettingsPage translates the model registration toast to Spanish | 1090 | Verifies that registering o1 in Spanish closes the dialog and toasts the translated registered-model message. |
| **passed** | SettingsPage translates model registration errors to Spanish keeping backend details | 1209 | Verifies that a Spanish duplicate-model error keeps the backend detail after the translated prefix and keeps the dialog open. |
| **passed** | SettingsPage translates the credential deletion toast to Spanish | 727 | Verifies that deleting prod in Spanish removes its button and toasts the translated credential-deleted message. |

##### pages/TestPages.i18n.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test pages translates the index and keeps playground links | 1204 | Verifies that switching the test index to Spanish translates its heading while keeping the stage-showcase playground link. |
| **passed** | test pages translates dropdown chrome | 132 | Verifies that Spanish translates the dropdown test page heading and Analyze button chrome. |
| **passed** | test pages translates showcase copy, plural counts, and annotations but keeps sample content | 3558 | Verifies that Spanish translates showcase copy, plural model counts and annotations while keeping the sample code content. |

##### pages/toasts.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ToastProvider pushes and dismisses toasts | 850 | Verifies that pushToast increments the toast count to one and dismissToast returns it to zero. |
| **passed** | ToastProvider throws outside the provider | 26 | Verifies that useToasts throws its provider-required error when rendered without ToastProvider. |

##### pages/useBackendStatus.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useBackendStatus reports both services online | 128 | Verifies that a 200 status response with agentServer online reports backend and agent both online. |
| **passed** | useBackendStatus reports both offline when the backend is down | 24 | Verifies that a 500 backend response reports backend offline and agent unknown. |
| **passed** | useBackendStatus reports the agent offline while the backend is up | 77 | Verifies that a 200 response with agentServer offline reports backend online and agent offline. |
| **passed** | useBackendStatus recovers when the backend comes back | 93 | Verifies that after an initial 500 the hook polls and reports backend online once responses return 200. |

#### task-manager (3 archivos · 23 tests)

##### task-manager/TaskMenu.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | TaskMenu opens a task with the keyboard and keeps it open after status updates | 1128 | Verifies that Enter opens a task's command, keeps it open after a status rerender and command click, and the toggle closes it. |
| **passed** | TaskMenu expands tasks independently and preserves them when toggling the whole menu | 927 | Verifies that per-task command expansion is independent and preserved across collapsing and re-expanding the whole menu. |
| **passed** | TaskMenu renders nothing before any task | 8 | Verifies that TaskMenu renders empty output when given no tasks. |
| **passed** | TaskMenu describes Graphify service tasks instead of showing an unavailable Git command | 149 | Verifies that a Graphify task shows its Service label and description/kind instead of an unavailable Git command. |
| **passed** | TaskMenu keeps finished tasks with their final status | 63 | Verifies that a task rerendered as succeeded stays listed with Succeded status and Done label and no loading status. |
| **passed** | TaskMenu collapsed shows only the running task | 25 | Verifies that collapsed menu shows only the running task and hides the queued one. |
| **passed** | TaskMenu collapsed shows the last task when all are done | 28 | Verifies that collapsed menu with no running task shows only the last (failed) task. |
| **passed** | TaskMenu expanded shows newest first | 137 | Verifies that the expanded list shows the Demo task card first and the Other card second. |
| **passed** | TaskMenu closes through its X button and reopens on new tasks | 353 | Verifies that the X button closes the menu and adding a new task reopens it. |
| **passed** | TaskMenu Spanish labels Graphify as a service in Spanish | 153 | Verifies that Spanish Graphify details label it 'Servicio' with its Spanish description and no Git/unavailable text. |
| **passed** | TaskMenu Spanish translates menu chrome and keeps language state consistent | 236 | Verifies that Spanish chrome labels translate, backend task text stays, and html lang/localStorage record 'es'. |
| **passed** | TaskMenu Spanish resolves every task-kind option through its label and hint keys | 10 | Verifies that every TASK_KIND_OPTIONS label/hint key resolves to real text in English and Spanish (clone spot-checked). |

##### task-manager/taskVisibility.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | taskVisibility hides read tasks but shows mutating ones by default | 9 | Verifies that defaults show mutating kinds (clone/pull/fetch/checkouts) and hide read-only kinds (list-branches/rev-parse/log). |
| **passed** | taskVisibility always shows failed tasks even when muted | 2 | Verifies that failed tasks remain visible even when their kind is muted, while non-failed muted tasks stay hidden. |
| **passed** | taskVisibility shows unknown kinds instead of hiding them | 1 | Verifies that an unknown future task kind is visible by default with empty visibility overrides. |
| **passed** | taskVisibility detects an active sync for the project | 2 | Verifies that isSyncActive matches pull/clone/fetch for the same project and rejects other/null projects or empty lists. |
| **passed** | taskVisibility ignores read-only tasks when detecting a sync | 1 | Verifies that read-only list-branches and rev-parse tasks do not count as an active sync. |
| **passed** | taskVisibility persists overrides in localStorage | 2 | Verifies that saved visibility overrides persist to localStorage and reload with other defaults intact. |
| **passed** | taskVisibility updates every subscriber when toggling | 64 | Verifies that toggling visibility updates all hook subscribers and persists the change. |
| **passed** | taskVisibility keeps stable kind ids for persisted visibility | 3 | Verifies that TASK_KIND_OPTIONS keeps the stable ordered list of eight kind IDs used for persisted visibility. |

##### task-manager/useTasks.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useTasks loads initial tasks and follows ws updates | 287 | Verifies that useTasks loads initial fetched tasks and adds/updates them from task.updated websocket messages. |
| **passed** | useTasks starts empty when the backend is down | 25 | Verifies that useTasks stays empty when the initial fetch throws because the backend is down. |
| **passed** | useTasks reconnects and reloads after the socket closes | 76 | Verifies that closing the task socket creates a reconnect socket (second instance). |

#### ui-kit (30 archivos · 259 tests)

##### ui-kit/Accordion.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Accordion supports keyboard disclosure, connected ARIA state, and preserves content when collapsed | 1286 | Verifies that Enter/Space toggles aria-expanded, aria-controls links the region, and edited input survives collapse/reopen. |
| **passed** | Accordion blocks disclosure when disabled without disabling or nesting header actions | 250 | Verifies that a disabled Accordion stays collapsed and unexpanded while its header checkbox still works and is not nested. |

##### ui-kit/Badge.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Badge renders its full content and supports the shared status tones | 130 | Verifies that Badge renders full text with ui-badge-danger, and unknown tone class on rerender. |
| **passed** | Badge renders a decorative dot and preserves the complete accessible label in compact mode | 23 | Verifies that compact Badge keeps title/aria-label and full content, with an aria-hidden decorative dot. |
| **passed** | Badge applies the shared highlighted state | 9 | Verifies that a highlighted neutral Badge gets ui-badge-highlightable and ui-badge-highlighted classes. |

##### ui-kit/Button.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Button disables and shows a spinner while loading | 788 | Verifies that a loading Button is disabled and shows a status spinner named Loading. |
| **passed** | Button calls onClick when enabled | 196 | Verifies that clicking an enabled Button calls onClick exactly once. |
| **passed** | Button shows loadingText instead of spinner when provided | 54 | Verifies that loadingText replaces the spinner: button is named Wait and no Loading status appears. |

##### ui-kit/CodeExplanations.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | CodeExplanations renders nothing without items | 71 | Verifies that CodeExplanations with empty items renders an empty container. |
| **passed** | CodeExplanations pairs every box with its mark reference and tone | 108 | Verifies that each explanation shows title/body with its A/B reference and distinct tone classes per item. |

##### ui-kit/CodeViewer.scroll.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | smoothly scrolls the viewer to the highlighted source line without moving the page | 660 | Verifies that CodeViewer smooth-scrolls only its viewport to scrollToLine (1380, then 580 on change) without window scroll. |
| **passed** | uses instant internal scrolling when reduced motion is requested | 224 | Verifies that with matchMedia reduced-motion, CodeViewer scrolls its viewport instantly with behavior auto. |
| **passed** | waits for the requested line in a progressively rendered large file | 1690 | Verifies that CodeViewer scrolls once to line 1100 after progressive rendering makes that line available. |
| **passed** | does not scroll when no source target is available | 103 | Verifies that CodeViewer does not scroll when scrollToLine 999 has no matching line. |

##### ui-kit/codeViewer.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | splitLines drops a single trailing newline but keeps blank lines | 10 | Verifies that splitLines returns [] for empty, drops one trailing newline, and keeps interior blank lines. |
| **passed** | formatSize uses bytes below a kilobyte | 2 | Verifies that formatSize shows bytes below 1024 and KB (1.0/2.0) at and above 1024. |
| **passed** | resolveGrammar maps extensions case-insensitively when highlighting | 1 | Verifies that resolveGrammar maps ts/TS to typescript only when highlighting, and rs to null. |
| **passed** | resolveGrammar labels grammars for humans | 1 | Verifies that languageLabel returns Plain text for null, Python for python, and the raw name for unknown grammars. |
| **passed** | highlightLine returns html only for known grammars and non-empty lines | 50 | Verifies that highlightLine returns null for empty/null/unknown grammar and highlighted HTML for TypeScript. |
| **passed** | buildMarkIndex expands ranges and keeps the first mark on overlap | 3 | Verifies that buildMarkIndex expands ranges, keeps first mark A on overlap, and ignores bad/reversed ranges. |
| **passed** | rowClassName combines the mark tone or falls back to plain | 1 | Verifies that rowClassName returns plain ui-code-line without a mark and adds the tone class with one. |

##### ui-kit/CodeViewer.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | CodeViewer numbers excerpts and their marks using original source lines | 189 | Verifies that with startLine 18, CodeViewer numbers lines 18-20 and applies the info mark class to line 19. |
| **passed** | CodeViewer renders every line with its number | 99 | Verifies that CodeViewer renders 3 lines numbered 1 to 3 with the expected source text. |
| **passed** | CodeViewer keeps blank lines selectable | 25 | Verifies that an interior blank line is kept as a rendered code line (3 lines for first/blank/third). |
| **passed** | CodeViewer does not count a single trailing newline as a line | 23 | Verifies that code ending in one trailing newline renders only 1 line. |
| **passed** | CodeViewer highlights TypeScript keywords only when enabled | 168 | Verifies that TypeScript keywords are not highlighted by default but appear with language='ts' and highlight. |
| **passed** | CodeViewer highlights Python keywords by extension | 82 | Verifies that Python code with highlight shows hljs-keyword and hljs-literal spans. |
| **passed** | CodeViewer highlights JSON literals by extension | 45 | Verifies that JSON code with highlight shows hljs-literal spans for literals. |
| **passed** | CodeViewer highlights JavaScript with its own grammar | 60 | Verifies that JavaScript code with highlight shows hljs-keyword spans. |
| **passed** | CodeViewer highlights shell keywords | 50 | Verifies that shell code with highlight shows hljs-keyword spans. |
| **passed** | CodeViewer shows the file bar with size, lines, syntax, encoding and read-only | 28 | Verifies that the file bar shows 5 B, 2 lines, Python, UTF-8, Read-only, and an icon. |
| **passed** | CodeViewer shows plain text syntax and zero counts for an empty file | 30 | Verifies that an empty file shows 0 B, 0 lines, Plain text, and 'No content to show'. |
| **passed** | CodeViewer starts wrapped when the caller requests it | 462 | Verifies that initialWrapLines starts CodeViewer wrapped with the Wrap lines button aria-pressed true. |
| **passed** | CodeViewer toggles wrapped lines from the shared viewer toolbar | 215 | Verifies that clicking Wrap lines toggles the wrapped class and aria-pressed on and back off. |
| **passed** | CodeViewer shows a single line and kilobytes for bigger files | 16 | Verifies that a 2048-char single line shows 2.0 KB, 1 line, and Plain text in the bar. |
| **passed** | CodeViewer paints marked ranges by tone and ignores invalid marks | 20 | Verifies that marks paint rows by tone with refs/notes, while out-of-range, zero-start, and reversed marks are ignored. |
| **passed** | CodeViewer keeps the first mark on overlapping lines | 26 | Verifies that on an overlapping line the first mark tone (danger) wins over the later warning mark. |
| **passed** | CodeViewer groups disjoint ranges under one reference | 21 | Verifies that two disjoint ranges with id D both show D refs and only their lines get the warning class. |
| **passed** | CodeViewer combines marks with highlighting | 31 | Verifies that a marked highlighted line keeps both the danger mark class and hljs-keyword spans. |
| **passed** | CodeViewer ignores unknown languages and casing | 54 | Verifies that language 'TS' still highlights, while unknown 'rs' produces no hljs spans. |
| **passed** | CodeViewer renders small files at once without progress | 126 | Verifies that a 100-line file renders all 100 lines at once with no progress element. |
| **passed** | CodeViewer renders large files in chunks showing progress | 1907 | Verifies that a 1200-line file first shows progress with fewer lines, then reaches 1200 lines and clears progress. |

##### ui-kit/contrast.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface | 9 | Verifies that --color-text reaches WCAG AA 4.5:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-canvas | 1 | Verifies that --color-text reaches WCAG AA 4.5:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface-tint | 1 | Verifies that --color-text reaches WCAG AA 4.5:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface-hover | 1 | Verifies that --color-text reaches WCAG AA 4.5:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface-active | 1 | Verifies that --color-text reaches WCAG AA 4.5:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface | 1 | Verifies that --color-text-secondary reaches WCAG AA 4.5:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-canvas | 1 | Verifies that --color-text-secondary reaches WCAG AA 4.5:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface-tint | 0 | Verifies that --color-text-secondary reaches WCAG AA 4.5:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface-hover | 1 | Verifies that --color-text-secondary reaches WCAG AA 4.5:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface-active | 1 | Verifies that --color-text-secondary reaches WCAG AA 4.5:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface | 0 | Verifies that --color-text-description reaches WCAG AA 4.5:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-canvas | 0 | Verifies that --color-text-description reaches WCAG AA 4.5:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface-tint | 0 | Verifies that --color-text-description reaches WCAG AA 4.5:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface-hover | 0 | Verifies that --color-text-description reaches WCAG AA 4.5:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface-active | 0 | Verifies that --color-text-description reaches WCAG AA 4.5:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface | 0 | Verifies that --color-text-muted reaches WCAG AA 4.5:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-canvas | 0 | Verifies that --color-text-muted reaches WCAG AA 4.5:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface-tint | 0 | Verifies that --color-text-muted reaches WCAG AA 4.5:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface-hover | 0 | Verifies that --color-text-muted reaches WCAG AA 4.5:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface-active | 0 | Verifies that --color-text-muted reaches WCAG AA 4.5:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface | 0 | Verifies that --color-text-placeholder reaches WCAG AA 4.5:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-canvas | 0 | Verifies that --color-text-placeholder reaches WCAG AA 4.5:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface-tint | 0 | Verifies that --color-text-placeholder reaches WCAG AA 4.5:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface-hover | 0 | Verifies that --color-text-placeholder reaches WCAG AA 4.5:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface-active | 0 | Verifies that --color-text-placeholder reaches WCAG AA 4.5:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --color-on-brand at WCAG AA normal-text contrast on --color-brand | 0 | Verifies that --color-on-brand reaches WCAG AA 4.5:1 contrast on --color-brand. |
| **passed** | semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-brand | 0 | Verifies that --color-text-inverse reaches WCAG AA 4.5:1 contrast on --color-brand. |
| **passed** | semantic color contrast tokens keeps --color-on-brand at WCAG AA normal-text contrast on --color-brand-hover | 0 | Verifies that --color-on-brand reaches WCAG AA 4.5:1 contrast on --color-brand-hover. |
| **passed** | semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-brand-hover | 0 | Verifies that --color-text-inverse reaches WCAG AA 4.5:1 contrast on --color-brand-hover. |
| **passed** | semantic color contrast tokens keeps --color-on-brand at WCAG AA normal-text contrast on --color-brand-active | 0 | Verifies that --color-on-brand reaches WCAG AA 4.5:1 contrast on --color-brand-active. |
| **passed** | semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-brand-active | 0 | Verifies that --color-text-inverse reaches WCAG AA 4.5:1 contrast on --color-brand-active. |
| **passed** | semantic color contrast tokens keeps --status-success-text at WCAG AA normal-text contrast on --status-success-bg | 0 | Verifies that --status-success-text reaches WCAG AA 4.5:1 contrast on --status-success-bg. |
| **passed** | semantic color contrast tokens keeps --status-warning-text at WCAG AA normal-text contrast on --status-warning-bg | 0 | Verifies that --status-warning-text reaches WCAG AA 4.5:1 contrast on --status-warning-bg. |
| **passed** | semantic color contrast tokens keeps --status-info-text at WCAG AA normal-text contrast on --status-info-bg | 0 | Verifies that --status-info-text reaches WCAG AA 4.5:1 contrast on --status-info-bg. |
| **passed** | semantic color contrast tokens keeps --status-neutral-text at WCAG AA normal-text contrast on --status-neutral-bg | 0 | Verifies that --status-neutral-text reaches WCAG AA 4.5:1 contrast on --status-neutral-bg. |
| **passed** | semantic color contrast tokens keeps --status-danger-text at WCAG AA normal-text contrast on --status-danger-bg | 0 | Verifies that --status-danger-text reaches WCAG AA 4.5:1 contrast on --status-danger-bg. |
| **passed** | semantic color contrast tokens keeps --status-unknown-text at WCAG AA normal-text contrast on --status-unknown-bg | 0 | Verifies that --status-unknown-text reaches WCAG AA 4.5:1 contrast on --status-unknown-bg. |
| **passed** | semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --status-danger-solid | 0 | Verifies that --color-text-inverse reaches WCAG AA 4.5:1 contrast on --status-danger-solid. |
| **passed** | semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --status-warning-solid | 0 | Verifies that --color-text-inverse reaches WCAG AA 4.5:1 contrast on --status-warning-solid. |
| **passed** | semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --status-info-solid | 0 | Verifies that --color-text-inverse reaches WCAG AA 4.5:1 contrast on --status-info-solid. |
| **passed** | semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-text | 0 | Verifies that --color-text-inverse reaches WCAG AA 4.5:1 contrast on --color-text. |
| **passed** | semantic color contrast tokens keeps --color-highlight-text at WCAG AA normal-text contrast on --color-highlight-bg | 0 | Verifies that --color-highlight-text reaches WCAG AA 4.5:1 contrast on --color-highlight-bg. |
| **passed** | semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface | 0 | Verifies that --color-border-control is distinguishable at 3:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-canvas | 0 | Verifies that --color-border-control is distinguishable at 3:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface-tint | 0 | Verifies that --color-border-control is distinguishable at 3:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-selection-soft | 0 | Verifies that --color-border-control is distinguishable at 3:1 contrast on --color-selection-soft. |
| **passed** | semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface-hover | 0 | Verifies that --color-border-control is distinguishable at 3:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface-active | 0 | Verifies that --color-border-control is distinguishable at 3:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface | 0 | Verifies that --color-focus is distinguishable at 3:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-canvas | 0 | Verifies that --color-focus is distinguishable at 3:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface-tint | 0 | Verifies that --color-focus is distinguishable at 3:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-selection-soft | 0 | Verifies that --color-focus is distinguishable at 3:1 contrast on --color-selection-soft. |
| **passed** | semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface-hover | 1 | Verifies that --color-focus is distinguishable at 3:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface-active | 0 | Verifies that --color-focus is distinguishable at 3:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface | 0 | Verifies that --color-selection-border is distinguishable at 3:1 contrast on --color-surface. |
| **passed** | semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-canvas | 0 | Verifies that --color-selection-border is distinguishable at 3:1 contrast on --color-canvas. |
| **passed** | semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface-tint | 0 | Verifies that --color-selection-border is distinguishable at 3:1 contrast on --color-surface-tint. |
| **passed** | semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-selection-soft | 0 | Verifies that --color-selection-border is distinguishable at 3:1 contrast on --color-selection-soft. |
| **passed** | semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface-hover | 0 | Verifies that --color-selection-border is distinguishable at 3:1 contrast on --color-surface-hover. |
| **passed** | semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface-active | 0 | Verifies that --color-selection-border is distinguishable at 3:1 contrast on --color-surface-active. |
| **passed** | semantic color contrast tokens keeps --status-success-dot distinguishable at 3:1 on --status-success-bg | 0 | Verifies that --status-success-dot is distinguishable at 3:1 contrast on --status-success-bg. |
| **passed** | semantic color contrast tokens keeps --status-danger-dot distinguishable at 3:1 on --status-danger-bg | 0 | Verifies that --status-danger-dot is distinguishable at 3:1 contrast on --status-danger-bg. |
| **passed** | semantic color contrast tokens keeps --status-unknown-dot distinguishable at 3:1 on --status-unknown-bg | 0 | Verifies that --status-unknown-dot is distinguishable at 3:1 contrast on --status-unknown-bg. |
| **passed** | semantic color contrast tokens keeps --status-success-accent distinguishable at 3:1 on --status-success-bg | 0 | Verifies that --status-success-accent is distinguishable at 3:1 on --status-success-bg. |
| **passed** | semantic color contrast tokens keeps --status-running-accent distinguishable at 3:1 on --status-info-bg | 0 | Verifies that --status-running-accent is distinguishable at 3:1 contrast on --status-info-bg. |
| **passed** | semantic color contrast tokens keeps --status-info-accent distinguishable at 3:1 on --status-info-bg | 0 | Verifies that --status-info-accent is distinguishable at 3:1 contrast on --status-info-bg. |
| **passed** | semantic color contrast tokens keeps --status-partial-accent distinguishable at 3:1 on --status-warning-bg | 0 | Verifies that --status-partial-accent is distinguishable at 3:1 on --status-warning-bg. |
| **passed** | semantic color contrast tokens keeps --status-failed-accent distinguishable at 3:1 on --status-danger-bg | 0 | Verifies that --status-failed-accent is distinguishable at 3:1 contrast on --status-danger-bg. |

##### ui-kit/Controls.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Spinner announces loading | 639 | Verifies that Spinner exposes a status role named Loading. |
| **passed** | SortButton toggles direction on click | 198 | Verifies that clicking SortButton toggles its accessible name from Sort descending to Sort ascending. |
| **passed** | RefreshButton notifies clicks when idle | 106 | Verifies that clicking an idle RefreshButton calls onClick once. |
| **passed** | RefreshButton spins and disables while loading | 51 | Verifies that a loading RefreshButton is disabled and shows a Loading status spinner. |

##### ui-kit/directoryTree.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | extensionOf lowercases the extension and ignores dotfiles | 8 | Verifies that extensionOf lowercases .JSON to .json and returns empty for Makefile and .gitignore. |
| **passed** | flattenDirectory keeps the full path of every descendant | 3 | Verifies that flattenDirectory yields every descendant with its full cumulative path in order. |
| **passed** | flattenDirectory stores cumulative parent paths and depth | 1 | Verifies that a nested row stores parent paths [repo, repo/src], depth 2, and correct folder flags. |
| **passed** | listExtensions lists unique lowercased extensions of files only, sorted | 1 | Verifies that listExtensions returns sorted unique [.json, .py] from files only. |
| **passed** | listExtensions returns nothing for a tree without extensions | 1 | Verifies that listExtensions returns [] for a tree containing only the extensionless Makefile. |
| **passed** | activeGroupsOf keeps only the groups touching a real path | 2 | Verifies that activeGroupsOf drops a ghost group with no real path and returns [] for no groups. |
| **passed** | groupOf returns the first group holding the path | 1 | Verifies that groupOf returns the first overlapping group for a path and null when ungrouped. |
| **passed** | isFiltering is false only when nothing is set | 1 | Verifies that isFiltering is false only with empty query and ALL_EXTENSIONS, true otherwise. |
| **passed** | matchRows keeps the matches and their ancestors, forcing them open | 1 | Verifies that matchRows for 'helper' keeps the match plus ancestors and forces ancestor folders open. |
| **passed** | matchRows combines query and extension | 2 | Verifies that matchRows combines query and extension, returning settings.JSON for settings+.json and [] for app+.json. |
| **passed** | matchRows never matches extensionless files or folders by extension | 1 | Verifies that matchRows excludes extensionless files/folders from extension filtering, while ALL_EXTENSIONS keeps all rows. |
| **passed** | visibleRows returns everything without a match | 3 | Verifies that visibleRows with null match returns all rows when folders are open. |
| **passed** | visibleRows hides rows whose parents are closed | 1 | Verifies that visibleRows hides descendants of closed folders, leaving only root when all closed. |
| **passed** | rowClassName combines group, selection and flag independently | 1 | Verifies that directory rowClassName combines base, active, flagged, and group-tone classes independently. |
| **passed** | treeFromPaths nests the paths under the given root | 8 | Verifies that treeFromPaths nests src/lib/util.ts and README.md under the given root in order. |
| **passed** | treeFromPaths merges a folder that also appears as a file | 1 | Verifies that treeFromPaths merges a path listed as both folder and file into one folder node. |
| **passed** | treeFromPaths sorts folders before files, each alphabetically | 1 | Verifies that treeFromPaths sorts folders before files alphabetically at each level. |
| **passed** | treeFromPaths ignores blank, dot and trailing slash segments | 1 | Verifies that treeFromPaths ignores blank, './', and trailing-slash segments when building paths. |
| **passed** | treeFromPaths returns a root with no children for an empty list | 0 | Verifies that treeFromPaths with [] returns a root node with empty children. |
| **passed** | breadcrumbOf splits the path or returns nothing | 0 | Verifies that breadcrumbOf splits a path into segments and returns [] for null. |

##### ui-kit/DirectoryTree.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | DirectoryTree refresh hides the refresh control without a handler | 865 | Verifies that DirectoryTree shows no Refresh button when no onRefresh handler is provided. |
| **passed** | DirectoryTree refresh blocks filters and duplicate refreshes until reloading finishes | 922 | Verifies that during refresh the tree is aria-busy, filter/refresh are disabled, duplicates are blocked, then re-enabled. |
| **passed** | DirectoryTree refresh re-enables the controls when the refresh fails | 392 | Verifies that after onRefresh rejects, the Refresh button and name filter are enabled again. |
| **passed** | DirectoryTree filters lists the extensions found in the tree | 356 | Verifies that the extension filter lists .json and .py options found in the tree, with no empty extension. |
| **passed** | DirectoryTree filters reveals name matches and their ancestors inside collapsed folders | 334 | Verifies that typing 'helper' reveals helper.py with src/nested ancestors and hides non-matching files. |
| **passed** | DirectoryTree filters filters by extension | 358 | Verifies that selecting .py keeps app.py/helper.py and excludes settings.json and extensionless Makefile. |
| **passed** | DirectoryTree filters combines name and extension filters | 539 | Verifies that combining name 'helper' with .py extension keeps only helper.py. |
| **passed** | DirectoryTree filters clears the filters when nothing matches | 286 | Verifies that a no-match filter shows 'No entries match the filter' and Clear resets the input and rows. |
| **passed** | DirectoryTree filters opens an overflow menu with working filter controls | 564 | Verifies that More filters opens a menu whose name input filters the tree to helper.py only. |
| **passed** | DirectoryTree filters closes the overflow menu with escape | 264 | Verifies that Escape closes the More filters overflow menu. |
| **passed** | DirectoryTree starts with only the root expanded and nothing selected | 82 | Verifies that DirectoryTree initially shows only root repo, hides src children, and reports no file selected. |
| **passed** | DirectoryTree expands folders and selects files | 270 | Verifies that clicking nested reveals b.ts and clicking b.ts selects it with breadcrumb repo/src/nested/b.ts. |
| **passed** | DirectoryTree shows the group legend at the bottom only when groups are provided | 96 | Verifies that without groups no legend/tags show, and with groups row tags appear plus one legend entry per group. |
| **passed** | DirectoryTree colours every grouped path, folders included | 61 | Verifies that grouped folder and file paths show their group labels while ungrouped src shows none. |
| **passed** | DirectoryTree shows flagged on top of the group colour | 41 | Verifies that a flagged grouped path shows both critical and flagged, while other grouped files show no flagged. |
| **passed** | DirectoryTree keeps selection orthogonal to both axes | 134 | Verifies that selecting a grouped file keeps its group label and a flagged file elsewhere keeps flagged. |
| **passed** | DirectoryTree first group wins when a path belongs to two groups | 38 | Verifies that a path in two groups shows only the first group's label. |
| **passed** | DirectoryTree ignores groups and flags that do not exist | 27 | Verifies that ghost group and flagged paths not in the tree show no labels. |
| **passed** | DirectoryTree notifies the selected file without notifying folders | 243 | Verifies that onSelectFile is not called for a folder click but is called with repo/src/a.ts for a file. |
| **passed** | DirectoryTree keeps collapsing folders when no filter is active | 223 | Verifies that clicking src collapses its children and clicking again re-expands a.ts without filters. |
| **passed** | grouped and flagged trees shows flagged markers without any group | 66 | Verifies that with only flaggedPaths, exactly the two flagged files show flagged markers. |
| **passed** | grouped and flagged trees reloads the directory and shows the new entry | 547 | Verifies that Refresh reloads the harness tree, shows generated-1.ts at revision 1, and keeps flagged markers. |
| **passed** | grouped and flagged trees keeps selection independent per instance | 209 | Verifies that selecting README.md in one DirectoryTree does not change the other instance's engine.ts selection. |

##### ui-kit/Drawer.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Drawer renders nothing when closed and exposes its content when opened | 907 | Verifies that a closed Drawer renders no dialog, and an open one is aria-modal with description, wide class, and footer. |
| **passed** | Drawer isolates the background, locks scroll and restores both state and opener focus | 568 | Verifies that opening makes background inert and locks scroll, and closing after Escape restores both and opener focus. |
| **passed** | Drawer keeps Tab focus inside and does not reset focus while editing | 637 | Verifies that Tab wraps inside the Drawer and typing in the Name input does not reset focus. |
| **passed** | Drawer closes with the cross or backdrop, but not when clicking content | 186 | Verifies that clicking content does not close, while the Close cross and backdrop each call onClose. |
| **passed** | Drawer can disable backdrop closing while still allowing Escape | 97 | Verifies that with closeOnOverlay false, backdrop click does not close but Escape does. |
| **passed** | Drawer restores scroll and background interaction when unmounted while open | 16 | Verifies that unmounting an open Drawer removes inert and restores the original body overflow. |
| **passed** | Drawer finishes closing after the slide animation and cancels cleanup on reopening | 383 | Verifies that reopening during slide-out cancels cleanup, and only the final animationEnd removes the dialog. |
| **passed** | Drawer reverses native animation timelines without recreating or resetting them | 42 | Verifies that Drawer reverses panel/backdrop WAAPI playbackRate without recreating animations, then cancels them on finish. |

##### ui-kit/DropdownLinks.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | DropdownLinks provides real external links and closes without changing the trigger label | 1029 | Verifies that an external link has href, target _blank and rel noopener, disabled items are absent, and click closes restoring focus. |
| **passed** | DropdownLinks navigates by keyboard, skips unavailable items and restores focus with Escape | 304 | Verifies that ArrowDown/Home/End move between available links skipping disabled Reports, and Escape closes restoring trigger focus. |
| **passed** | DropdownLinks closes when tabbing out or clicking outside and navigates internally | 656 | Verifies that tabbing out or clicking outside closes the menu, and an internal link navigates to the Settings page. |
| **passed** | DropdownLinks supports an empty menu and a disabled trigger | 121 | Verifies that a disabled trigger does not open, and an empty menu shows its empty text. |

##### ui-kit/DropdownMenu.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | DropdownMenu reports the chosen option and closes restoring focus | 913 | Verifies that selecting Classic audit reports 'classic', disables Deep review, closes, and restores trigger focus. |
| **passed** | DropdownMenu marks the selected option and navigates by keyboard skipping disabled items | 333 | Verifies that the selected item has aria-current, arrows/Home/End skip disabled items, and Escape closes restoring focus. |
| **passed** | DropdownMenu closes when tabbing out or clicking outside and supports empty and loading states | 664 | Verifies that tab-out/outside click closes, empty menu shows text, and loading trigger is disabled without opening. |

##### ui-kit/FilterTabs.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | FilterTabs blocks click and keyboard selection while disabled | 663 | Verifies that disabled FilterTabs render disabled tabs and neither click nor ArrowRight calls onChange. |
| **passed** | FilterTabs moves focus and selection with arrows, Home and End | 199 | Verifies that ArrowRight/Home/End move focus and aria-selected between tabs with roving tabindex wrapping to All. |
| **passed** | FilterTabs switches tabs on click | 82 | Verifies that clicking the Running tab calls onChange with 'running'. |

##### ui-kit/FormControls.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | form controls toggles an indeterminate checkbox with the keyboard | 814 | Verifies that an indeterminate Checkbox reports true on Space via keyboard. |
| **passed** | form controls keeps disabled controls unchanged and associates validation messages | 291 | Verifies that disabled Checkbox/Switch clicks do not call onChange, and the Switch error is its accessible description with aria-invalid. |
| **passed** | form controls toggles a switch and moves between radio choices using arrow keys | 383 | Verifies that Space checks the Switch and ArrowRight moves radio selection from HTTPS to SSH. |
| **passed** | form controls navigates the combobox, skips disabled options, and commits only on Enter | 277 | Verifies that Combobox arrows skip the disabled option without calling onChange, and Enter commits 'three' and closes. |
| **passed** | form controls supports type-ahead, Escape, outside dismissal, and clicking combobox options | 575 | Verifies that typing 'g' highlights Google, Escape/outside click dismiss without committing, and clicking Anthropic commits 'a'. |

##### ui-kit/IconButton.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | IconButton requires and exposes its accessible label while forwarding button props | 823 | Verifies that IconButton exposes its ariaLabel as accessible name, forwards title/onClick, and defaults to outline md classes. |
| **passed** | IconButton applies explicit compact ghost and pagination variants | 85 | Verifies that compact ghost and pagination IconButtons get their sm, ghost, and pagination variant classes. |

##### ui-kit/ItemList.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ItemList renders the default name and description template | 738 | Verifies that ItemList renders each entry's name and description as options by default. |
| **passed** | ItemList toggles ids in multiple mode | 316 | Verifies that in multiple mode aria-selected reflects selection and clicking claude-3 adds it to selected ids. |
| **passed** | ItemList toggles from the keyboard | 107 | Verifies that pressing Enter on a focused option toggles its id into the selection. |
| **passed** | ItemList keeps a single selection in single mode | 77 | Verifies that single mode is not multiselectable and clicking another option replaces the selection. |
| **passed** | ItemList shows the empty text without options | 14 | Verifies that an empty ItemList shows emptyText and renders no options. |
| **passed** | ItemList shows skeletons while loading instead of options | 22 | Verifies that a loading ItemList shows skeleton elements and no options. |
| **passed** | ItemList accepts a custom template instead of the default one | 17 | Verifies that a custom renderItem replaces the default name/description template. |
| **passed** | ItemListItem hides the description when it is missing | 13 | Verifies that ItemListItem shows name and description when present, and only the name when description is omitted. |

##### ui-kit/ItemSearcher.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ItemSearcher blocks already-open options and blur commits when disabled during editing | 1081 | Verifies that disabling mid-edit disables input/options and blocks click and blur commits until re-enabled. |
| **passed** | ItemSearcher filters the list while typing | 402 | Verifies that typing 'feature' filters options to feature-a and hides main. |
| **passed** | ItemSearcher shows every item when opening with staged text | 174 | Verifies that opening with staged selected text 'main' still shows both main and feature-a options. |
| **passed** | ItemSearcher selects an item from the filtered list | 334 | Verifies that clicking filtered feature-a calls onSelect, closes options, and sets input value to feature-a. |
| **passed** | ItemSearcher selects a typed id directly with Enter | 299 | Verifies that typing a new id and pressing Enter calls onSelect with that id and closes options. |
| **passed** | ItemSearcher stages a typed id on blur without Enter | 267 | Verifies that blurring after typing hotfix-9 calls onSelect with it and keeps the input value. |
| **passed** | ItemSearcher clears the input restoring every item | 368 | Verifies that Clear search empties the input, restores all items, and removes the clear button. |
| **passed** | ItemSearcher keeps loading more while searching | 199 | Verifies that Load more calls onLoadMore once while the search list remains available. |
| **passed** | ItemSearcher disables the input and toggle when disabled | 28 | Verifies that a disabled ItemSearcher disables both the search input and the Open items toggle. |
| **passed** | ItemSearcher renders the floating label and loading state | 44 | Verifies that loading ItemSearcher shows the Commit label and Loading, disables its button, and hides search/empty text. |
| **passed** | ItemSearcher shows the empty text without matches | 186 | Verifies that typing a non-matching query shows 'No matches'. |
| **passed** | ItemSearcher marks the compact density while preserving the search control | 28 | Verifies that size compact sets data-size compact on the searcher while keeping the search input. |

##### ui-kit/ItemSelector.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | ItemSelector supports arrow-key selection, Escape focus restoration and tabbing out | 1258 | Verifies that ArrowDown/Enter selects feature-a restoring trigger focus, Escape closes, and shift-tabbing out closes. |
| **passed** | ItemSelector opens the list on button press and closes on select | 281 | Verifies that opening shows the selected main option with its detail, and clicking feature-a selects it and closes. |
| **passed** | ItemSelector refreshes the list when the dropdown opens | 269 | Verifies that onOpen is called once when the dropdown opens and not again on selection. |
| **passed** | ItemSelector shows the placeholder without selection | 43 | Verifies that without a selection the trigger button is named 'Select an item'. |
| **passed** | ItemSelector marks the compact density without changing the selected value | 43 | Verifies that size compact sets data-size compact while the trigger still shows main. |
| **passed** | ItemSelector appends more items through load more without closing | 170 | Verifies that Load more calls onLoadMore once and the options list stays open. |
| **passed** | ItemSelector disables load more while loading | 118 | Verifies that while loadingMore, Load more shows Loading and clicking it does not call onLoadMore. |
| **passed** | ItemSelector shows the empty text without items | 64 | Verifies that opening with no items shows 'No items yet'. |
| **passed** | ItemSelector renders the floating label and loading state | 76 | Verifies that loading ItemSelector shows the Branch label and Loading with a disabled button. |

##### ui-kit/MermaidDiagram.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | MermaidDiagram renders the SVG on success | 799 | Verifies that on mocked mermaid.render success, MermaidDiagram shows an img with the label from the returned SVG. |
| **passed** | MermaidDiagram falls back to the source when rendering fails | 89 | Verifies that when mermaid.render rejects, the raw chart source is shown and no img is rendered. |
| **passed** | MermaidDiagram re-renders when the chart changes | 92 | Verifies that rerendering with a new chart calls mermaid.render again with the new source. |

##### ui-kit/Modal.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Modal renders nothing when closed | 144 | Verifies that a closed Modal renders no dialog and none of its content. |
| **passed** | Modal renders its content as a dialog when open | 740 | Verifies that an open Modal shows its content inside a dialog named by its label. |
| **passed** | Modal closes on Escape | 57 | Verifies that pressing Escape calls onClose once for an open Modal. |
| **passed** | Modal closes on overlay click but not on dialog click | 224 | Verifies that clicking dialog content does not close, but clicking the overlay calls onClose once. |
| **passed** | Modal renders the title with a closing cross | 132 | Verifies that Modal shows its title and the Close cross calls onClose once. |
| **passed** | Modal only closes with the cross when backdrop and Escape dismissal are disabled | 316 | Verifies that with backdrop/Escape dismissal disabled, only the Close cross calls onClose. |

##### ui-kit/Pagination.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Pagination renders nothing on a single page | 69 | Verifies that Pagination with pageCount 1 renders an empty container. |
| **passed** | Pagination shows the current page and navigates | 863 | Verifies that Pagination shows 'Page 2 of 3' and Next/Previous call onChange with 3 and 1. |
| **passed** | Pagination disables the edges | 135 | Verifies that Previous is disabled on page 1 and Next is disabled on the last page. |

##### ui-kit/Sidebar.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Sidebar animates resizing and reverses from the visible width on a rapid toggle | 1014 | Verifies that collapsing animates 220px to 48px, a rapid expand cancels and reverses from the visible 140px to 220px. |
| **passed** | Sidebar shows details while expanded | 58 | Verifies that an expanded Sidebar shows its title and item labels Home and Settings. |
| **passed** | Sidebar hides details when collapsed | 156 | Verifies that collapsing hides the title and item labels and shows the Expand sidebar button. |
| **passed** | Sidebar notifies the selected item | 125 | Verifies that clicking Settings calls onSelect with 'settings'. |
| **passed** | Sidebar persists the collapsed state through storage | 177 | Verifies that collapsed state persists via storageKey across unmount/remount, staying collapsed. |
| **passed** | Sidebar translates the accessible toggle names and section label | 197 | Verifies that in Spanish the navigation is 'Secciones de Menu' and toggle names are Contraer/Expandir barra lateral. |

##### ui-kit/SplitView.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | SplitView renders both panes with the initial ratio | 661 | Verifies that SplitView renders both panes with aria-valuenow 40 for initialRatio 0.4. |
| **passed** | SplitView clamps the initial ratio to the minimum | 52 | Verifies that initialRatio 0.99 is clamped to aria-valuenow 80. |
| **passed** | SplitView moves with the arrow keys within the limits | 277 | Verifies that ArrowRight/Left move the SplitView separator from 50 to 55 then to 45. |
| **passed** | SplitView jumps to the edges with home and end | 180 | Verifies that End jumps the separator to 80 and Home jumps it to 20. |
| **passed** | SplitView drags the handle with the pointer inside the limits | 41 | Verifies that dragging the SplitView handle clamps aria-valuenow to 80 then 20 at the edges. |
| **passed** | SplitView ignores moves without a drag and non-primary buttons | 64 | Verifies that pointer moves without a drag or with a non-primary button do not move the SplitView separator. |

##### ui-kit/Surface.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | shared surfaces preserves Card and Panel classes and default surface tones | 134 | Verifies that Card keeps ui-card/ui-surface-card and Panel replaces it with ui-panel/ui-surface-tinted. |
| **passed** | shared surfaces applies explicit layout, spacing, alignment, padding and Panel tone variants | 21 | Verifies that Card layout/gap/align/padding variants and Panel subtle tone plus custom class are applied. |

##### ui-kit/TextInput.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | TextInput reports typed text through onChange | 1263 | Verifies that typing into a controlled TextInput updates its value through onChange. |
| **passed** | TextInput can be disabled | 62 | Verifies that a disabled TextInput renders a disabled textbox. |
| **passed** | TextInput renders a floating legend only when labeled | 43 | Verifies that no legend shows without a label, and with label the legend text and label association appear. |
| **passed** | TextInput hides password values | 12 | Verifies that type=password TextInput renders an input of type password. |

##### ui-kit/Toast.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Toast shows a success message | 631 | Verifies that a success Toast shows its message in a status role. |
| **passed** | Toast announces errors as alerts | 41 | Verifies that an error Toast shows its message in an alert role. |
| **passed** | Toast closes through its button | 481 | Verifies that clicking the Toast Close button calls onClose once. |
| **passed** | Toast hides the close button when onClose is missing | 10 | Verifies that without onClose, Toast renders no Close button. |
| **passed** | Toast dismisses itself after its duration | 332 | Verifies that Toast auto-calls onClose after its durationMs elapses. |
| **passed** | Toast pauses dismissal while hovered | 66 | Verifies that hovering pauses Toast auto-dismissal, and mouse-out lets the timer call onClose. |
| **passed** | Toast offers an expander for long messages | 139 | Verifies that a long Toast message offers Show more, which toggles to Show less when expanded. |

##### ui-kit/Tooltip.test.tsx

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | Tooltip positions the tooltip to the left when requested | 747 | Verifies that with placement left and mocked bounds, the tooltip is positioned at left 192px on hover. |
| **passed** | Tooltip shows a linked tooltip on hover and hides it on leave | 414 | Verifies that hover shows the tooltip linked via aria-describedby, and leaving hides it. |
| **passed** | Tooltip supports keyboard focus, Escape and blur without stealing focus | 866 | Verifies that tab focus shows the tooltip, Escape dismisses it keeping focus, and tabbing away hides it. |
| **passed** | Tooltip stays visible while hovering the tooltip itself | 446 | Verifies that moving the pointer onto the tooltip keeps it visible until leaving the tooltip. |
| **passed** | Tooltip does not display when disabled | 118 | Verifies that a disabled Tooltip shows nothing on hover/focus and sets no aria-describedby. |
| **passed** | Tooltip cancels disappearance when the pointer returns during the exit | 524 | Verifies that returning the pointer during exit cancels closing (data-closing false), then leaving hides it. |

##### ui-kit/useAsyncAction.test.ts

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | useAsyncAction is loading while the action runs | 110 | Verifies that useAsyncAction loading is false before, true while the deferred action runs, and false after it resolves. |
| **passed** | useAsyncAction ignores a second run while busy | 15 | Verifies that a second concurrent run() while busy does not invoke the action again (called once). |
| **passed** | useAsyncAction settles quietly after unmount | 24 | Verifies that resolving after unmount produces no console.error output. |
| **passed** | useAsyncAction surfaces action errors and stops loading | 7 | Verifies that a throwing action sets error to 'Clone failed' and loading back to false. |
| **passed** | useAsyncAction times out instead of blocking forever and allows retry | 69 | Verifies that timeoutMs 20 yields a localized timeout error, stops loading, and a later retry succeeds clearing the error. |

