# Informe de tests unitarios — Veraud

Generado: 2026-12-05T02:37:40.379Z

Ejecución de todas las suites unitarias desde `tests/units/`, con el resultado de cada test.

## Resultado final

**3051 tests · 3004 passed (98.5 %) · 44 failed · 3 skipped.**

Los fallos se detallan por aplicación. Versión imprimible: [unit-tests-report.pdf](./unit-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

## Resumen por aplicación

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| backend | 205 | 205 | 0 | 0 | 21.9 | [backend.log](./backend.log) | [backend.json](./backend.json) |
| frontend | 1125 | 1123 | 2 | 0 | 150.8 | [frontend.log](./frontend.log) | [frontend.json](./frontend.json) |
| agent-server | 1721 | 1676 | 42 | 3 | 378.4 | [agent-server.log](./agent-server.log) | [agent-server.json](./agent-server.json) |

## Capturas reales de Windows Terminal

Captura final de cada corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Resumen de las corridas](./summary-all.png)

| app | captura final | metadatos |
| --- | --- | --- |
| backend | [backend-screenshot.png](./backend-screenshot.png) | [backend-metadata.json](./backend-metadata.json) |
| frontend | [frontend-screenshot.png](./frontend-screenshot.png) | [frontend-metadata.json](./frontend-metadata.json) |
| agent-server | [agent-server-screenshot.png](./agent-server-screenshot.png) | [agent-server-metadata.json](./agent-server-metadata.json) |

## backend

Comando: `node --import tsx --test --test-reporter=spec --test-reporter=junit --test-reporter-destination=stdout --test-reporter-destination=C:\Users\Duck\Desktop\Taller\veraud\tests\units\backend.junit.xml C:\Users\Duck\Desktop\Taller\veraud\tests\units\backend\agent-execution\agent-execution.monitor.test.ts… (3812 caracteres)`

Captura de consola: [backend.log](./backend.log) · Resultado crudo: [backend.junit.xml](./backend.junit.xml)

Captura real de WT: ![backend](./backend-screenshot.png)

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

## frontend

Comando: `npx vitest run --dir ../tests/units/frontend --reporter=default --reporter=json --outputFile.json=C:\Users\Duck\Desktop\Taller\veraud\tests\units\reports\raw\frontend.json`

Captura de consola: [frontend.log](./frontend.log) · Resultado crudo: [frontend-results.json](./frontend-results.json)

Captura real de WT: ![frontend](./frontend-screenshot.png)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| agent-monitor | 14 | 14 | 0 | 0 |
| audit-monitor | 121 | 121 | 0 | 0 |
| features | 489 | 489 | 0 | 0 |
| i18n | 40 | 40 | 0 | 0 |
| infrastructure | 26 | 26 | 0 | 0 |
| pages | 153 | 151 | 2 | 0 |
| task-manager | 23 | 23 | 0 | 0 |
| ui-kit | 259 | 259 | 0 | 0 |

### Fallos: 2

| test | categoría | duración (ms) | error |
| --- | --- | --- | --- |
| ProjectDetailPage shows an empty structural graph in its own section, separate from audit setup | pages | 528 |     at file:///C:/Users/Duck/Desktop/Taller/veraud/frontend/node_modules/.pnpm/vitest@5.0.3_@types+node@24_8c796c68c02f086848c8a70c51909164/node_modules/vitest/dist/chunks/run.BTlFXlnv.js:2783:20 |
| ProjectDetailPage opens dedicated audit results and keeps the Audits sidebar selected (direct: false) | pages | 1166 |                     rx |

## agent-server

Comando: `uv run --directory agent-server python -m pytest ..\tests\units\agent-server --junitxml=C:\Users\Duck\Desktop\Taller\veraud\tests\units\reports\raw\agent-server.junit.xml --ignore=../tests/units/agent-server/repository_runtime/test_retry_hints.py -q`

Captura de consola: [agent-server.log](./agent-server.log) · Resultado crudo: [agent-server.junit.xml](./agent-server.junit.xml)

Captura real de WT: ![agent-server](./agent-server-screenshot.png)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| architecture | 510 | 493 | 15 | 2 |
| configuration | 105 | 100 | 5 | 0 |
| http | 29 | 22 | 7 | 0 |
| pipeline | 478 | 470 | 8 | 0 |
| project-analysis | 124 | 122 | 1 | 1 |
| reporting | 114 | 114 | 0 | 0 |
| repository-runtime | 107 | 107 | 0 | 0 |
| security | 62 | 58 | 4 | 0 |
| verification-suite | 192 | 190 | 2 | 0 |

### Fallos: 42

| test | categoría | duración (ms) | error |
| --- | --- | --- | --- |
| test_architecture_boundary_investigation::test_tool_count_caps_are_disabled_without_disabling_usage_or_other_limits | architecture | 64 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_architecture_boundary_investigation::test_finite_tool_limits_can_be_explicitly_reenabled | architecture | 62 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_architecture_boundary_investigation::test_unlimited_default_is_boundary_only_and_repository_defaults_remain_limited | architecture | 5 | AttributeError: 'BoundaryConfig' object has no attribute 'unlimited_tool_calls' |
| test_architecture_boundary_investigation::test_global_model_budget_marks_remaining_tasks_inconclusive | architecture | 74 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_architecture_boundary_investigation::test_model_and_task_call_caps_are_disabled_including_indirect_graph_step_cap | architecture | 71 | ValueError: The repository budget must permit at least four model calls. |
| test_architecture_boundary_investigation::test_blackboard_publishes_evidence_not_provisional_candidates_as_findings | architecture | 93 | KeyError: 'investigation' |
| test_architecture_boundary_planning::test_local_configuration_defaults_levels_and_parent_compatibility | architecture | 4 |  +  where False = isinstance(BoundaryConfig(provider_request_timeout_seconds=90, max_provider_retries=4, provider_request_interval_seconds=0, provi...tions=15, max_component_probes_per_group_pair=2, max_integration_scan_ |
| test_architecture_boundary_runner::test_doc_driven_loads_canonical_context_into_request[architecture_boundary_doc_driven] | architecture | 9 |   Use -v to get more diff |
| test_architecture_context_extraction::test_extraction_exception_is_logged_and_empty_knowledge_skips_coverage | architecture | 6496 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052B4AE030>.text |
| test_architecture_context_extraction::test_invalid_citation_does_not_discard_valid_claim_or_prior_knowledge | architecture | 14 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052B4AD590>.text |
| test_architecture_context_extraction::test_compact_coverage_overflow_is_explicit_and_does_not_truncate | architecture | 11 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052AA51950>.text |
| test_architecture_context_extraction::test_cross_section_evidence_ids_are_rejected_and_section_is_failed | architecture | 11 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052ADDA850>.text |
| test_architecture_context_extraction::test_coverage_exception_is_logged_and_call_has_coverage_stage | architecture | 9 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052B27E8A0>.text |
| test_project_architecture_definition.TestHooksAdapter::test_tracks_rows_and_ignores_diagram_node | architecture | 6 |     Failed and 'boom' in (('Error details withheld because their safety could not be verified.'))) |
| test_project_architecture_definition.TestHooksAdapter::test_skipped_stage_closes_its_row_instead_of_hanging | architecture | 5 | AssertionError: assert 'Skipped' in (('Error details withheld because their safety could not be verified.')) |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[calls-4] | configuration | 7 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[context-0] | configuration | 6 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[local_tokens-0] | configuration | 7 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[shared_tokens-0] | configuration | 6 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[unlimited_tokens-1] | configuration | 5 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_openapi_contracts::test_portal_and_exact_operation_coverage | http | 1518 |   ...Full output truncated (9 lines hidden), use '-vv' to show |
| test_openapi_contracts::test_status_and_list_responses | http | 23 |   Use -v to get more diff |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error0-404] | http | 18 |   Use -v to get more diff |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error1-422] | http | 16 |   Use -v to get more diff |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error2-422] | http | 15 |   Use -v to get more diff |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error3-422] | http | 16 |   Use -v to get more diff |
| test_openapi_contracts::test_unknown_agent_schema | http | 16 |   Use -v to get more diff |
| test_execution_failures::test_hierarchy_call_envelopes_reserve_full_initial_wave | pipeline | 20 | AttributeError: 'types.SimpleNamespace' object has no attribute 'investigator_selection' |
| test_maintainability_context_input::test_saved_partial_context_is_forwarded_without_promoting_coverage | pipeline | 6 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_real_catalog_contains_only_documentary_boundary_v2 | pipeline | 73 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_catalogs_bind_real_contracts_and_discovery_does_not_construct_agents | pipeline | 6 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_catalog_override_cannot_reintroduce_legacy_investigators[responsibility] | pipeline | 75 | Failed: DID NOT RAISE ValueError |
| test_modularity_v2_plan_assessment::test_manager_advertises_only_the_actual_documentary_boundary_capabilities | pipeline | 7 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_manager_default_node_state_discovers_modularity | pipeline | 73 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[responsibility] | pipeline | 10 | AssertionError: Unknown selection must fail before loading a provider. |
| test_graph_extraction::test_graph_jobs_report_failure_and_cancel_without_exposing_exception | project-analysis | 9 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x00000205662D97F0>.text |
| test_security_verifier::test_confirmed_vulnerabilities_carry_the_test_code_that_found_them | security | 1705 | KeyError: 'outcome' |
| test_security_verifier::test_secrets_are_confirmed_by_a_black_box_test_without_exposing_the_value | security | 1676 | KeyError: 'test_kind' |
| test_security_verifier::test_seed_reexecutes_only_changed_files_and_resolved_findings_drop_the_code | security | 3271 | KeyError: 'test_kind' |
| test_security_verifier::test_evidence_report_is_read_only_and_documents_the_basis | security | 1803 | assert 'Prueba de integración que confirma la vulnerabilidad' in "Informe de evidencias de seguridad\n\n1. Metodología\nDetección: SAST por reglas (inyección SQL, deserialización inse... 'requests' catalogada\nLínea dete |
| test_finding_resolution_scenarios::test_all_34_patches_and_control_run_independently_and_preserve_oracle | verification-suite | 586 |  +    where {'C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-o20vhnzq\\repository'} = set(['C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-o20vhnzq\\repository']) |
| test_verification_suite_http::test_verification_suite_http_lifecycle | verification-suite | 190 |  +  where 500 = <Response [500 Internal Server Error]>.status_code |

## Inventario de tests

Fecha: 2026-12-05T02:37:40.309Z

Resultados: `{passed: 3004, failed: 44, skipped: 3, total: 3051}`

Un test por línea, agrupado por aplicación y archivo. Los no-passed incluyen el último mensaje de error.

### backend

#### tests/units/backend/config/ai-provider.service.test.ts

[passed] maskApiKey::hides everything but the last four characters (2 ms)
[passed] AiProviderService providers::lists seeded providers with masked credentials (3 ms)
[passed] AiProviderService providers::marks models and credentials assigned to an agent (1 ms)
[passed] AiProviderService providers::rejects unknown providers (2 ms)
[passed] AiProviderService models::renames in-use models but rejects duplicates and foreign ids (3 ms)
[passed] AiProviderService models::creates a model trimming its name (1 ms)
[passed] AiProviderService models::rejects duplicate and invalid model names (1 ms)
[passed] AiProviderService models::deletes a model of the same provider (1 ms)
[passed] AiProviderService models::rejects deleting missing, foreign or in-use models (1 ms)
[passed] AiProviderService credentials::renames credentials without changing the key unless a replacement is supplied (5 ms)
[passed] AiProviderService credentials::creates a credential returning only its preview (1 ms)
[passed] AiProviderService credentials::rejects duplicate and invalid credentials (1 ms)
[passed] AiProviderService credentials::deletes a credential of the same provider (1 ms)
[passed] AiProviderService credentials::rejects deleting missing, foreign or in-use credentials (1 ms)

#### tests/units/backend/config/cors-origins.test.ts

[passed] CORS origin normalization::adds https to a bare Cloudflare Quick Tunnel hostname (4 ms)
[passed] CORS origin normalization::removes trailing slashes and paths (1 ms)
[passed] CORS origin normalization::uses http for local development hosts (1 ms)
[passed] CORS origin normalization::accepts comma-separated values, trims, and deduplicates (1 ms)
[passed] CORS origin normalization::ignores blanks and invalid entries (1 ms)

#### tests/units/backend/config/workspace.test.ts

[passed] workspace resolution::finds the repo root by git marker from any nested package (8 ms)
[passed] workspace resolution::falls back to the historical layout without a git marker (4 ms)
[passed] workspace resolution::prefers the explicit override (1 ms)

#### tests/units/backend/infrastructure/direct-input.guard.test.ts

[passed] direct input guard::passes inputs without root_path through untouched (2 ms)
[passed] direct input guard::resolves a relative root_path inside the workspace (1 ms)
[passed] direct input guard::rejects traversal outside the workspace (2 ms)
[passed] direct input guard::rejects a sibling sharing a string prefix with the workspace (1 ms)
[passed] direct input guard::fails the checkout check when the folder is missing or empty (2 ms)
[passed] direct input guard::accepts a checkout with content (13 ms)

#### tests/units/backend/infrastructure/git.executor.test.ts

[passed] git executor::accepts new SSH hosts non-interactively and retains the external SSH environment (5 ms)
[passed] git executor::reports captured SSH authentication errors instead of waiting for terminal input (205 ms)
[passed] git executor::times out remote commands and terminates their child process tree (2361 ms)
[passed] git executor::formats arguments with spaces, quotes and empty values unambiguously (2 ms)
[passed] git executor::uses depth 1 only for shallow clones over HTTPS and SSH (2 ms)
[passed] git executor::builds argv without shell interpolation (1 ms)
[passed] git executor::marks only clone and pull as mutating (1 ms)
[passed] git executor::describes the execution resolving the workspace folder (1 ms)

#### tests/units/backend/infrastructure/github.client.test.ts

[passed] parseGithubUrl::parses a plain repo url (7 ms)
[passed] parseGithubUrl::trims .git suffix, slashes and extra path noise (1 ms)
[passed] parseGithubUrl::rejects non-github hosts (1 ms)
[passed] parseGithubUrl::accepts GitHub SSH URLs without consulting the public API (4 ms)
[passed] parseGithubUrl::rejects malformed and unexpected Git/SSH addresses (1 ms)
[passed] parseGithubUrl::rejects urls without owner and repo (1 ms)
[passed] GithubClient.checkAccess::returns metadata when the repo exists (78 ms)
[passed] GithubClient.checkAccess::throws when the repo is missing (3 ms)

#### tests/units/backend/infrastructure/registerApiSchemas.test.ts

[passed] shared API schemas::resolves every schema and converts nullable fields and references to OpenAPI 3.0 (2443 ms)
[passed] shared API schemas::serializes nested public provider responses without exposing stored API keys (32 ms)
[passed] shared API schemas::preserves Date serialization, nullable task fields and the existing success spelling (30 ms)

#### tests/units/backend/infrastructure/registerAsyncApi.test.ts

[passed] AsyncAPI portal::serves the generated specification and local assets alongside Swagger (2957 ms)
[passed] AsyncAPI portal::loads the same-origin spec, shows ws/wss addresses and handles HTTP errors (29 ms)

#### tests/units/backend/infrastructure/responseSerializationAudit.test.ts

[passed] response serialization audit::detects fields silently removed by a response schema (502 ms)
[passed] response serialization audit::accepts normal Date conversion, nulls and empty 204 responses (27 ms)

#### tests/units/backend/infrastructure/service.task-executor.test.ts

[passed] service tasks::runs registered procedures with context, persisted states and events, without CLI or project sync (25 ms)
[passed] service tasks::supports async service calls and handlers with no return value (2 ms)
[passed] service tasks::can call an HTTP service without launching a command (159 ms)
[passed] service tasks::fails unknown handlers without leaving queued rows or executing arbitrary work (2 ms)
[passed] service tasks::persists service failure safely, releases its locks and continues the queue (8 ms)
[passed] service tasks::does not execute work if its Running state cannot be persisted and releases the queue (2 ms)
[passed] service tasks::lets independent services run during clone, but checkout readers wait (3 ms)
[passed] service tasks::fails checkout-dependent services if clone fails, without invoking them (9 ms)
[passed] service tasks::shares checkout locks with Git and does not let a later reader overtake a writer (5 ms)
[passed] service tasks::serializes a service group across projects without blocking unrelated work (2 ms)

#### tests/units/backend/infrastructure/status.test.ts

[passed] status endpoint::reports the agent server online (9859 ms)
[passed] status endpoint::reports the agent server offline (5065 ms)
[passed] status endpoint::reports unknown without a configured url (3149 ms)

#### tests/units/backend/infrastructure/task-git.test.ts

[passed] TaskRunner git commands::lists local branches without touching project status (2387 ms)
[passed] TaskRunner git commands::resolves a branch hash without touching project status (1577 ms)
[passed] TaskRunner git commands::lists commits with pagination (2164 ms)
[passed] TaskRunner git commands::checks out a commit detached with force (2182 ms)
[passed] TaskRunner git commands::re-attaches a detached HEAD by checking out a branch (2290 ms)
[passed] TaskRunner git commands::lists the files tracked at HEAD without touching the project status (1213 ms)
[passed] TaskRunner git commands::returns the whole listing even when it does not fit in the log trail (2425 ms)
[passed] TaskRunner git commands::fails cleanly for unknown branches (1223 ms)

#### tests/units/backend/infrastructure/task.runner.test.ts

[passed] TaskRunner.enqueue::clones only the latest commit in shallow mode and all history in full mode (2971 ms)
[passed] TaskRunner.enqueue::announces the queued task before running it (115 ms)
[passed] TaskRunner.enqueue::marks an SSH clone as failed and preserves the public-key diagnostic (4 ms)
[passed] TaskRunner.enqueue::marks the project READY on success (630 ms)
[passed] TaskRunner.enqueue::pulls an existing checkout keeping its branch (1979 ms)
[passed] TaskRunner.enqueue::fetches without moving a detached HEAD while marking sync (1707 ms)

#### tests/units/backend/infrastructure/task.scheduler.test.ts

[passed] TaskRunner scheduling::keeps clones FIFO while unrelated queries run in parallel (27 ms)
[passed] TaskRunner scheduling::blocks commands for both queued and active clones of their project (5 ms)
[passed] TaskRunner scheduling::allows concurrent reads but does not let reads overtake a waiting writer (4 ms)
[passed] TaskRunner scheduling::makes pull exclusive only within its project (3 ms)
[passed] TaskRunner scheduling::makes fetch exclusive only within its project (3 ms)
[passed] TaskRunner scheduling::makes checkout-branch exclusive only within its project (2 ms)
[passed] TaskRunner scheduling::makes checkout-detach exclusive only within its project (6 ms)
[passed] TaskRunner scheduling::fails clone dependents without executing them and continues the clone queue (3 ms)
[passed] TaskRunner scheduling::waits for active reads before cloning and lets a pending clone precede waiting reads (3 ms)

#### tests/units/backend/project/project-git.service.test.ts

[passed] ProjectService git commands::lists branches parsing local and remote names once (18 ms)
[passed] ProjectService git commands::reports a detached HEAD with its hash (5 ms)
[passed] ProjectService git commands::resolves a branch hash trimming newlines (9 ms)
[passed] ProjectService git commands::lists commits paginated parsing hash and subject (8 ms)
[passed] ProjectService git commands::checks out a hash lowering case (6 ms)
[passed] ProjectService git commands::lists the tracked files at HEAD (6 ms)
[passed] ProjectService git commands::maps a failed tree listing to a git error (8 ms)
[passed] ProjectService git commands::reads a file from the workspace checkout (12 ms)
[passed] ProjectService git commands::reads a nested file normalizing the path (9 ms)
[passed] ProjectService git commands::rejects traversal, absolute and git paths without touching the runner (8 ms)
[passed] ProjectService git commands::rejects missing files, directories and binary content (16 ms)
[passed] ProjectService git commands::rejects unknown projects when reading files (4 ms)
[passed] ProjectService git commands::checks out a branch attaching HEAD (4 ms)
[passed] ProjectService git commands::rejects invalid branches without creating tasks (4 ms)
[passed] ProjectService git commands::keeps tasks on git failure and maps to 422 errors (9 ms)
[passed] ProjectService git commands::rejects missing workspaces without enqueueing (3 ms)
[passed] ProjectService git commands::rejects unknown projects (4 ms)

#### tests/units/backend/project/project-listing.unit.test.ts

[passed] project listing unit::returns every project with its selected version (5 ms)
[passed] project listing unit::returns an empty list when nothing is registered (1 ms)

#### tests/units/backend/project/project.controller.test.ts

[passed] POST /api/projects clone preference::accepts both modes, defaults omitted values to full, and rejects invalid values (818 ms)

#### tests/units/backend/project/project.service.test.ts

[passed] ProjectService.registerProject::persists and requests a shallow clone for https://github.com/octocat/Hello-World (6 ms)
[passed] ProjectService.registerProject::persists and requests a shallow clone for git@github.com:octocat/Hello-World.git (2 ms)
[passed] ProjectService.registerProject::clones private SSH repositories without requesting public GitHub metadata (3 ms)
[passed] ProjectService.registerProject::rolls back a failed SSH clone (3 ms)
[passed] ProjectService.registerProject::creates a QUEUED project once its clone succeeds (1 ms)
[passed] ProjectService.registerProject::rolls back when the clone fails (1 ms)
[passed] ProjectService.registerProject::rejects malformed urls (1 ms)
[passed] ProjectService.registerProject::rejects already registered repositories (1 ms)
[passed] ProjectService.registerProject::wraps unexpected github failures as access errors without persisting (1 ms)
[passed] ProjectService.syncProject::pulls when the workspace already has files (6 ms)
[passed] ProjectService.syncProject::fetches without moving HEAD when detached (3 ms)
[passed] ProjectService.syncProject::clones when the workspace is empty (1 ms)
[passed] ProjectService.syncProject::reclones over SSH when an SSH project's workspace is empty (1 ms)
[passed] ProjectService.syncProject::rejects unknown projects (1 ms)
[passed] ProjectService.syncProject::preserves shallow mode when recloning over https (1 ms)
[passed] ProjectService.syncProject::preserves shallow mode when recloning over ssh (1 ms)
[passed] ProjectService.syncProject::restores the previous status when sync fails (3 ms)

#### tests/units/backend/quality-audit/quality-audit-artifacts.test.ts

[passed] quality audit filesystem artifacts::serves compact execution issues and enforces project ownership (1488 ms)
[passed] quality audit filesystem artifacts::validates compact artifacts and serves only the selected section (32 ms)
[passed] quality audit filesystem artifacts::streams report JSON and DOCX without materializing the artifacts in Node memory (522 ms)
[passed] quality audit filesystem artifacts::revalidates findings from the quality section instead of an embedded DOCX (11 ms)

#### tests/units/backend/quality-audit/verification-commits.test.ts

[passed] project verification commits::lists strict descendants of the baseline and never the baseline itself (2763 ms)
[passed] project verification commits::fails explicitly when the baseline does not exist locally (253 ms)

#### tests/units/backend/quality-audit/verification-suite.test.ts

[passed] verification-suite fire-and-poll flow::forwards saved suite access only for generation, without exposing the credential (1330 ms)
[passed] verification-suite fire-and-poll flow::rejects unconfigured generation before dispatch but allows model-free re-execution (564 ms)
[passed] verification-suite fire-and-poll flow::forwards an explicit commit only for execution and rejects invalid hashes before dispatch (387 ms)
[passed] verification-suite fire-and-poll flow::POST returns 202 building and GET reaches ready with the agent summary (301 ms)
[passed] verification-suite fire-and-poll flow::failure of the agent call surfaces status=failed with the error message (280 ms)
[passed] verification-suite fire-and-poll flow::not built yet and unknown audit behave predictably (265 ms)
[passed] verification-suite fire-and-poll flow::a summary on disk wins over the agent-server: status read works while the agent is busy (313 ms)
[passed] verification-suite fire-and-poll flow::gates create and execute statuses against each other across actions (258 ms)
[passed] verification-suite fire-and-poll flow::falls back to the agent-server when the disk summary is absent (256 ms)
[passed] verification-suite fire-and-poll flow::an unreachable agent-server does not turn status reads into terminal failures (254 ms)
[passed] verification-suite fire-and-poll flow::recovers the current artifact after a transport failure, rejecting stale results and duplicate dispatch (262 ms)
[passed] verification-suite fire-and-poll flow::threads a group filter through execute and rejects it for create (273 ms)

#### tests/units/backend/security/security-scan.test.ts

[passed] security-scan routes::forwards only the run id to agent-server and returns the deterministic summary (984 ms)
[passed] security-scan routes::rejects an audit from another project and downloads the stored JSON (161 ms)

#### tests/units/backend/task/task.controller.test.ts

[passed] GET /api/tasks/active::returns saved commands and null for tasks without a recorded command (661 ms)

#### tests/units/backend/task/task.service.test.ts

[passed] TaskService.listActive::returns whatever the repository reports (3 ms)
[passed] TaskService.launch::creates a queued task and awaits its queueing (3 ms)
[passed] TaskService.launch::removes tasks by id (1 ms)

#### tests/units/backend/agent-execution/agent-execution.monitor.test.ts

[passed] context monitor keeps native status but excludes documentary evidence (4 ms)
[passed] compact monitor preserves actual invocation parents without exposing retained reports (3 ms)

#### tests/units/backend/agent-execution/agent-execution.repository.test.ts

[passed] recordInvocation uses a serializable transaction and retries serialization failures (12 ms)
[passed] recordInvocation gives up after repeated serialization failures (2 ms)
[passed] recordInvocation does not retry non-serialization errors (1 ms)
[passed] partial invocation usage keeps increasing and stale receipts cannot erase uncertainty (2 ms)

#### tests/units/backend/agent-execution/agent-monitor-cache.test.ts

[passed] monitor polls reuse the cached compact projection until something mutates the row (378 ms)
[passed] an unknown execution is reported as not found (10 ms)

#### tests/units/backend/agent-execution/audit-cancellation.test.ts

[passed] a persisted request/remote acknowledgement is not terminal; repeated requests forward only once (390 ms)
[passed] a cancellation requested before dispatch prevents the pipeline POST (18 ms)
[passed] a request without run_id is resumed by the running callback and survives service recovery (22 ms)
[passed] an unavailable agent-server leaves the request pending, including failed execution callbacks (11 ms)
[passed] an interrupted pipeline POST after a cancellation request preserves the pending run (12 ms)
[passed] normal completion wins a concurrent cancellation response; late callbacks cannot overwrite it (20 ms)

#### tests/units/backend/agent-execution/audit-reconciliation.test.ts

[passed] an active run remains Running across status polls and closes only when its report is recovered (416 ms)
[passed] transient reconciliation errors preserve Running; recovery has a finite deadline (15 ms)
[passed] audit delivery and reconciliation retain the child's structured incident independently of Completed status (27 ms)
[passed] a missing retained run terminates recovery explicitly instead of waiting forever (10 ms)
[passed] dispatch preserves the run identity when recovery is unavailable, instead of recording a generic agent failure (15 ms)
[passed] a connection refused before dispatch fails promptly without polling a nonexistent audit (13 ms)
[passed] dispatch logs never include exception payloads or connection credentials (141 ms)

#### tests/units/backend/agent-execution/invocationReceipt.test.ts

[passed] invocation HTTP validation and serialization retain partial-usage metadata (737 ms)

#### tests/units/backend/infrastructure/agent-server.client.test.ts

[passed] suite dispatch uses execution transport, forwards attempt identity and preserves uncertainty on socket loss (592 ms)
[passed] snapshot reads only the existing live GET endpoint and validates audit identity (80 ms)
[passed] access verification distinguishes provider failures without exposing response bodies (91 ms)
[passed] HTTP dispatch sends captured config and access checks do not expose provider errors (58 ms)
[passed] generic pipeline dispatch posts stage maps to the named pipeline (31 ms)
[passed] catalog discovery bounds stalled requests and rejects non-JSON responses with a controlled error (46 ms)
[passed] agent output default reads catalog detail without requesting developer controls (12 ms)
[passed] execution transport waits for delayed headers independently of fetch and bounds a stalled response body (169 ms)
[passed] a socket loss after dispatch is an uncertain outcome, not proof that the agent failed (16 ms)
[passed] audit cancellation posts to the existing run and treats cancelling as active during reconciliation (22 ms)
[passed] reconciliation prefers compact summary and artifact manifests (25 ms)
[passed] reconciliation reads only the existing run and downloads artifacts only after termination (28 ms)

#### tests/units/backend/project/project-historical-file.test.ts

[passed] reads the audited Git blob rather than later or dirty checkout content, without changing HEAD or status (2703 ms)
[passed] rejects missing history, absent paths, directories, symlinks, binary and oversized blobs without falling back (3359 ms)

#### tests/units/backend/quality-audit/audit-issues.test.ts

[passed] extracts incidents after a large nested inventory without retaining it (81 ms)
[passed] handles escaped top-level keys, primitive siblings and missing incidents (27 ms)
[passed] stops reading once incidents are available and rejects oversized incident payloads (230 ms)
[passed] projects only incident metadata, never evidence or arbitrary producer fields (1 ms)

#### tests/units/backend/quality-audit/audit-run-configuration.test.ts

[passed] snapshots the selected hierarchy and available techniques without mutable catalog references or secrets (5 ms)

#### tests/units/backend/quality-audit/quality-audit-evidence.test.ts

[passed] reads published evidence while running with provenance and no private Blackboard details (6 ms)
[passed] checks project scope before querying agent-server (2 ms)
[passed] can resolve the live run from recorded invocation receipts before a result is stored (1 ms)
[passed] uses the original persisted report after completion even if agent-server is unavailable (2 ms)
[passed] distinguishes an empty published inventory from an unavailable live run (4 ms)
[passed] fails safely on upstream errors and mismatched snapshot identity (3 ms)
[passed] exposes a scoped no-store endpoint with partial data and explicit upstream failure (1079 ms)

#### tests/units/backend/quality-audit/quality-audit-file.test.ts

[passed] scopes historical reads to the audit and immutable configuration, and rejects client-supplied revisions (1066 ms)

#### tests/units/backend/quality-audit/quality-audit-finding-resolution.test.ts

[passed] maps persisted report findings and starts the standalone execution (7 ms)
[passed] refuses a commit other than the audited revision (2 ms)
[passed] refuses unknown finding selections (1 ms)
[passed] maps the persisted report without forwarding historical evidence bodies (3 ms)

#### tests/units/backend/security/credential-encryption.test.ts

[passed] AES-GCM authenticates identity, ciphertext, preview and master key without disclosing secrets (17 ms)
[passed] DPAPI survives restart and refuses to replace a missing/corrupt local master (2118 ms)
[passed] legacy credential migration is atomic, idempotent, restores access and preserves revisions (331 ms)
[passed] application migrates on startup, keeps API previews and unlocks replaced keys after restart (6090 ms)

### frontend

#### tests/units/frontend/agent-monitor/agentMonitor.test.tsx

[passed] AgentExecutionsProvider polls discovery to recover missed opened events and aborts requests on unmount (112 ms)
[passed] AgentExecutionsProvider discovers architecture-context executions after reload without local IDs or socket events (104 ms)
[passed] AgentExecutionsProvider rediscovers work on reconnect even if its opened event was missed (108 ms)
[passed] AgentExecutionsProvider merges cancellation responses and terminal events without reopening a confirmed audit (22 ms)
[passed] AgentExecutionsProvider keeps live children and terminal usage when a stale hydration response arrives (27 ms)
[passed] AgentExecutionsProvider hydrates context and terminal audit output even when completion races the initial lookup (101 ms)
[passed] AgentExecutionsProvider collects opened runs and applies later updates (134 ms)
[passed] AgentExecutionsProvider ignores unrelated socket messages (18 ms)
[passed] AgentExecutionsProvider reconnects after the socket closes (98 ms)

#### tests/units/frontend/agent-monitor/AgentTokenUsage.test.tsx

[passed] AgentTokenUsage Spanish keeps reporting known tokens while showing that some attempts are unmetered (652 ms)
[passed] AgentTokenUsage Spanish translates token budget states and breakdown labels (50 ms)

#### tests/units/frontend/agent-monitor/mergeExecution.test.ts

[passed] keeps the newest phase across stale hydration and clears it at completion (8 ms)
[passed] preserves the original incident across stale and metadata-less root updates (6 ms)
[passed] enriches terminal child receipts with missing metadata without reopening or replacing the cause (2 ms)

#### tests/units/frontend/audit-monitor/AgentHierarchy.test.tsx

[passed] updates a restarted agent in place while preserving collapsed branches (1778 ms)
[passed] renders manager, coordinators and investigators as independently collapsible branches (520 ms)
[passed] uses the root as the group header before children arrive and for security (242 ms)

#### tests/units/frontend/audit-monitor/AuditActions.test.tsx

[passed] keeps a single cancel action visible when execution cards are collapsed (941 ms)
[passed] identifies the audit, warns about pending tasks and dismisses without changing execution (513 ms)
[passed] keeps DEMO isolated without sending any real request (332 ms)
[passed] shows pending progress, blocks duplicate submissions and waits for a confirmed terminal state (579 ms)
[passed] allows retrying after an error without claiming cancellation (440 ms)
[passed] restores a server-requested cancellation without offering another request (67 ms)
[passed] never offers cancellation for analysis-only or unidentified executions (49 ms)
[passed] does not offer cancellation for completed audits (57 ms)
[passed] does not offer cancellation for failed audits (58 ms)
[passed] closes confirmation if the audit finishes while it is open (156 ms)
[passed] shows the confirmation in Spanish (148 ms)

#### tests/units/frontend/audit-monitor/AuditEvidenceNavigation.test.tsx

[passed] opens registered evidence in the main area while preserving the open audit menu (2435 ms)
[passed] translates the registered evidence and action into Spanish (865 ms)
[passed] does not offer project evidence navigation without a project context (271 ms)
[passed] keeps catalog investigator identity on the invocation used by evidence links (11 ms)

#### tests/units/frontend/audit-monitor/AuditMonitorIssues.test.tsx

[passed] shows the reason button only for project-scoped partial or failed audits (1412 ms)
[passed] opens a modal listing the recorded reasons per agent (389 ms)
[passed] reports an empty outcome when no actionable incidents exist (242 ms)
[passed] shows a retry action when the report cannot be loaded (430 ms)
[passed] does not load reports before opening and aborts the request when closed (249 ms)
[passed] leaves the loading state after 15 seconds even if the request never settles (401 ms)

#### tests/units/frontend/audit-monitor/AuditStatusDisclosure.test.tsx

[passed] AuditStatusDisclosure restores audit and pipeline expansion after remounting (970 ms)
[passed] AuditStatusDisclosure folds and unfolds from its summary row (198 ms)
[passed] AuditStatusDisclosure summarises the audit without opening it (189 ms)
[passed] AuditStatusDisclosure keeps the project link separate from the disclosure button (100 ms)
[passed] AuditStatusDisclosure keeps folded agents mounted but out of the accessibility tree (63 ms)
[passed] AuditStatusDisclosure shows the identity once, whether folded or open (217 ms)
[passed] AuditStatusDisclosure exposes its state so the card can carry the accent (46 ms)
[passed] AuditStatusDisclosure opens and closes with the keyboard (184 ms)
[passed] AuditStatusDisclosure opens by default unless the caller asks otherwise (64 ms)
[passed] AuditStatusDisclosure surfaces an audit error only once the audit is opened (318 ms)
[passed] AuditStatusDisclosure Spanish translates the summary while keeping the identifier (115 ms)

#### tests/units/frontend/audit-monitor/AuditStatusDrawer.test.tsx

[passed] AuditStatusDrawer keeps the current width as its minimum and allows a bounded keyboard expansion (1018 ms)
[passed] AuditStatusDrawer resizes with the pointer, clamps both ends and retains the width when reopened (674 ms)
[passed] AuditStatusDrawer starts closed and keeps the panel out of the accessibility tree (320 ms)
[passed] AuditStatusDrawer puts the tab in the sliding shell, beside the panel it controls (63 ms)
[passed] AuditStatusDrawer counts the audits on the tab in both numbers (355 ms)
[passed] AuditStatusDrawer marks the tab while an audit is running or queued (98 ms)
[passed] AuditStatusDrawer reveals every audit stacked in the panel (431 ms)
[passed] AuditStatusDrawer closes from the header button and from Escape (451 ms)
[passed] AuditStatusDrawer moves focus into the panel and back to the tab (204 ms)
[passed] AuditStatusDrawer never steals focus on mount while closed (42 ms)
[passed] AuditStatusDrawer does not trap focus or lock the page behind it (389 ms)
[passed] AuditStatusDrawer folds finished audits and leaves the unfinished ones open (205 ms)
[passed] AuditStatusDrawer shows an empty state when there are no audits (116 ms)
[passed] AuditStatusDrawer Spanish translates the tab, the panel and its audits (289 ms)

#### tests/units/frontend/audit-monitor/AuditStatusView.test.tsx

[passed] updates the active phase dot in place and clears it on completion (1052 ms)
[passed] holds the phase highlight, clears it, and restarts it only for a new phase (292 ms)
[passed] AuditStatusView exposes a labelled region and shows the audit identity (191 ms)
[passed] AuditStatusView links the audited project to its audits section (119 ms)
[passed] AuditStatusView keeps the project link on its own repository for another audit (97 ms)
[passed] AuditStatusView sums agent progress across every pipeline in the header (100 ms)
[passed] AuditStatusView names known quality attributes (71 ms)
[passed] AuditStatusView falls back to the raw identifier for an unknown quality attribute (32 ms)
[passed] AuditStatusView keeps the header when a pipeline has no agents (48 ms)
[passed] AuditStatusView shows tokens, timestamps and the agent identifier verbatim (112 ms)
[passed] AuditStatusView hides the tokens section when the agent reported no token usage (124 ms)
[passed] AuditStatusView uses the previous agent menu's budget bar and expandable token breakdown (386 ms)
[passed] AuditStatusView reveals audit and agent errors on demand at their own level (523 ms)
[passed] AuditStatusView falls back to a readable revision when the audit has none (142 ms)
[passed] AuditStatusView flags an available report and the finished timestamp (121 ms)
[passed] AuditStatusView distinguishes a partial audit from a completed one at the header (102 ms)
[passed] AuditStatusView pipeline folding opens every pipeline by default and names each toggle from its contents (85 ms)
[passed] AuditStatusView pipeline folding wires each toggle to the region it controls (87 ms)
[passed] AuditStatusView pipeline folding hides and reveals a pipeline's agents with the keyboard (236 ms)
[passed] AuditStatusView pipeline folding folds pipelines independently (167 ms)
[passed] AuditStatusView pipeline folding marks the folded pipeline's own progress and the audit total visible (156 ms)
[passed] AuditStatusView state accents exposes the state on the audit, its pipelines and its agents for colouring (59 ms)
[passed] AuditStatusView state accents gives the waiting state its own accent at every level (61 ms)
[passed] AuditStatusView state accents gives the running state its own accent at every level (65 ms)
[passed] AuditStatusView state accents gives the completed state its own accent at every level (67 ms)
[passed] AuditStatusView state accents gives the partial state its own accent at every level (72 ms)
[passed] AuditStatusView state accents gives the failed state its own accent at every level (70 ms)
[passed] AuditStatusView Spanish translates chrome while keeping backend identifiers and errors verbatim (222 ms)

#### tests/units/frontend/audit-monitor/CompactAgentCards.test.tsx

[passed] starts with compact headers and exposes independent details and branch controls (1609 ms)
[passed] preserves both choices on remount and across new invocation IDs (632 ms)
[passed] opens leaf details from the agent name using the keyboard (277 ms)
[passed] groups execution identity, dates and tokens into separate labelled sections (288 ms)
[passed] keeps errors in their own section and preserves missing-date information (386 ms)
[passed] updates phase and state while the entire branch is folded (222 ms)
[passed] shows separate state-border and graph-phase colour legends above the audits (371 ms)

#### tests/units/frontend/audit-monitor/executionAudits.test.ts

[passed] executionAudits keeps recovered token updates and partial-count metadata through stale events and final reports (16 ms)
[passed] executionAudits shows independent context with native complete outcome, not as a maintainability audit (2 ms)
[passed] executionAudits shows independent context with native partial outcome, not as a maintainability audit (1 ms)
[passed] executionAudits shows independent context with native failed outcome, not as a maintainability audit (2 ms)
[passed] executionAudits retains root and child incident provenance when compact report traces omit metadata (5 ms)
[passed] executionAudits normalizes retained incident fields without guessing legacy exception types or dates (3 ms)
[passed] executionAudits distinguishes a persisted request from confirmed cancellation, including compact events (3 ms)
[passed] executionAudits does not offer audit cancellation for architecture pipelines or direct executions (1 ms)
[passed] executionAudits renders live invocations before a report and reconciles final receipts by invocation id (5 ms)
[passed] executionAudits reuses one row per agent for repeated coordinator and investigator invocations (8 ms)
[passed] executionAudits uses start time rather than callback order and reconnects retained children to the current coordinator (2 ms)
[passed] executionAudits places a joint audit manager in maintainability before the report (catalog loaded: false) (2 ms)
[passed] executionAudits places a joint audit manager in maintainability before the report (catalog loaded: true) (1 ms)
[passed] executionAudits keeps joint audit roots and descendants in their own attributes after completion (catalog loaded: false) (3 ms)
[passed] executionAudits keeps joint audit roots and descendants in their own attributes after completion (catalog loaded: true) (1 ms)
[passed] executionAudits shows real report invocations with their own outcomes, not duplicate backend totals (8 ms)
[passed] executionAudits groups project stages by evaluation without merging different evaluations or direct runs (35 ms)
[passed] executionAudits keeps malformed output visible as a run and does not turn failed evaluation into success (1 ms)

#### tests/units/frontend/audit-monitor/ExecutionError.test.tsx

[passed] indicates audit and agent errors and reveals each message only on demand (1453 ms)
[passed] does not offer error controls without a recorded message (36 ms)
[passed] propagates a message-less child failure through collapsed ancestors without changing their states (668 ms)
[passed] shows unknown incident fields for legacy messages rather than inferring dates or exception types (126 ms)
[passed] identifies the actual child when a parent forwards an incident and supports metadata-only errors (308 ms)
[passed] does not crash on an invalid incident date and traps focus within the modal (277 ms)

#### tests/units/frontend/audit-monitor/LiveAuditMonitor.test.tsx

[passed] drives the shared drawer with live rows, preserves direct executions and updates finished status (1785 ms)

#### tests/units/frontend/audit-monitor/PublicErrorSecurity.test.tsx

[passed] hides an unverifiable historical error without receiving any credential configuration: sk-proj-fake-key-only-for-tests (792 ms)
[passed] hides an unverifiable historical error without receiving any credential configuration: password=fake-password-731 (98 ms)
[passed] hides an unverifiable historical error without receiving any credential configuration: Authorization: Bearer fake-bearer-942 (109 ms)
[passed] hides an unverifiable historical error without receiving any credential configuration: https://fake-user:fake-pass@provider.invalid?api_key=fake-query-315 (115 ms)
[passed] reconstructs structured messages even when a callback claims a safe error code: sk-proj-fake-key-only-for-tests (149 ms)
[passed] reconstructs structured messages even when a callback claims a safe error code: password=fake-password-731 (105 ms)
[passed] reconstructs structured messages even when a callback claims a safe error code: Authorization: Bearer fake-bearer-942 (105 ms)
[passed] reconstructs structured messages even when a callback claims a safe error code: https://fake-user:fake-pass@provider.invalid?api_key=fake-query-315 (113 ms)

#### tests/units/frontend/audit-monitor/useExpansion.test.ts

[passed] persists toggles through the storage service and restores them on remount (71 ms)
[passed] isolates audits, pipelines and parent branches even when the mounted view changes identity (17 ms)
[passed] honors defaults and ignores malformed or non-boolean saved values (35 ms)
[passed] keeps toggles usable when browser storage is unavailable (5 ms)

#### tests/units/frontend/i18n/format.test.ts

[passed] format follows the active language (7 ms)
[passed] format groups numbers per locale (62 ms)
[passed] format applies caller-provided number options in both locales (14 ms)
[passed] format renders dates per locale (21 ms)
[passed] format renders date and time per locale (3 ms)

#### tests/units/frontend/i18n/i18n.providers.test.tsx

[passed] AppProviders i18n wiring exposes translations and reacts to language changes (637 ms)

#### tests/units/frontend/i18n/i18n.test.ts

[passed] i18n resources keeps matching translation keys across languages (27 ms)
[passed] i18n resources interpolates values and selects plural forms in both languages (20 ms)
[passed] i18n resources resolves regional variants and falls back to English for unsupported languages (2 ms)
[passed] i18n resources prefers the stored language over the browser language on initialize (3 ms)
[passed] i18n resources falls back to English for unsupported stored and browser languages (2 ms)
[passed] i18n resources persists explicit choices and syncs the document language (4 ms)

#### tests/units/frontend/i18n/language.test.ts

[passed] normalizeLanguageTag normalizes es to es (7 ms)
[passed] normalizeLanguageTag normalizes en to en (1 ms)
[passed] normalizeLanguageTag normalizes es-CL to es (1 ms)
[passed] normalizeLanguageTag normalizes es_AR to es (1 ms)
[passed] normalizeLanguageTag normalizes en-US to en (1 ms)
[passed] normalizeLanguageTag normalizes EN to en (1 ms)
[passed] normalizeLanguageTag normalizes  es  to es (8 ms)
[passed] normalizeLanguageTag rejects fr (1 ms)
[passed] normalizeLanguageTag rejects de-DE (1 ms)
[passed] normalizeLanguageTag rejects  (1 ms)
[passed] normalizeLanguageTag rejects    (1 ms)
[passed] normalizeLanguageTag rejects null (1 ms)
[passed] normalizeLanguageTag rejects undefined (0 ms)
[passed] normalizeLanguageTag validates supported languages (1 ms)
[passed] stored language round-trips through infrastructure storage (2 ms)
[passed] stored language discards unsupported stored value fr (1 ms)
[passed] stored language discards unsupported stored value es-CL (1 ms)
[passed] stored language discards unsupported stored value  (0 ms)
[passed] stored language discards non-string and broken stored values (1 ms)
[passed] resolveInitialLanguage prefers the stored language over the browser language (1 ms)
[passed] resolveInitialLanguage uses the first supported browser language (1 ms)
[passed] resolveInitialLanguage discards an unsupported stored value and uses the browser language (1 ms)
[passed] resolveInitialLanguage falls back to English when nothing is supported (1 ms)
[passed] resolveInitialLanguage falls back to English without browser information (1 ms)
[passed] setDocumentLanguage maps es to <html lang=es> (1 ms)
[passed] setDocumentLanguage maps es-CL to <html lang=es> (0 ms)
[passed] setDocumentLanguage maps en-US to <html lang=en> (0 ms)
[passed] setDocumentLanguage maps fr to <html lang=en> (1 ms)

#### tests/units/frontend/infrastructure/auditCancellation.test.ts

[passed] posts to the project-scoped endpoint and deduplicates in-flight requests (26 ms)
[passed] allows retrying after a failed request and rejects another audit's response (8 ms)
[passed] never sends requests for DEMO or invalid project identifiers (3 ms)

#### tests/units/frontend/infrastructure/httpClient.test.ts

[passed] listAiProviders returns the provider details (19 ms)
[passed] listAiProviders throws an ApiError when the backend fails (7 ms)
[passed] listAiProviders uses the fixed GET error without parsing a failed response body (2 ms)
[passed] createAiModel posts the name and returns the model (3 ms)
[passed] createAiModel reports duplicates with the backend message (2 ms)
[passed] createAiModel uses the endpoint fallback when an error response has no message (2 ms)
[passed] createAiModel preserves JSON parsing errors for malformed mutation responses (2 ms)
[passed] keeps the registration request timeout signal (2 ms)
[passed] deleteAiModel resolves on 204 without a body (2 ms)
[passed] deleteAiModel reports missing models (3 ms)
[passed] createAiCredential posts the name and key returning only the preview (6 ms)
[passed] deleteAiCredential resolves on 204 without a body (1 ms)
[passed] deleteAiCredential reports in-use credentials (1 ms)
[passed] requestProjectArchitecture posts the selected version and returns all three runs (2 ms)
[passed] requestProjectArchitecture reports a missing stage configuration with the backend message (1 ms)
[passed] getAgentExecution returns the execution by id (1 ms)
[passed] getAgentExecution throws an ApiError when the execution is unknown (1 ms)
[passed] listVersions returns the analyzed versions (1 ms)
[passed] listVersions throws an ApiError for unknown projects (1 ms)

#### tests/units/frontend/infrastructure/LocalStorage.test.ts

[passed] LocalStorage returns the fallback for missing keys (3 ms)
[passed] LocalStorage round-trips stored values (1 ms)
[passed] LocalStorage falls back on corrupt values (0 ms)
[passed] LocalStorage removes stored values (1 ms)

#### tests/units/frontend/pages/AgentAccessVerification.test.tsx

[passed] shows the persisted access_denied category in the current language and clears it after retry (919 ms)
[passed] shows the persisted provider_unavailable category in the current language and clears it after retry (207 ms)
[passed] shows the persisted timeout category in the current language and clears it after retry (213 ms)
[passed] shows failed access and can retry to verified (143 ms)
[passed] requires saved assignments before verifying (27 ms)
[passed] translates verification chrome to Spanish (33 ms)
[passed] translates verification failures to Spanish keeping backend details (72 ms)

#### tests/units/frontend/pages/AgentSettingsCard.test.tsx

[passed] AgentSettingsCard allows applying unchanged root access to a mixed category through the bulk endpoint (947 ms)
[passed] AgentSettingsCard verifies shared access through its effective owner and omits controls for deterministic agents (113 ms)
[passed] AgentSettingsCard filters credentials, clears them on provider changes, retains them for same-provider models and saves (1414 ms)
[passed] AgentSettingsCard keeps selections on failure and disables controls while saving (750 ms)
[passed] AgentSettingsCard Spanish translates status, selectors and actions to Spanish (120 ms)

#### tests/units/frontend/pages/AgentSettingsDrawer.test.tsx

[passed] shows inherited output and persists an override or restores inheritance (initial null) (1486 ms)
[passed] shows inherited output and persists an override or restores inheritance (initial 8000) (346 ms)
[passed] shows the agent runtime output default when no category override is saved (173 ms)

#### tests/units/frontend/pages/AgentsSettings.test.tsx

[passed] AgentsSettings configures shared verification-suite generation from the audit tab without fake budget controls (1534 ms)
[passed] AgentsSettings renders discovered types including unconfigured agents and shows saved configuration (579 ms)
[passed] AgentsSettings shows catalog failures and reloads on retry (85 ms)
[passed] AgentsSettings edits and saves drawer selections and generation parameters, retaining values on failure (1913 ms)
[passed] AgentsSettings cancels requests when leaving the agents section (24 ms)
[passed] AgentsSettings Spanish translates headings, statuses and the drawer to Spanish (372 ms)
[passed] AgentsSettings Spanish translates catalog failures to Spanish keeping backend details (66 ms)

#### tests/units/frontend/pages/AppNavigation.test.tsx

[passed] settings navigation opens settings without navigating and closes only with the X (1185 ms)
[passed] executions navigation opens the global Execution Explorer without navigating (322 ms)
[passed] executions navigation shows the active-execution counter only when executions are live (123 ms)

#### tests/units/frontend/pages/AuditSettingsDrawer.test.tsx

[passed] only edits exploratory time limits and preserves every hidden LLM setting on save (1475 ms)
[passed] cancels without saving loaded settings (114 ms)
[passed] offers one output control when the legacy security schema also declares it (92 ms)
[passed] translates known field labels without discarding edits (315 ms)

#### tests/units/frontend/pages/CredentialListItem.test.tsx

[passed] CredentialListItem shows the name, provider, key preview and usage (603 ms)
[passed] CredentialListItem removes without toggling the row (159 ms)
[passed] CredentialListItem edits without toggling the row (104 ms)
[passed] CredentialListItem translates chrome to Spanish (79 ms)

#### tests/units/frontend/pages/dock.test.tsx

[passed] Dock shows live tasks and pushed toasts together (1277 ms)
[passed] Dock shows agent runs arriving over the socket (595 ms)

#### tests/units/frontend/pages/DrawerExamples.test.tsx

[passed] Drawer playground examples discards cancelled edits and retains locally saved values on reopening (2952 ms)
[passed] Drawer playground examples translates the form drawer (173 ms)

#### tests/units/frontend/pages/HelpModal.test.tsx

[passed] HelpModal muestra una sola sección y permite navegar por el índice (1022 ms)
[passed] HelpModal filtra por título y contenido, y permite ocultar el índice (695 ms)
[passed] HelpModal muestra las figuras con texto alternativo y captión en el explorador (160 ms)
[passed] HelpModal navega con Anterior/Siguiente y abre el manual completo (814 ms)

#### tests/units/frontend/pages/HelpPage.test.tsx

[passed] HelpPage muestra el manual en español con índice y secciones (1181 ms)
[passed] HelpPage muestra el mismo manual en inglés (175 ms)

#### tests/units/frontend/pages/HomePage.i18n.test.tsx

[passed] HomePage in Spanish translates the home chrome while keeping repository content intact (1317 ms)
[passed] HomePage in Spanish toasts the translated registration success (1194 ms)

#### tests/units/frontend/pages/HomePage.test.tsx

[passed] HomePage sends the current clone preference (false) when registering (1613 ms)
[passed] HomePage sends the current clone preference (true) when registering (936 ms)
[passed] HomePage persists the shallow clone preference and restores it when reopening the page (354 ms)
[passed] HomePage migrates the previous full-clone preference (false) (92 ms)
[passed] HomePage migrates the previous full-clone preference (true) (95 ms)
[passed] HomePage shows the registration use case (213 ms)
[passed] HomePage shows Wait on the button while submitting (887 ms)
[passed] HomePage toasts success in the dock after registering (832 ms)
[passed] HomePage toasts the backend error in the dock (781 ms)
[passed] HomePage does not show the settings demo button (182 ms)

#### tests/units/frontend/pages/LanguageSelector.test.tsx

[passed] LanguageSelector marks the current language (653 ms)
[passed] LanguageSelector reflects a stored preference on initialize (95 ms)
[passed] LanguageSelector applies the change immediately, persists it and keeps sibling state (378 ms)

#### tests/units/frontend/pages/layout.test.tsx

[passed] route layouts switches headers while retaining shared services, notifications and Dock (1329 ms)
[passed] route layouts opens project detail directly with shared status and one common container (49 ms)

#### tests/units/frontend/pages/ModelListItem.test.tsx

[passed] ModelListItem shows the name, provider and usage (599 ms)
[passed] ModelListItem removes without toggling the row (158 ms)
[passed] ModelListItem edits without toggling the row (104 ms)
[passed] ModelListItem translates chrome to Spanish (77 ms)

#### tests/units/frontend/pages/project-navigation.test.tsx

[passed] project route navigation opens Settings over the current project and retains sidebar collapse (2726 ms)
[passed] project route navigation renders direct detail URLs and restores the sidebar after a fresh route mount (732 ms)
[passed] project route navigation keeps sidebar navigation available while loading and when project loading fails (209 ms)
[passed] project route navigation keeps global navigation available for a nonexistent project (230 ms)

#### tests/units/frontend/pages/ProjectAuditSummary.test.tsx

[passed] ProjectAuditSummary counts audit runs across all statuses and distinguishes the selected commit from the project total (904 ms)
[passed] ProjectAuditSummary shows zero for an empty history, but not for an unknown selection (101 ms)
[passed] ProjectAuditSummary does not show a false zero while loading or when the request fails, and allows retry (229 ms)
[passed] ProjectAuditSummary refreshes while an audit is running and stops polling once it finishes (67 ms)
[passed] ProjectAuditSummary aborts on project changes and ignores stale responses (105 ms)
[passed] ProjectAuditSummary renders concise Spanish labels (110 ms)

#### tests/units/frontend/pages/ProjectDetailPage.i18n.test.tsx

[passed] ProjectDetailPage in Spanish translates the header, sections and registered/synced labels (2018 ms)
[passed] ProjectDetailPage in Spanish separates audit setup in Analysis from history in Audits in Spanish (1578 ms)
[passed] ProjectDetailPage in Spanish translates the not-found message for unknown projects (260 ms)
[passed] ProjectDetailPage in Spanish opens the structural graph as a separate translated section (847 ms)

#### tests/units/frontend/pages/ProjectDetailPage.test.tsx

[passed] ProjectDetailPage starts an audit on a detached commit with its reference branch (initial detached: false) (2437 ms)
[passed] ProjectDetailPage starts an audit on a detached commit with its reference branch (initial detached: true) (911 ms)
[passed] ProjectDetailPage shows project insight links only when their data exists for the selected commit (735 ms)
[passed] ProjectDetailPage enables only the structural graph tile when only the selected commit has a graph (928 ms)
[failed] ProjectDetailPage shows an empty structural graph in its own section, separate from audit setup (528 ms)
- error:     at file:///C:/Users/Duck/Desktop/Taller/veraud/frontend/node_modules/.pnpm/vitest@5.0.3_@types+node@24_8c796c68c02f086848c8a70c51909164/node_modules/vitest/dist/chunks/run.BTlFXlnv.js:2783:20
[passed] ProjectDetailPage renders historical evidence and findings inside project details without reading the working copy (1535 ms)
[passed] ProjectDetailPage embeds configured executed-agent evidence in the audit results tab while keeping the project context (2648 ms)
[passed] ProjectDetailPage keeps the contextual header and version selection mounted across project sections (2176 ms)
[passed] ProjectDetailPage keeps distinct section icons and named destinations when the sidebar is collapsed (2883 ms)
[passed] ProjectDetailPage shows the project header with sidebar (485 ms)
[passed] ProjectDetailPage shows SSH for a repository registered over SSH (211 ms)
[passed] ProjectDetailPage shows not found for unknown projects (167 ms)
[passed] ProjectDetailPage syncs on demand and refreshes the header (573 ms)
[passed] ProjectDetailPage shows the sync error and re-enables the button (726 ms)
[passed] ProjectDetailPage shows running sync tasks in the menu (192 ms)
[passed] ProjectDetailPage shows a loading state and then the project files in the files section (856 ms)
[passed] ProjectDetailPage previews a file right of the directories when selected (832 ms)
[passed] ProjectDetailPage clears the file preview when the version changes (1658 ms)
[passed] ProjectDetailPage clears the file preview after a sync (1211 ms)
[passed] ProjectDetailPage refreshes the files after a sync (908 ms)
[passed] ProjectDetailPage places audit setup in Analysis and keeps Audits for history (2133 ms)
[passed] ProjectDetailPage starts the extensible pipeline from the header and waits for its graph step without invoking auditors (1252 ms)
[passed] ProjectDetailPage explains missing context model settings before starting graph extraction (809 ms)
[passed] ProjectDetailPage reuses saved graphs, regenerates explicitly, retries descriptive failures and confirms completion once (3141 ms)
[passed] ProjectDetailPage locks revision controls and audit start for project graph tasks until Succeded (1376 ms)
[passed] ProjectDetailPage locks revision controls and audit start for project graph tasks until Failed (1444 ms)
[failed] ProjectDetailPage opens dedicated audit results and keeps the Audits sidebar selected (direct: false) (1166 ms)
- error:                     rx
[passed] ProjectDetailPage opens dedicated audit results and keeps the Audits sidebar selected (direct: true) (1173 ms)
[passed] ProjectDetailPage applies the selected version from the selectors above the header (1331 ms)
[passed] ProjectDetailPage shows a stored pipeline and its captured configuration in Analysis (1310 ms)
[passed] ProjectDetailPage restores the last validation run without starting another pipeline (569 ms)
[passed] ProjectDetailPage renders parsed orientation content once its run completes (395 ms)
[passed] ProjectDetailPage explains a failed architecture run with its issues (457 ms)
[passed] ProjectDetailPage keeps graph extraction enabled after a completed sync task arrives over WebSocket (637 ms)
[passed] ProjectDetailPage prevents starting graph extraction during sync while audit setup remains separate (1132 ms)
[passed] ProjectDetailPage checks out an analyzed version and shows its stored run (2371 ms)
[passed] ProjectDetailPage does not toast when showing a stored analysis (1153 ms)
[passed] ProjectDetailPage shows the analysis verdict in Overview (1274 ms)
[passed] ProjectDetailPage shows an Analyzing badge while the run is open (562 ms)
[passed] ProjectDetailPage shows the pipeline summary in overview with a button to the analysis (1434 ms)
[passed] ProjectDetailPage renders the full analysis at the analysis subpage (1288 ms)
[passed] ProjectDetailPage redirects unknown sections to overview (292 ms)

#### tests/units/frontend/pages/ProjectSidebar.test.tsx

[passed] ProjectSidebar separates page links, project sections, documentation and shared service status (1159 ms)
[passed] ProjectSidebar retains named controls and keyboard documentation access after persisted collapse (1467 ms)

#### tests/units/frontend/pages/SettingsPage.test.tsx

[passed] SettingsPage shows a separate Architecture Context card in Audit and saves its own model assignment (2352 ms)
[passed] SettingsPage restores the stored tab and persists mouse and keyboard selection (352 ms)
[passed] SettingsPage falls back to Models & credentials for an unknown stored tab (163 ms)
[passed] SettingsPage opens the audit configuration tab and restores it after a reload (428 ms)
[passed] SettingsPage reuses the agent card in Audit to save common maintainability model access (1502 ms)
[passed] SettingsPage explains missing category metadata and loads all quality cards through catalog synchronization (852 ms)
[passed] SettingsPage edits a model through its existing modal, keeping the provider fixed (1078 ms)
[passed] SettingsPage edits a credential with an empty API key and keeps add mode clean (1975 ms)
[passed] SettingsPage shows the title and separates agent, model and preference settings (1261 ms)
[passed] SettingsPage persists muted read tasks as visible (339 ms)
[passed] SettingsPage switches language immediately while keeping the tab and form state (667 ms)
[passed] SettingsPage loads models and credentials from the backend (527 ms)
[passed] SettingsPage reports backend failures while loading (159 ms)
[passed] SettingsPage shows skeleton rows while loading (64 ms)
[passed] SettingsPage registers a model toasting success (910 ms)
[passed] SettingsPage toasts registration failures keeping the modal open (1061 ms)
[passed] SettingsPage removes a credential toasting success (466 ms)
[passed] SettingsPage toasts deletion failures (521 ms)
[passed] SettingsPage translates the settings title and tabs to Spanish and back (376 ms)
[passed] SettingsPage translates the model registration toast to Spanish (816 ms)
[passed] SettingsPage translates model registration errors to Spanish keeping backend details (955 ms)
[passed] SettingsPage translates the credential deletion toast to Spanish (508 ms)

#### tests/units/frontend/pages/TestPages.i18n.test.tsx

[passed] test pages translates the index and keeps playground links (883 ms)
[passed] test pages translates dropdown chrome (114 ms)
[passed] test pages translates showcase copy, plural counts, and annotations but keeps sample content (2969 ms)

#### tests/units/frontend/pages/toasts.test.tsx

[passed] ToastProvider pushes and dismisses toasts (674 ms)
[passed] ToastProvider throws outside the provider (20 ms)

#### tests/units/frontend/pages/useBackendStatus.test.ts

[passed] useBackendStatus reports both services online (147 ms)
[passed] useBackendStatus reports both offline when the backend is down (8 ms)
[passed] useBackendStatus reports the agent offline while the backend is up (85 ms)
[passed] useBackendStatus recovers when the backend comes back (70 ms)

#### tests/units/frontend/features/architectureContextApi.test.ts

[passed] architecture context launch identifies model/credential configuration rejection without displaying backend/provider details (26 ms)
[passed] architecture context launch does not call other 422 responses a credential problem (3 ms)
[passed] architecture context launch keeps the preflight token out of query parameters and sends it with the bound project target (5 ms)

#### tests/units/frontend/features/ArchitectureContextCard.test.tsx

[passed] ArchitectureContextCard completes evaluated documentary gaps without claiming sufficient documentation and shows their rationale (1284 ms)
[passed] ArchitectureContextCard does not promote failed, historical partial or unevaluated categories (2 ms)
[passed] ArchitectureContextCard renders coverage in canonical order and claim details without counters (969 ms)
[passed] ArchitectureContextCard fills the coverage bar with partial areas in yellow (157 ms)
[passed] ArchitectureContextCard shows the version loading indicator in the card and hides context content (19 ms)
[passed] ArchitectureContextCard shows the applying indicator in the card (11 ms)
[passed] ArchitectureContextCard opens category sources on card selection and closes the modal (636 ms)
[passed] ArchitectureContextCard opens an evidence in the same modal and returns to the preserved list (1198 ms)
[passed] ArchitectureContextCard filters knowledge items and navigates from knowledge detail to evidence viewer and back (1621 ms)
[passed] ArchitectureContextCard shows an empty evidence state for a category without sources (344 ms)

#### tests/units/frontend/features/AuditAgentEvidence.test.tsx

[passed] includes every invocation of the recorded investigator, not URL identity or other agents (1093 ms)
[passed] selects real evidence in the viewer without requesting additional data (511 ms)
[passed] does not request or display final report artifacts while the audit is running (45 ms)
[passed] shows published evidence before the audit finishes without generating a report (154 ms)
[passed] switches to persisted report evidence when the live endpoint observes completion (200 ms)
[passed] does not request an unavailable report (60 ms)
[passed] distinguishes missing traceability, empty evidence and unavailable inventory (0) (63 ms)
[passed] distinguishes missing traceability, empty evidence and unavailable inventory (1) (56 ms)
[passed] distinguishes missing traceability, empty evidence and unavailable inventory (2) (51 ms)
[passed] distinguishes missing traceability, empty evidence and unavailable inventory (3) (54 ms)
[passed] retains an explicit empty state when no historical content is recorded (107 ms)
[passed] retries section failures independently (223 ms)
[passed] retries metadata failures before requesting evidence (184 ms)
[passed] keeps all investigator evidence when switching between its invocations without refetching (141 ms)
[passed] finds earlier evidence even when the selected latest invocation produced none (3 ms)
[passed] replaces the list when selecting a different investigator (147 ms)
[passed] uses a recorded live identity when the latest invocation is absent from the report (1 ms)
[passed] ignores malformed inventory entries without inventing provenance or locations (1 ms)
[passed] aborts an obsolete section request and never replaces the newly selected audit with its data (242 ms)

#### tests/units/frontend/features/AuditAttributeSummary.test.tsx

[passed] audit attribute summary groups active investigators under their subcharacteristic titles without descriptions or controls (612 ms)
[passed] audit attribute summary reflects the selected scope and translates its titles (91 ms)
[passed] audit attribute summary uses registered child names, excluding unavailable components (19 ms)
[passed] audit attribute summary does not invent a summary while loading or on failure and offers retry (150 ms)

#### tests/units/frontend/features/AuditChronologyTab.test.tsx

[passed] shows real events with catalog names, parent paths and the event's own state and time (947 ms)
[passed] loads only when the tab is opened and refreshes from the beginning (229 ms)
[passed] offers retry on failure instead of presenting an empty or successful history (170 ms)
[passed] shows an honest empty state for older audits and supports English (101 ms)
[passed] builds paths without mixing audits and handles cycles (3 ms)
[passed] uses incident-style pagination above and below with synchronized page sizes (507 ms)
[passed] orders the entire history before pagination and resets the page without refetching (399 ms)
[passed] aborts history requests when leaving the tab (144 ms)
[passed] groups consecutive same-path events with different timestamps into a time interval (257 ms)
[passed] never merges a route across intervening routes, even at the same timestamp (523 ms)
[passed] opens event details in the shared modal, traps focus and closes with Escape (674 ms)
[passed] shows unrecorded duration rather than assuming zero in the event modal (211 ms)
[passed] polls active history, reads late events after completion, then keeps the final history without polling (105 ms)
[passed] retains the visible history on polling failures, recovers and stops requests when the tab is hidden (61 ms)
[passed] keeps an existing route mounted when newer events have lexically smaller IDs (68 ms)
[passed] reveals a route's events in batches of 20 and resets the batch when changing order (1496 ms)

#### tests/units/frontend/features/AuditConfigurationDetails.test.tsx

[passed] audit configuration history loads the saved revision and participants on demand without exposing editable settings (1075 ms)
[passed] audit configuration history does not invent configurations for historical runs (30 ms)
[passed] audit configuration history allows retrying a failed history request (188 ms)

#### tests/units/frontend/features/AuditEvidenceBrowser.test.tsx

[passed] displays stored file content and highlights the recorded range without fetching anything (805 ms)
[passed] selects stored symbol excerpts with original numbering and the matching language (583 ms)
[passed] does not retain the previous evidence content when selecting a record without content (274 ms)
[passed] keeps unsupported evidence kinds explicit instead of labelling them as code files (150 ms)
[passed] does not invent source positions when the content cannot be mapped reliably (63 ms)
[passed] preserves an explicitly empty source file instead of treating it as missing content (33 ms)
[passed] does not mark an invalid or out-of-bounds source range (2 ms)
[passed] initially selects evidence with code instead of the first metadata-only record (157 ms)
[passed] keeps the read-only viewer visible even when no record includes source content (31 ms)
[passed] independently collapses metadata without hiding the evidence or viewer and preserves it on updates (443 ms)

#### tests/units/frontend/features/AuditEvidenceCode.test.tsx

[passed] automatically loads the selected complete file through the Files endpoint and marks evidence lines (978 ms)
[passed] keeps recorded evidence and allows retrying when the checkout file cannot be read (363 ms)
[passed] does not display a late file response after selecting a different evidence source (327 ms)
[passed] reuses a loaded file when another evidence points to the same source and updates the marked range (242 ms)
[passed] does not duplicate an in-flight read when selecting another evidence for the same path (305 ms)
[passed] retains the viewport frame while loading and smoothly replaces its content (151 ms)
[passed] does not reread the selected file on evidence polling updates or StrictMode effects (129 ms)
[passed] does not attempt repository access for URI or absolute evidence sources (89 ms)
[passed] does not turn an invalid source into a file request: ../secret (1 ms)
[passed] does not turn an invalid source into a file request: /absolute/file.ts (1 ms)
[passed] does not turn an invalid source into a file request: C:\workspace\file.ts (1 ms)
[passed] does not turn an invalid source into a file request: https://scanner/result (0 ms)
[passed] does not turn an invalid source into a file request: .git/config (0 ms)
[passed] does not turn an invalid source into a file request: src//file.ts (0 ms)
[passed] does not turn an invalid source into a file request: src/./file.ts (0 ms)
[passed] normalizes repository-prefixed relative paths like the Files section (1 ms)

#### tests/units/frontend/features/AuditEvidenceHistory.test.tsx

[passed] keeps recorded symbols in a compact dropdown with their type and source location (1040 ms)
[passed] never loads current files or exposes content when the audit commit cannot match: later-commit (138 ms)
[passed] never loads current files or exposes content when the audit commit cannot match: null (121 ms)
[passed] never loads current files or exposes content when the audit commit cannot match:  (115 ms)
[passed] hides explicitly unverified evidence even if its declared commit matches (45 ms)
[passed] opens only findings that reference the selected evidence, including multiple links (382 ms)
[passed] does not invent symbol metadata when records are missing or contradictory (101 ms)
[passed] scrolls internally and changes highlighting without remounting or requesting source files (520 ms)
[passed] allows selecting unavailable symbols without highlighting unrelated evidence lines (403 ms)
[passed] resets symbol selection when another evidence reuses the same source file (327 ms)
[passed] highlights only the recorded portion when a symbol extends beyond the excerpt (166 ms)

#### tests/units/frontend/features/AuditEvidencePreview.test.tsx

[passed] selects file, symbol and fragment examples in a read-only highlighted viewer without requests (1359 ms)
[passed] supports keyboard selection and translates the mockup into Spanish (258 ms)

#### tests/units/frontend/features/AuditEvidenceSource.test.tsx

[passed] automatically loads audited full source even when evidence has no content, marks source lines and navigates symbols (1477 ms)
[passed] reuses an in-flight historical read for another evidence at the same normalized path (423 ms)
[passed] retains a valid recorded excerpt on historical read failure and supports retry without requesting current files (342 ms)
[passed] rejects a response for a different commit and ignores an obsolete audit response (198 ms)
[passed] shows the historical file but never applies evidence ranges explicitly attributed to another version (201 ms)
[passed] resolves report reference labels and navigates symbols despite an invalid evidence range (347 ms)

#### tests/units/frontend/features/auditEvidenceSymbols.test.ts

[passed] uses audit-wide symbol metadata and resolves file IDs without adding other agents' evidence (16 ms)
[passed] reads explicit canonical reference-label coordinates, without guessing symbol kinds (2 ms)
[passed] reads structured symbol metadata retained as tool results (1 ms)
[passed] does not invent coordinates for an unresolved label: Service.run (2 ms)
[passed] does not invent coordinates for an unresolved label: Service.run — src/service.ts (2 ms)
[passed] does not invent coordinates for an unresolved label: Service.run — src/service.ts:22–20 (1 ms)
[passed] does not invent coordinates for an unresolved label: Service.run — https://example.test:20–22 (1 ms)
[passed] does not use reference labels to override conflicting structured declarations (1 ms)

#### tests/units/frontend/features/AuditIncidentsTab.test.tsx

[passed] adds Incidents after Evidence, deduplicates inherited causes, sorts chronologically and opens individual details (1360 ms)
[passed] loads only on opening, caches tab revisits and reloads on Refresh (569 ms)
[passed] offers retry after a safe loading error and works for unfinished audits without a report (241 ms)
[passed] does not manufacture incidents from failed states or cancellation without a recorded error (98 ms)
[passed] shows recorded root and child errors even when cancellation is confirmed (217 ms)
[passed] rejects a mismatched execution and ignores responses for a previously selected audit (80 ms)
[passed] synchronizes top and bottom pagination with 5, 10 and 20 items without refetching (1089 ms)

#### tests/units/frontend/features/auditReadiness.test.ts

[passed] audit readiness checks only selected roots and accepts model access that will be verified on start (9 ms)
[passed] audit readiness reports missing, unavailable, unconfigured and failed model access (2 ms)
[passed] audit readiness resolves inherited model ownership without requiring models for deterministic participants (2 ms)

#### tests/units/frontend/features/AuditValidationHistory.test.tsx

[passed] AuditValidationHistory replaces history with the chosen revalidation details and returns to the previous branch state (1704 ms)
[passed] AuditValidationHistory localizes details and uses the selected node rather than a fixed revalidation (468 ms)
[passed] AuditValidationHistory opens the shared modal for the chosen revalidation and enables its mock form after selecting a target (999 ms)
[passed] AuditValidationHistory opens a localized form from another branch and closes via the Modal close button (314 ms)
[passed] AuditValidationHistory provides a clearly marked mockup with multiple branches and nested revalidations (190 ms)
[passed] AuditValidationHistory starts with only the actual initial audit, without invented revalidations (44 ms)
[passed] AuditValidationHistory places icons and numbered markers outside the cards along connected branch rails (56 ms)
[passed] AuditValidationHistory preserves parent branches and supports revalidations of revalidations at multiple levels (71 ms)
[passed] AuditValidationHistory collapses only the chosen branch and preserves nested collapse state when it is reopened (1091 ms)
[passed] AuditValidationHistory can toggle the entire tree from Initial Audit using the keyboard (385 ms)
[passed] AuditValidationHistory marks every branch tip as Latest rather than only the globally newest revalidation (193 ms)
[passed] AuditValidationHistory shows each commit and primary/secondary mockup actions on every revalidation (193 ms)
[passed] AuditValidationHistory sorts siblings chronologically and numbers globally without mutating history (88 ms)
[passed] AuditValidationHistory uses the creation date when the initial audit has no start date (8 ms)
[passed] AuditValidationHistory does not render an invalid date (23 ms)
[passed] AuditValidationHistory localizes the section title while keeping the requested item names (77 ms)

#### tests/units/frontend/features/ExecutionEventDescription.test.tsx

[passed] keeps the row compact with three priority metrics and no inline disclosure (593 ms)
[passed] explains provider recovery and includes only allowlisted recorded metrics in detailed mode (102 ms)
[passed] uses catalog names and translates phases and publication types (2 ms)
[passed] preserves unknown identifiers without inventing information (45 ms)

#### tests/units/frontend/features/executionEventsApi.test.ts

[passed] fetches all pages, sorts by occurrence (not reception), and preserves repeated actions (44 ms)
[passed] rejects incomplete pagination and aborted responses (11 ms)

#### tests/units/frontend/features/ExecutionExplorerModal.test.tsx

[passed] ExecutionExplorerModal renders nothing when closed (88 ms)
[passed] ExecutionExplorerModal opens through the provider, closes with the cross and restores focus to the trigger (680 ms)
[passed] ExecutionExplorerModal closes on Escape (109 ms)
[passed] ExecutionExplorerModal preselects the audit requested by the provider (590 ms)
[passed] ExecutionExplorerModal lists audits and architecture context runs, never other evaluation types (680 ms)
[passed] ExecutionExplorerModal narrows the list to audits or standalone agents with the type filter (759 ms)
[passed] ExecutionExplorerModal renders the cancel action only for running quality audits (860 ms)
[passed] ExecutionExplorerModal shows standalone agents without a hierarchy and with their own detail (532 ms)
[passed] ExecutionExplorerModal expands the verification suite's generator receipts with their token usage (570 ms)
[passed] ExecutionExplorerModal shows joint audits as a single grouped row with both attributes (368 ms)
[passed] ExecutionExplorerModal filters audits by status, keeping the completed ones under their tab (516 ms)
[passed] ExecutionExplorerModal filters audits by free text and reports an empty result (999 ms)
[passed] ExecutionExplorerModal selects an audit in the list and renders its agent hierarchy (620 ms)
[passed] ExecutionExplorerModal collapses and expands the audit tree branches (1006 ms)
[passed] ExecutionExplorerModal shows joint audits with one root per attribute (570 ms)
[passed] ExecutionExplorerModal reserves events, traces and results as disabled tabs (143 ms)
[passed] ExecutionExplorerModal switches between list and detail panes for the small-screen navigation (546 ms)
[passed] ExecutionExplorerModal localizes the chrome in Spanish (102 ms)

#### tests/units/frontend/features/functionalAuditUi.test.ts

[passed] keeps requirements-based mode explicitly hidden without removing its identity (2 ms)
[passed] filters stale LLM drafts and can clear a visible limit without deleting hidden configuration (1 ms)

#### tests/units/frontend/features/github.test.ts

[passed] githubRepoUrl builds the public repository url (7 ms)
[passed] githubRepoUrl encodes unsafe characters (1 ms)

#### tests/units/frontend/features/graphAdapter.test.ts

[passed] architecture graph adapter reads the real Graphify JSON shape and preserves original data (51 ms)
[passed] architecture graph adapter preserves IDs and never invents relations (6 ms)
[passed] architecture graph adapter builds module hierarchy and synthetic modules for missing file nodes (4 ms)
[passed] architecture graph adapter aggregates module dependencies with traceability to original relations (2 ms)
[passed] architecture graph adapter maps module edges to active directory groups at different depths (System Overview) (2 ms)
[passed] architecture graph adapter computes incoming/outgoing module degrees from dependency relations (1 ms)
[passed] architecture graph adapter groups modules by directories (structural) and communities (computed) when available (2 ms)
[passed] architecture graph adapter traverses impact with configurable depth and separates directions (3 ms)
[passed] architecture graph adapter handles isolated nodes and incomplete data (2 ms)
[passed] architecture graph adapter detects cycles and accepts graphs with cycles (2 ms)
[passed] architecture graph adapter rejects payloads that are not graph artifacts (3 ms)
[passed] architecture graph adapter keeps moduleIdFor compatible with Graphify-style IDs (1 ms)

#### tests/units/frontend/features/MaintainabilityConfiguration.test.tsx

[passed] maintainability configuration discovers investigators from catalog relationships and toggles them independently (2300 ms)
[passed] maintainability configuration deselects a subcharacteristic when its last investigator is disabled and restores defaults when reselected (815 ms)
[passed] maintainability configuration selects only registered, available subcharacteristics by default and hides unimplemented ones (355 ms)
[passed] maintainability configuration renders testability as available with its registered investigators once registered (304 ms)
[passed] maintainability configuration does not assume availability while loading or after a failure and allows retrying (257 ms)

#### tests/units/frontend/features/PipelineResult.test.tsx

[passed] PipelineRunStatus shows the run and its failure error (158 ms)
[passed] parseOrientationResult parses the orientation verdict dropping empty entries (9 ms)
[passed] parseOrientationResult rejects malformed payloads and missing orientation (2 ms)
[passed] parseProjectArchitectureResult parses units, connections, classification and diagram shape (5 ms)
[passed] parseProjectArchitectureResult parses the merged pipeline mermaid and ignores malformed diagram payloads (3 ms)
[passed] parseProjectArchitectureResult rejects malformed payloads and missing reports (4 ms)
[passed] parseSemanticValidationResult parses verdict, findings and corrections (4 ms)
[passed] parseSemanticValidationResult rejects unknown verdicts and malformed payloads (2 ms)
[passed] OrientationResultView renders type, purpose, components and starting points (60 ms)
[passed] ProjectArchitectureResultView localizes only the fallback diagram title (485 ms)
[passed] ProjectArchitectureResultView renders independent diagram views with external color legends and deviation details (177 ms)
[passed] ProjectArchitectureResultView shows the developed explanation, independent findings and pattern contrast (145 ms)
[passed] ProjectArchitectureResultView renders units, connections, pattern and diagram shape (57 ms)
[passed] ProjectArchitectureResultView renders the merged mermaid diagram instead of the shape footnote (49 ms)
[passed] SemanticValidationResultView renders verdict, findings and corrections (40 ms)
[passed] parseStageStatus explains failed runs without a report (2 ms)
[passed] parseStageStatus rejects payloads without a completion status (1 ms)
[passed] StageStatusView renders issues and limitations with a bare-status fallback (30 ms)
[passed] StageStatusView falls back to the run status when nothing parses (12 ms)

#### tests/units/frontend/features/ProjectCard.test.tsx

[passed] ProjectCard shows the HTTPS protocol badge (265 ms)
[passed] ProjectCard shows the SSH protocol badge (32 ms)
[passed] ProjectCard gates Inspect and the title link on status READY (477 ms)
[passed] ProjectCard gates Inspect and the title link on status QUEUED (106 ms)
[passed] ProjectCard gates Inspect and the title link on status SYNCING (79 ms)
[passed] ProjectCard toggles the pin with pressed state and handler (209 ms)
[passed] ProjectCard keeps the pin enabled for non-ready projects (64 ms)
[passed] ProjectCard links to the GitHub repository in a new tab (48 ms)

#### tests/units/frontend/features/ProjectList.i18n.test.tsx

[passed] ProjectList in Spanish translates the listing chrome while keeping repository names intact (1170 ms)
[passed] ProjectList in Spanish translates the empty state (60 ms)
[passed] ProjectList in Spanish translates the load error (65 ms)

#### tests/units/frontend/features/ProjectList.test.tsx

[passed] ProjectList shows the registered count and every project (423 ms)
[passed] ProjectList narrows by search text (762 ms)
[passed] ProjectList sorts by registration date (226 ms)
[passed] ProjectList shows skeletons while loading (20 ms)
[passed] ProjectList sorts alphabetically and flips direction (240 ms)
[passed] ProjectList filters by status tab (144 ms)
[passed] ProjectList shows the empty state when none match (25 ms)
[passed] ProjectList shows a load error instead of the empty state (24 ms)
[passed] ProjectList pins a project above the sorted rest from its card (165 ms)
[passed] ProjectList paginates ten projects per page (593 ms)

#### tests/units/frontend/features/projectPins.test.ts

[passed] projectPins starts empty without stored pins (9 ms)
[passed] projectPins roundtrips pinned ids (2 ms)
[passed] projectPins ignores non-array payloads (1 ms)
[passed] projectPins keeps only integer ids (1 ms)
[passed] projectPins falls back on corrupt json (1 ms)

#### tests/units/frontend/features/projectPipeline.test.ts

[passed] project pipeline blocks before graph extraction when context model access is missing (18 ms)
[passed] project pipeline preflights before the graph, then runs context after graph completion using the preflight token (22 ms)
[passed] project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Completed","result":null} (4 ms)
[passed] project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"failed\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} (3 ms)
[passed] project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb\"}}"} (3 ms)
[passed] project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":10,"status":"Failed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} (2 ms)
[passed] project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture","evaluationId":10,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} (2 ms)
[passed] project pipeline stops without another step for failed or invalid context output: {"id":42,"agentType":"architecture_context","evaluationId":null,"status":"Completed","result":"{\"schema_version\":\"1\",\"execution_status\":\"partial\",\"document_index\":{\"commit\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}}"} (2 ms)
[passed] project pipeline aborts architecture-context tracking without another poll or subsequent step (8 ms)
[passed] project pipeline passes results in order using a fixed revision, without starting later steps early (4 ms)
[passed] project pipeline stops on errors and rejects duplicate step IDs before any work (5 ms)
[passed] project pipeline waits for a completed artifact, not the graph submission (4 ms)
[passed] project pipeline reuses a saved artifact and adopts running tasks without submitting duplicates (4 ms)
[passed] project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","taskId":8,"status":"Failed","phase":"extracting","graphAvailable":true,"error":null,"previousGraphTaskId":7} (3 ms)
[passed] project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","taskId":8,"status":"Succeded","phase":"completed","graphAvailable":false,"error":null} (3 ms)
[passed] project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","taskId":8,"status":"Succeded","phase":"completed","graphAvailable":true,"error":null} (3 ms)
[passed] project pipeline does not continue with failed, missing, stale or replaced artifacts: {"projectId":2,"branch":"main","commitHash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","taskId":9,"status":"Succeded","phase":"completed","graphAvailable":true,"error":null} (3 ms)
[passed] project pipeline aborts waiting and never starts subsequent steps (4 ms)

#### tests/units/frontend/features/ProjectRegistrationForm.test.tsx

[passed] ProjectRegistrationForm enables submit only with a url (1135 ms)
[passed] ProjectRegistrationForm enters loading while registering (639 ms)

#### tests/units/frontend/features/ProjectSettingsSection.test.tsx

[passed] ProjectSettingsSection shows the danger zone with the exact repository slug and asks for it before deleting (1693 ms)
[passed] ProjectSettingsSection keeps the user on the section when executions are still cancelling and allows a retry (489 ms)
[passed] ProjectSettingsSection surfaces a backend refusal such as in-flight git operations (460 ms)

#### tests/units/frontend/features/qualityAuditApi.test.ts

[passed] requests only the selected page and forwards cancellation (22 ms)
[passed] retains the requirements-based API contract although its UI is hidden (3 ms)

#### tests/units/frontend/features/QualityAuditEvidenceTab.test.tsx

[passed] embeds real selected-agent evidence without navigation, filtering configured participants by actual executions (2670 ms)
[passed] retains agent selection, source content and section caches when switching tabs (810 ms)
[passed] supports keyboard navigation and Spanish translations for the new tab and agent selector (549 ms)
[passed] retries configuration failures and distinguishes an audit with no executed participants (267 ms)
[passed] keeps legacy receipts usable without borrowing names or participants from today's catalog (2 ms)
[passed] shows published evidence for the selected executed agent while the audit is running (471 ms)
[passed] transitions from published evidence to persisted evidence when completion is observed (359 ms)
[passed] links finding evidence to the exact evidence tab selection using inventory ownership, not the detecting agent (1092 ms)
[passed] resolves a shared direct link after loading metadata and allows choosing another agent afterwards (465 ms)
[passed] does not substitute unrelated evidence for an unavailable or disallowed target: missing-evidence (127 ms)
[passed] does not substitute unrelated evidence for an unavailable or disallowed target: E-foreign (139 ms)
[passed] encodes evidence identifiers as URL query values rather than route or parameter fragments (2 ms)
[passed] opens evidence links from the General Overview finding drawer and closes that drawer (841 ms)
[passed] restores exact evidence selections with browser back/forward without rereading the same source file (968 ms)
[passed] distinguishes findings without evidence references instead of inventing evidence links (398 ms)

#### tests/units/frontend/features/QualityAuditFindings.test.tsx

[passed] audit findings list groups findings and shows their description, severity, components and original detecting agent (2074 ms)
[passed] audit findings list does not invent missing provenance, components or severity (240 ms)
[passed] audit findings list does not mark the reported inconclusive validation status as verified (24 ms)
[passed] audit findings list does not mark the reported discarded validation status as verified (35 ms)
[passed] audit findings list does not mark the reported unreviewed validation status as verified (38 ms)
[passed] audit findings list does not mark the reported pending_review validation status as verified (30 ms)
[passed] audit findings list sorts globally by severity and paginates ten findings at a time without modifying the original order (1512 ms)
[passed] audit findings list allows 10, 20 or 50 findings per page and resets the current page when the size changes (2047 ms)
[passed] audit findings list allows ascending or descending severity, keeps unknown values last and resets the page on sort changes (1148 ms)
[passed] audit findings list distinguishes an empty list from missing report data (8 ms)
[passed] audit findings list opens a documentary reference in the shared evidence viewer and returns to the inspector (492 ms)

#### tests/units/frontend/features/QualityAuditResults.test.tsx

[passed] dedicated audit results executes the selected commit without changing baseline creation or prior result identity (1866 ms)
[passed] dedicated audit results does not mix a previous execution with a newly generated suite (567 ms)
[passed] dedicated audit results can rerun an existing ZIP after a completed execution without recreating it (560 ms)
[passed] dedicated audit results can rerun an existing ZIP after a failed execution without recreating it (513 ms)
[passed] dedicated audit results does not enable execution when a summary has no ZIP (212 ms)
[passed] dedicated audit results places suite creation and download in the audit header while keeping execution in verification (571 ms)
[passed] dedicated audit results opens the verification tab directly from the URL (278 ms)
[passed] dedicated audit results resumes an existing recovery on page entry without starting a new suite (273 ms)
[passed] dedicated audit results keeps polling through recovery and displays the result without a second generation request (401 ms)
[passed] dedicated audit results refreshes active audit metadata automatically and stops after completion (73 ms)
[passed] dedicated audit results shows the explicit empty result while retaining metadata and the zero-count summary (288 ms)
[passed] dedicated audit results does not present unfinished Waiting audit artifacts as final results (207 ms)
[passed] dedicated audit results does not present unfinished Running audit artifacts as final results (212 ms)
[passed] dedicated audit results reveals results after refreshing an audit that has finished, keeping the selected tab (305 ms)
[passed] dedicated audit results retries metadata errors from the findings tab without navigating away (375 ms)
[passed] dedicated audit results paginates cached findings by severity without downloading another report or section (1151 ms)
[passed] dedicated audit results defaults to General Overview and shows findings directly in their own tab, sharing the section cache (1346 ms)
[passed] dedicated audit results supports keyboard tab navigation and retries findings independently (651 ms)
[passed] dedicated audit results does not expose finding revalidation and falls back to the overview for its URL (191 ms)
[passed] dedicated audit results does not request findings when the audit has no report (135 ms)
[passed] dedicated audit results loads grouped findings only when quality results are expanded and keeps the original details available (433 ms)
[passed] dedicated audit results summarizes original findings by attribute and severity without fetching another section (265 ms)
[passed] dedicated audit results shows zero for absent counter categories and preserves other attributes and undetermined severity (103 ms)
[passed] dedicated audit results does not invent zero counts when a historical report has no finding statistics (94 ms)
[passed] dedicated audit results shows the stored revision, partial report and traceability, and downloads the same audit (402 ms)
[passed] dedicated audit results shows failed audits even when no report was produced (75 ms)
[passed] dedicated audit results uses the available historical execution date when the start date was not recorded (40 ms)
[passed] dedicated audit results does not present the creation date as execution when no execution timestamp exists (55 ms)
[passed] dedicated audit results does not fetch a report for an audit outside this project (28 ms)
[passed] dedicated audit results allows retrying a failed request (100 ms)
[passed] dedicated audit results shows metadata while sections load independently, caches them, and renders long lists in batches (670 ms)
[passed] dedicated audit results retries a failed section without reloading metadata or the complete report (218 ms)
[passed] dedicated audit results cancels an unfinished section when it is collapsed and ignores its late response (295 ms)

#### tests/units/frontend/features/QualityAudits.test.tsx

[passed] project quality audits removes manual V2 JSON input and leaves saved context resolution to the backend (2556 ms)
[passed] project quality audits blocks missing context and keeps security available without silently dropping maintainability (1360 ms)
[passed] project quality audits shows a loading indicator before the empty history and while refreshing (397 ms)
[passed] project quality audits stops the loading indicator on failure without showing an empty history (56 ms)
[passed] project quality audits refreshes history on confirmed cancellation events without refetching every usage update (165 ms)
[passed] project quality audits shows the server's cancelling outcome instead of a successful execution label (62 ms)
[passed] project quality audits shows the server's cancelled outcome instead of a successful execution label (68 ms)
[passed] project quality audits loads only one summary page without fetching audit details or the agent catalog (403 ms)
[passed] project quality audits aborts history requests when leaving the page (15 ms)
[passed] project quality audits orders history newest first and starts with five records per page (728 ms)
[passed] project quality audits allows 5 records per page and resets to the first page (524 ms)
[passed] project quality audits allows 10 records per page and resets to the first page (644 ms)
[passed] project quality audits allows 15 records per page and resets to the first page (632 ms)
[passed] project quality audits allows 20 records per page and resets to the first page (770 ms)
[passed] project quality audits handles the final partial page and clamps the page after history shrinks (962 ms)
[passed] project quality audits does not show paging controls for an empty history (37 ms)
[passed] project quality audits still blocks starting when a running audit is outside the visible page (229 ms)
[passed] project quality audits starts audits from the configuration view without rendering history (125 ms)
[passed] project quality audits keeps history refresh and load errors available without setup controls (129 ms)
[passed] project quality audits groups the audit count with the history title and places refresh in the header (156 ms)
[passed] project quality audits uses the same secondary button style for the visible history actions and keeps secondary actions in the menu (285 ms)
[passed] project quality audits blocks an unconfigured selection and allows starting after rechecking the catalog (929 ms)
[passed] project quality audits starts with only maintainability_manager ready, without requiring other agents (126 ms)
[passed] project quality audits starts with only security ready, without requiring other agents (126 ms)
[passed] project quality audits allows a ready selection even when all other agents are absent from the catalog (130 ms)
[passed] project quality audits explains when no configured agent can be selected by default (74 ms)
[passed] project quality audits rechecks readiness when no default agent was initially configured (201 ms)
[passed] project quality audits does not start another audit while an existing audit is Waiting (99 ms)
[passed] project quality audits does not start another audit while an existing audit is Running (98 ms)
[passed] project quality audits explains the project or revision blocker (70 ms)
[passed] project quality audits explains the project or revision blocker (67 ms)
[passed] project quality audits configures security and exploratory time limits without exposing requirements (3013 ms)
[passed] project quality audits only exposes exploratory limits even when a functional model is configured (false) (2744 ms)
[passed] project quality audits only exposes exploratory limits even when a functional model is configured (true) (2731 ms)
[passed] project quality audits blocks invalid run settings and can restore local defaults without saving global options (1569 ms)
[passed] project quality audits retries unavailable parameter schemas and leaves inherited settings untouched (503 ms)
[passed] project quality audits offers results for a finalized Completed audit without a report (195 ms)
[passed] project quality audits offers results for a finalized Failed audit without a report (201 ms)
[passed] project quality audits reuses historical selections without changing the original audit (separate views: false) (863 ms)
[passed] project quality audits reuses historical selections without changing the original audit (separate views: true) (799 ms)
[passed] project quality audits restores ready scope defaults locally without revealing the hidden LLM mode (2644 ms)
[passed] project quality audits disables restoring defaults when the registered agents cannot be loaded (273 ms)
[passed] project quality audits keeps activation controls visible while independently collapsing enabled attribute content (1515 ms)
[passed] project quality audits disables maintainability when the last subcharacteristic loses its last investigator (1706 ms)
[passed] project quality audits preserves hierarchy selections across drawer closes and submits only enabled investigators (2507 ms)
[passed] project quality audits keeps every attribute section visible and localizes the configuration without starting an audit (2113 ms)
[passed] project quality audits keeps configuration sections available when all attributes are disabled (1681 ms)
[passed] project quality audits relocalizes client errors but preserves server messages (client) (84 ms)
[passed] project quality audits relocalizes client errors but preserves server messages (server) (62 ms)
[passed] project quality audits always starts exploratory functional adequacy (joint: false) (2163 ms)
[passed] project quality audits always starts exploratory functional adequacy (joint: true) (784 ms)
[passed] project quality audits starts exploration without a functional model and never exposes requirements (2069 ms)
[passed] project quality audits offers quality audits separately from Project Architecture in the Analyze menu (160 ms)
[passed] project quality audits starts maintainability independently using the selected revision and attribute list (2182 ms)
[passed] project quality audits links to dedicated results for a completed partial audit and permits downloading its report (305 ms)
[passed] project quality audits keeps historical functional audits generic instead of relabeling them as exploratory (160 ms)
[passed] project quality audits starts security independently with the selected revision (866 ms)
[passed] project quality audits selects both attributes by default and starts them as one audit request (231 ms)
[passed] project quality audits keeps View Details and Reuse Configuration visible while the audit is still running (179 ms)
[passed] project quality audits disables the Blackboard menu action while the run id is still starting (212 ms)
[passed] project quality audits translates history links and the exploratory label without revealing LLM mode or making requests (1029 ms)
[passed] project quality audits filters evaluation runs by status before paginating and resets to the first page (716 ms)
[passed] project quality audits shows an empty state when a status filter has no matching runs (147 ms)
[passed] project quality audits keeps the row menu keyboard accessible with the secondary actions (353 ms)

#### tests/units/frontend/features/qualityAuditVerification.test.ts

[passed] requests a verification suite with the default create action (23 ms)
[passed] forwards green control, target commit and group for an execute (2 ms)
[passed] surfaces the server error body when requesting the suite fails (3 ms)
[passed] falls back to the client message when the error body carries no message (2 ms)
[passed] reads verification suite state with the action in the query string and supports the group filter (3 ms)
[passed] forwards pagination parameters for the verification commits listing (2 ms)
[passed] downloads the verification suite ZIP and triggers the browser download (16 ms)
[passed] throws an ApiError instead of saving an empty artifact when the suite download fails (3 ms)

#### tests/units/frontend/features/ReuseAuditConfiguration.test.tsx

[passed] reuse configuration action loads the catalog only after an explicit history reuse action (683 ms)
[passed] reuse configuration action preserves the form on failure and translates the error (164 ms)
[passed] reuse configuration action aborts requests on unmount so a late response cannot alter a different form (88 ms)

#### tests/units/frontend/features/reuseAuditSelection.test.ts

[passed] reuse audit selections copies the original selection without adding newly registered investigators or mutating history (8 ms)
[passed] reuse audit selections drops unavailable investigators and incompatible techniques rather than silently replacing them (1 ms)

#### tests/units/frontend/features/SecurityScanWorkspace.test.tsx

[passed] runs the deterministic SAST scan and offers the immutable result for download (1884 ms)
[passed] filters and paginates large result sets without changing the scan total (1046 ms)

#### tests/units/frontend/features/StructuralGraph.test.tsx

[passed] structural graph loads the commit artifact and exposes the legend, filters and canvas (776 ms)
[passed] structural graph always shows classes and functions without losing the graph (122 ms)
[passed] structural graph shows a retryable state when the artifact cannot be loaded (275 ms)
[passed] structural graph shows architectural explorer controls and allows searching nodes (373 ms)

#### tests/units/frontend/features/structuralGraphModel.test.ts

[passed] structural graph model classifies graphify nodes from their real markers (9 ms)
[passed] structural graph model builds modules, classes and functions with synthetic modules for missing files (37 ms)
[passed] structural graph model aggregates cross-module relations and keeps intra-module relations node to node (3 ms)
[passed] structural graph model lays every node inside its module cluster and produces finite bounds (4 ms)
[passed] structural graph model rejects payloads that are not graph artifacts (3 ms)

#### tests/units/frontend/features/useAiProviders.test.ts

[passed] useAiProviders loads the providers on mount (85 ms)
[passed] useAiProviders reports the backend message when loading fails (21 ms)
[passed] useAiProviders adds a model and refreshes the list (15 ms)
[passed] useAiProviders propagates backend errors without refreshing (16 ms)
[passed] useAiProviders removes a model and refreshes the list (12 ms)
[passed] useAiProviders adds and removes a credential refreshing each time (10 ms)

#### tests/units/frontend/features/useAnalysis.test.tsx

[passed] useAnalysis starts tracking and completes when the socket reports back (179 ms)
[passed] useAnalysis starts a project-architecture run against its endpoint tracking validation (12 ms)
[passed] useAnalysis reports a failed start with the backend message (10 ms)
[passed] useAnalysis does nothing without a project (12 ms)
[passed] useAnalysis lands the result through polling when the socket stays silent (146 ms)
[passed] useAnalysis reopens the last run after a reload (84 ms)
[passed] useAnalysis displays a stored run without requesting (6 ms)
[passed] useAnalysis tracks launched runs but not shown ones (7 ms)

#### tests/units/frontend/features/useAnalyzedVersions.test.ts

[passed] useAnalyzedVersions stays empty without a project and without fetching (77 ms)
[passed] useAnalyzedVersions loads the versions on refresh (29 ms)
[passed] useAnalyzedVersions reports load failures (25 ms)
[passed] useAnalyzedVersions labels versions with branch, short hash and status (1 ms)
[passed] useAnalyzedVersions drops the versions when the project changes (20 ms)

#### tests/units/frontend/features/useArchitectureContext.test.ts

[passed] useArchitectureContext loads once and refetches only when the completion revision changes (209 ms)
[passed] useArchitectureContext stays idle for an invalid commit and never fetches (9 ms)
[passed] useArchitectureContext aborts a late response on unmount (9 ms)

#### tests/units/frontend/features/useArchitectureContextAvailability.test.ts

[passed] architecture context availability fails closed during loading and ignores late responses from another version (65 ms)
[passed] architecture context availability rechecks after pipeline completion and after missing context becomes available (28 ms)
[passed] architecture context availability keeps failed or mismatched checks disabled and does not query history-only views (86 ms)

#### tests/units/frontend/features/useAuditEvidenceAgents.test.tsx

[passed] polls only while the running audit's evidence tab is active and retains receipts on failures (83 ms)
[passed] does not overlap reads and aborts obsolete audit requests (12 ms)
[passed] refreshes receipts on completion then caches final configuration across tab switches (12 ms)

#### tests/units/frontend/features/useProjectFile.test.tsx

[passed] useProjectFile fetches nothing until a file is opened (67 ms)
[passed] useProjectFile loads the file content on open (98 ms)
[passed] useProjectFile ignores a stale response when opening twice (86 ms)
[passed] useProjectFile surfaces backend errors without content (82 ms)
[passed] useProjectFile clears the preview when the project changes (86 ms)
[passed] useProjectFile clears the preview and invalidates in-flight loads (15 ms)
[passed] useProjectFile does nothing without a project (4 ms)

#### tests/units/frontend/features/useProjectGraph.test.ts

[passed] useProjectGraph submits once without blocking rendering and exposes safe launch errors (77 ms)
[passed] useProjectGraph refreshes progress on same-status WebSocket updates and restores persisted results (263 ms)
[passed] useProjectGraph reuses completed graphs without POST and only regenerates explicitly (82 ms)
[passed] useProjectGraph does not attach a late launch response to a newly selected commit (10 ms)
[passed] useProjectGraph polls while running when no WebSocket callback is received (27 ms)
[passed] useProjectGraph watches tasks launched by a pipeline even after a previous terminal result (21 ms)

#### tests/units/frontend/features/useProjectPipeline.test.ts

[passed] useProjectPipeline blocks duplicate starts, keeps progress until completion and supports another run (75 ms)
[passed] useProjectPipeline exposes a safe failure and allows retry (11 ms)
[passed] useProjectPipeline retains partial documentary coverage without representing it as complete (7 ms)
[passed] useProjectPipeline aborts on project change and unmount, ignoring late outputs (21 ms)

#### tests/units/frontend/features/useProjects.test.ts

[passed] useProjects loads every project (202 ms)
[passed] useProjects filters by title text (92 ms)
[passed] useProjects filters by status with counts (76 ms)
[passed] useProjects reloads on refresh (11 ms)
[passed] useProjects paginates ten projects per page (78 ms)
[passed] useProjects resets to the first page when the search changes (80 ms)
[passed] useProjects lists pinned projects first regardless of the sort (87 ms)
[passed] useProjects persists pins across mounts (167 ms)
[passed] useProjects prunes pins of missing projects on load (82 ms)

#### tests/units/frontend/features/useProjectTree.test.tsx

[passed] useProjectTree does nothing until the caller refreshes (62 ms)
[passed] useProjectTree builds the tree from the listed files (104 ms)
[passed] useProjectTree keeps the tree visible while refreshing (147 ms)
[passed] useProjectTree hides a tree that belongs to another project (86 ms)
[passed] useProjectTree surfaces the backend error and clears the tree (81 ms)
[passed] useProjectTree tolerates a malformed payload (81 ms)
[passed] useProjectTree does nothing without a project (4 ms)
[passed] useProjectTree inside a view ignores a late response after the view unmounts (21 ms)
[passed] useProjectTree inside a view lets the auditor filter the loaded tree (789 ms)

#### tests/units/frontend/features/usePublishedAuditEvidence.test.tsx

[passed] polls published records, retains them on failure, and stops after the terminal response (86 ms)
[passed] never overlaps requests and aborts pending work when the view closes (11 ms)
[passed] does not poll inactive views and discards data on a change of audit (13 ms)

#### tests/units/frontend/features/useRegisterProject.test.tsx

[passed] useRegisterProject registers and reports success (101 ms)
[passed] useRegisterProject clears the input on submit and cools down for 2s (29 ms)
[passed] useRegisterProject queues a second submit while the first is still running (23 ms)
[passed] useRegisterProject does nothing without a url (5 ms)
[passed] useRegisterProject reports timeouts from browsers and node (18 ms)
[passed] useRegisterProject reports the backend message on error (6 ms)
[passed] useRegisterProject resets back to idle (6 ms)

#### tests/units/frontend/features/VerificationWorkspace.test.tsx

[passed] keeps the descendant commit list visible and selecting one targets execution (1190 ms)
[passed] shows no execution metrics for a created-only suite and keeps execution distinct (261 ms)
[passed] counts real outcomes separately and exposes full diagnostics only in expanded detail (549 ms)
[passed] opens only supplied relative file references through the existing baseline source reader (329 ms)
[passed] keeps running disabled without an available artifact (69 ms)
[passed] exposes dynamic group scope tabs from the unified suite and forwards scope changes (138 ms)
[passed] renders a group badge per row in the results table (68 ms)
[passed] keeps technical identifiers collapsed and paginates large result lists (891 ms)

#### tests/units/frontend/features/VersionSelector.test.tsx

[passed] VersionSelector shows a spinner and message while the version is loading (230 ms)
[passed] VersionSelector locks git version selection through the disabled prop (608 ms)
[passed] VersionSelector locks analyzed version selection through the disabled prop (103 ms)
[passed] VersionSelector defaults to the main branch and its latest commit (269 ms)
[passed] VersionSelector selects the latest commit when the branch changes (343 ms)
[passed] VersionSelector does not check out when selecting the applied commit again (200 ms)
[passed] VersionSelector checks out a non-tip commit on select and shows detached (212 ms)
[passed] VersionSelector checks out a typed hash directly (842 ms)
[passed] VersionSelector rejects invalid hashes without calling checkout (214 ms)
[passed] VersionSelector shows checkout errors (218 ms)
[passed] VersionSelector restores a detached HEAD on load and blocks commits (58 ms)
[passed] VersionSelector clears detached by selecting another branch (213 ms)

#### tests/units/frontend/task-manager/TaskMenu.test.tsx

[passed] TaskMenu opens a task with the keyboard and keeps it open after status updates (1003 ms)
[passed] TaskMenu expands tasks independently and preserves them when toggling the whole menu (696 ms)
[passed] TaskMenu renders nothing before any task (7 ms)
[passed] TaskMenu describes Graphify service tasks instead of showing an unavailable Git command (140 ms)
[passed] TaskMenu keeps finished tasks with their final status (65 ms)
[passed] TaskMenu collapsed shows only the running task (22 ms)
[passed] TaskMenu collapsed shows the last task when all are done (22 ms)
[passed] TaskMenu expanded shows newest first (105 ms)
[passed] TaskMenu closes through its X button and reopens on new tasks (298 ms)
[passed] TaskMenu Spanish labels Graphify as a service in Spanish (162 ms)
[passed] TaskMenu Spanish translates menu chrome and keeps language state consistent (166 ms)
[passed] TaskMenu Spanish resolves every task-kind option through its label and hint keys (9 ms)

#### tests/units/frontend/task-manager/taskVisibility.test.ts

[passed] taskVisibility hides read tasks but shows mutating ones by default (8 ms)
[passed] taskVisibility always shows failed tasks even when muted (2 ms)
[passed] taskVisibility shows unknown kinds instead of hiding them (1 ms)
[passed] taskVisibility detects an active sync for the project (2 ms)
[passed] taskVisibility ignores read-only tasks when detecting a sync (1 ms)
[passed] taskVisibility persists overrides in localStorage (2 ms)
[passed] taskVisibility updates every subscriber when toggling (69 ms)
[passed] taskVisibility keeps stable kind ids for persisted visibility (3 ms)

#### tests/units/frontend/task-manager/useTasks.test.ts

[passed] useTasks loads initial tasks and follows ws updates (295 ms)
[passed] useTasks starts empty when the backend is down (22 ms)
[passed] useTasks reconnects and reloads after the socket closes (85 ms)

#### tests/units/frontend/ui-kit/Accordion.test.tsx

[passed] Accordion supports keyboard disclosure, connected ARIA state, and preserves content when collapsed (1146 ms)
[passed] Accordion blocks disclosure when disabled without disabling or nesting header actions (171 ms)

#### tests/units/frontend/ui-kit/Badge.test.tsx

[passed] Badge renders its full content and supports the shared status tones (119 ms)
[passed] Badge renders a decorative dot and preserves the complete accessible label in compact mode (20 ms)
[passed] Badge applies the shared highlighted state (8 ms)

#### tests/units/frontend/ui-kit/Button.test.tsx

[passed] Button disables and shows a spinner while loading (495 ms)
[passed] Button calls onClick when enabled (179 ms)
[passed] Button shows loadingText instead of spinner when provided (34 ms)

#### tests/units/frontend/ui-kit/CodeExplanations.test.tsx

[passed] CodeExplanations renders nothing without items (60 ms)
[passed] CodeExplanations pairs every box with its mark reference and tone (96 ms)

#### tests/units/frontend/ui-kit/CodeViewer.scroll.test.tsx

[passed] smoothly scrolls the viewer to the highlighted source line without moving the page (511 ms)
[passed] uses instant internal scrolling when reduced motion is requested (173 ms)
[passed] waits for the requested line in a progressively rendered large file (1339 ms)
[passed] does not scroll when no source target is available (101 ms)

#### tests/units/frontend/ui-kit/codeViewer.test.ts

[passed] splitLines drops a single trailing newline but keeps blank lines (16 ms)
[passed] formatSize uses bytes below a kilobyte (2 ms)
[passed] resolveGrammar maps extensions case-insensitively when highlighting (1 ms)
[passed] resolveGrammar labels grammars for humans (1 ms)
[passed] highlightLine returns html only for known grammars and non-empty lines (43 ms)
[passed] buildMarkIndex expands ranges and keeps the first mark on overlap (2 ms)
[passed] rowClassName combines the mark tone or falls back to plain (2 ms)

#### tests/units/frontend/ui-kit/CodeViewer.test.tsx

[passed] CodeViewer numbers excerpts and their marks using original source lines (186 ms)
[passed] CodeViewer renders every line with its number (96 ms)
[passed] CodeViewer keeps blank lines selectable (22 ms)
[passed] CodeViewer does not count a single trailing newline as a line (18 ms)
[passed] CodeViewer highlights TypeScript keywords only when enabled (122 ms)
[passed] CodeViewer highlights Python keywords by extension (54 ms)
[passed] CodeViewer highlights JSON literals by extension (28 ms)
[passed] CodeViewer highlights JavaScript with its own grammar (43 ms)
[passed] CodeViewer highlights shell keywords (38 ms)
[passed] CodeViewer shows the file bar with size, lines, syntax, encoding and read-only (26 ms)
[passed] CodeViewer shows plain text syntax and zero counts for an empty file (28 ms)
[passed] CodeViewer starts wrapped when the caller requests it (433 ms)
[passed] CodeViewer toggles wrapped lines from the shared viewer toolbar (235 ms)
[passed] CodeViewer shows a single line and kilobytes for bigger files (15 ms)
[passed] CodeViewer paints marked ranges by tone and ignores invalid marks (21 ms)
[passed] CodeViewer keeps the first mark on overlapping lines (19 ms)
[passed] CodeViewer groups disjoint ranges under one reference (19 ms)
[passed] CodeViewer combines marks with highlighting (27 ms)
[passed] CodeViewer ignores unknown languages and casing (48 ms)
[passed] CodeViewer renders small files at once without progress (93 ms)
[passed] CodeViewer renders large files in chunks showing progress (1256 ms)

#### tests/units/frontend/ui-kit/contrast.test.ts

[passed] semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface (9 ms)
[passed] semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-canvas (1 ms)
[passed] semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface-tint (1 ms)
[passed] semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface-hover (1 ms)
[passed] semantic color contrast tokens keeps --color-text at WCAG AA normal-text contrast on --color-surface-active (1 ms)
[passed] semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface (1 ms)
[passed] semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-canvas (0 ms)
[passed] semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface-tint (0 ms)
[passed] semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface-hover (1 ms)
[passed] semantic color contrast tokens keeps --color-text-secondary at WCAG AA normal-text contrast on --color-surface-active (1 ms)
[passed] semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface (0 ms)
[passed] semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-canvas (0 ms)
[passed] semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface-tint (0 ms)
[passed] semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-text-description at WCAG AA normal-text contrast on --color-surface-active (0 ms)
[passed] semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface (0 ms)
[passed] semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-canvas (0 ms)
[passed] semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface-tint (0 ms)
[passed] semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-text-muted at WCAG AA normal-text contrast on --color-surface-active (0 ms)
[passed] semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface (0 ms)
[passed] semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-canvas (0 ms)
[passed] semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface-tint (0 ms)
[passed] semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-text-placeholder at WCAG AA normal-text contrast on --color-surface-active (0 ms)
[passed] semantic color contrast tokens keeps --color-on-brand at WCAG AA normal-text contrast on --color-brand (0 ms)
[passed] semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-brand (0 ms)
[passed] semantic color contrast tokens keeps --color-on-brand at WCAG AA normal-text contrast on --color-brand-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-brand-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-on-brand at WCAG AA normal-text contrast on --color-brand-active (0 ms)
[passed] semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-brand-active (0 ms)
[passed] semantic color contrast tokens keeps --status-success-text at WCAG AA normal-text contrast on --status-success-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-warning-text at WCAG AA normal-text contrast on --status-warning-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-info-text at WCAG AA normal-text contrast on --status-info-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-neutral-text at WCAG AA normal-text contrast on --status-neutral-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-danger-text at WCAG AA normal-text contrast on --status-danger-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-unknown-text at WCAG AA normal-text contrast on --status-unknown-bg (0 ms)
[passed] semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --status-danger-solid (0 ms)
[passed] semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --status-warning-solid (0 ms)
[passed] semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --status-info-solid (0 ms)
[passed] semantic color contrast tokens keeps --color-text-inverse at WCAG AA normal-text contrast on --color-text (0 ms)
[passed] semantic color contrast tokens keeps --color-highlight-text at WCAG AA normal-text contrast on --color-highlight-bg (0 ms)
[passed] semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface (0 ms)
[passed] semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-canvas (0 ms)
[passed] semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface-tint (0 ms)
[passed] semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-selection-soft (0 ms)
[passed] semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-border-control distinguishable at 3:1 on --color-surface-active (0 ms)
[passed] semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface (0 ms)
[passed] semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-canvas (0 ms)
[passed] semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface-tint (0 ms)
[passed] semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-selection-soft (0 ms)
[passed] semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-focus distinguishable at 3:1 on --color-surface-active (0 ms)
[passed] semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface (0 ms)
[passed] semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-canvas (0 ms)
[passed] semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface-tint (0 ms)
[passed] semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-selection-soft (0 ms)
[passed] semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface-hover (0 ms)
[passed] semantic color contrast tokens keeps --color-selection-border distinguishable at 3:1 on --color-surface-active (0 ms)
[passed] semantic color contrast tokens keeps --status-success-dot distinguishable at 3:1 on --status-success-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-danger-dot distinguishable at 3:1 on --status-danger-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-unknown-dot distinguishable at 3:1 on --status-unknown-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-success-accent distinguishable at 3:1 on --status-success-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-running-accent distinguishable at 3:1 on --status-info-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-info-accent distinguishable at 3:1 on --status-info-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-partial-accent distinguishable at 3:1 on --status-warning-bg (0 ms)
[passed] semantic color contrast tokens keeps --status-failed-accent distinguishable at 3:1 on --status-danger-bg (0 ms)

#### tests/units/frontend/ui-kit/Controls.test.tsx

[passed] Spinner announces loading (505 ms)
[passed] SortButton toggles direction on click (199 ms)
[passed] RefreshButton notifies clicks when idle (95 ms)
[passed] RefreshButton spins and disables while loading (39 ms)

#### tests/units/frontend/ui-kit/directoryTree.test.ts

[passed] extensionOf lowercases the extension and ignores dotfiles (7 ms)
[passed] flattenDirectory keeps the full path of every descendant (3 ms)
[passed] flattenDirectory stores cumulative parent paths and depth (1 ms)
[passed] listExtensions lists unique lowercased extensions of files only, sorted (1 ms)
[passed] listExtensions returns nothing for a tree without extensions (1 ms)
[passed] activeGroupsOf keeps only the groups touching a real path (1 ms)
[passed] groupOf returns the first group holding the path (1 ms)
[passed] isFiltering is false only when nothing is set (1 ms)
[passed] matchRows keeps the matches and their ancestors, forcing them open (2 ms)
[passed] matchRows combines query and extension (2 ms)
[passed] matchRows never matches extensionless files or folders by extension (1 ms)
[passed] visibleRows returns everything without a match (3 ms)
[passed] visibleRows hides rows whose parents are closed (1 ms)
[passed] rowClassName combines group, selection and flag independently (1 ms)
[passed] treeFromPaths nests the paths under the given root (2 ms)
[passed] treeFromPaths merges a folder that also appears as a file (1 ms)
[passed] treeFromPaths sorts folders before files, each alphabetically (1 ms)
[passed] treeFromPaths ignores blank, dot and trailing slash segments (1 ms)
[passed] treeFromPaths returns a root with no children for an empty list (1 ms)
[passed] breadcrumbOf splits the path or returns nothing (1 ms)

#### tests/units/frontend/ui-kit/DirectoryTree.test.tsx

[passed] DirectoryTree refresh hides the refresh control without a handler (708 ms)
[passed] DirectoryTree refresh blocks filters and duplicate refreshes until reloading finishes (695 ms)
[passed] DirectoryTree refresh re-enables the controls when the refresh fails (239 ms)
[passed] DirectoryTree filters lists the extensions found in the tree (242 ms)
[passed] DirectoryTree filters reveals name matches and their ancestors inside collapsed folders (351 ms)
[passed] DirectoryTree filters filters by extension (297 ms)
[passed] DirectoryTree filters combines name and extension filters (465 ms)
[passed] DirectoryTree filters clears the filters when nothing matches (247 ms)
[passed] DirectoryTree filters opens an overflow menu with working filter controls (385 ms)
[passed] DirectoryTree filters closes the overflow menu with escape (231 ms)
[passed] DirectoryTree starts with only the root expanded and nothing selected (60 ms)
[passed] DirectoryTree expands folders and selects files (233 ms)
[passed] DirectoryTree shows the group legend at the bottom only when groups are provided (87 ms)
[passed] DirectoryTree colours every grouped path, folders included (66 ms)
[passed] DirectoryTree shows flagged on top of the group colour (60 ms)
[passed] DirectoryTree keeps selection orthogonal to both axes (146 ms)
[passed] DirectoryTree first group wins when a path belongs to two groups (51 ms)
[passed] DirectoryTree ignores groups and flags that do not exist (29 ms)
[passed] DirectoryTree notifies the selected file without notifying folders (135 ms)
[passed] DirectoryTree keeps collapsing folders when no filter is active (175 ms)
[passed] grouped and flagged trees shows flagged markers without any group (65 ms)
[passed] grouped and flagged trees reloads the directory and shows the new entry (393 ms)
[passed] grouped and flagged trees keeps selection independent per instance (156 ms)

#### tests/units/frontend/ui-kit/Drawer.test.tsx

[passed] Drawer renders nothing when closed and exposes its content when opened (647 ms)
[passed] Drawer isolates the background, locks scroll and restores both state and opener focus (534 ms)
[passed] Drawer keeps Tab focus inside and does not reset focus while editing (639 ms)
[passed] Drawer closes with the cross or backdrop, but not when clicking content (244 ms)
[passed] Drawer can disable backdrop closing while still allowing Escape (116 ms)
[passed] Drawer restores scroll and background interaction when unmounted while open (11 ms)
[passed] Drawer finishes closing after the slide animation and cancels cleanup on reopening (380 ms)
[passed] Drawer reverses native animation timelines without recreating or resetting them (33 ms)

#### tests/units/frontend/ui-kit/DropdownLinks.test.tsx

[passed] DropdownLinks provides real external links and closes without changing the trigger label (871 ms)
[passed] DropdownLinks navigates by keyboard, skips unavailable items and restores focus with Escape (321 ms)
[passed] DropdownLinks closes when tabbing out or clicking outside and navigates internally (525 ms)
[passed] DropdownLinks supports an empty menu and a disabled trigger (146 ms)

#### tests/units/frontend/ui-kit/DropdownMenu.test.tsx

[passed] DropdownMenu reports the chosen option and closes restoring focus (893 ms)
[passed] DropdownMenu marks the selected option and navigates by keyboard skipping disabled items (340 ms)
[passed] DropdownMenu closes when tabbing out or clicking outside and supports empty and loading states (598 ms)

#### tests/units/frontend/ui-kit/FilterTabs.test.tsx

[passed] FilterTabs blocks click and keyboard selection while disabled (618 ms)
[passed] FilterTabs moves focus and selection with arrows, Home and End (172 ms)
[passed] FilterTabs switches tabs on click (102 ms)

#### tests/units/frontend/ui-kit/FormControls.test.tsx

[passed] form controls toggles an indeterminate checkbox with the keyboard (748 ms)
[passed] form controls keeps disabled controls unchanged and associates validation messages (204 ms)
[passed] form controls toggles a switch and moves between radio choices using arrow keys (321 ms)
[passed] form controls navigates the combobox, skips disabled options, and commits only on Enter (241 ms)
[passed] form controls supports type-ahead, Escape, outside dismissal, and clicking combobox options (449 ms)

#### tests/units/frontend/ui-kit/IconButton.test.tsx

[passed] IconButton requires and exposes its accessible label while forwarding button props (581 ms)
[passed] IconButton applies explicit compact ghost and pagination variants (66 ms)

#### tests/units/frontend/ui-kit/ItemList.test.tsx

[passed] ItemList renders the default name and description template (577 ms)
[passed] ItemList toggles ids in multiple mode (172 ms)
[passed] ItemList toggles from the keyboard (95 ms)
[passed] ItemList keeps a single selection in single mode (97 ms)
[passed] ItemList shows the empty text without options (47 ms)
[passed] ItemList shows skeletons while loading instead of options (27 ms)
[passed] ItemList accepts a custom template instead of the default one (12 ms)
[passed] ItemListItem hides the description when it is missing (14 ms)

#### tests/units/frontend/ui-kit/ItemSearcher.test.tsx

[passed] ItemSearcher blocks already-open options and blur commits when disabled during editing (956 ms)
[passed] ItemSearcher filters the list while typing (345 ms)
[passed] ItemSearcher shows every item when opening with staged text (101 ms)
[passed] ItemSearcher selects an item from the filtered list (368 ms)
[passed] ItemSearcher selects a typed id directly with Enter (247 ms)
[passed] ItemSearcher stages a typed id on blur without Enter (369 ms)
[passed] ItemSearcher clears the input restoring every item (354 ms)
[passed] ItemSearcher keeps loading more while searching (194 ms)
[passed] ItemSearcher disables the input and toggle when disabled (15 ms)
[passed] ItemSearcher renders the floating label and loading state (31 ms)
[passed] ItemSearcher shows the empty text without matches (126 ms)
[passed] ItemSearcher marks the compact density while preserving the search control (14 ms)

#### tests/units/frontend/ui-kit/ItemSelector.test.tsx

[passed] ItemSelector supports arrow-key selection, Escape focus restoration and tabbing out (1120 ms)
[passed] ItemSelector opens the list on button press and closes on select (235 ms)
[passed] ItemSelector refreshes the list when the dropdown opens (162 ms)
[passed] ItemSelector shows the placeholder without selection (33 ms)
[passed] ItemSelector marks the compact density without changing the selected value (39 ms)
[passed] ItemSelector appends more items through load more without closing (185 ms)
[passed] ItemSelector disables load more while loading (152 ms)
[passed] ItemSelector shows the empty text without items (68 ms)
[passed] ItemSelector renders the floating label and loading state (32 ms)

#### tests/units/frontend/ui-kit/MermaidDiagram.test.tsx

[passed] MermaidDiagram renders the SVG on success (507 ms)
[passed] MermaidDiagram falls back to the source when rendering fails (27 ms)
[passed] MermaidDiagram re-renders when the chart changes (74 ms)

#### tests/units/frontend/ui-kit/Modal.test.tsx

[passed] Modal renders nothing when closed (128 ms)
[passed] Modal renders its content as a dialog when open (402 ms)
[passed] Modal closes on Escape (54 ms)
[passed] Modal closes on overlay click but not on dialog click (192 ms)
[passed] Modal renders the title with a closing cross (117 ms)
[passed] Modal only closes with the cross when backdrop and Escape dismissal are disabled (178 ms)

#### tests/units/frontend/ui-kit/Pagination.test.tsx

[passed] Pagination renders nothing on a single page (65 ms)
[passed] Pagination shows the current page and navigates (714 ms)
[passed] Pagination disables the edges (85 ms)

#### tests/units/frontend/ui-kit/Sidebar.test.tsx

[passed] Sidebar animates resizing and reverses from the visible width on a rapid toggle (979 ms)
[passed] Sidebar shows details while expanded (43 ms)
[passed] Sidebar hides details when collapsed (163 ms)
[passed] Sidebar notifies the selected item (123 ms)
[passed] Sidebar persists the collapsed state through storage (142 ms)
[passed] Sidebar translates the accessible toggle names and section label (143 ms)

#### tests/units/frontend/ui-kit/SplitView.test.tsx

[passed] SplitView renders both panes with the initial ratio (527 ms)
[passed] SplitView clamps the initial ratio to the minimum (33 ms)
[passed] SplitView moves with the arrow keys within the limits (260 ms)
[passed] SplitView jumps to the edges with home and end (148 ms)
[passed] SplitView drags the handle with the pointer inside the limits (37 ms)
[passed] SplitView ignores moves without a drag and non-primary buttons (25 ms)

#### tests/units/frontend/ui-kit/Surface.test.tsx

[passed] shared surfaces preserves Card and Panel classes and default surface tones (108 ms)
[passed] shared surfaces applies explicit layout, spacing, alignment, padding and Panel tone variants (11 ms)

#### tests/units/frontend/ui-kit/TextInput.test.tsx

[passed] TextInput reports typed text through onChange (1017 ms)
[passed] TextInput can be disabled (48 ms)
[passed] TextInput renders a floating legend only when labeled (29 ms)
[passed] TextInput hides password values (17 ms)

#### tests/units/frontend/ui-kit/Toast.test.tsx

[passed] Toast shows a success message (460 ms)
[passed] Toast announces errors as alerts (31 ms)
[passed] Toast closes through its button (427 ms)
[passed] Toast hides the close button when onClose is missing (9 ms)
[passed] Toast dismisses itself after its duration (336 ms)
[passed] Toast pauses dismissal while hovered (46 ms)
[passed] Toast offers an expander for long messages (86 ms)

#### tests/units/frontend/ui-kit/Tooltip.test.tsx

[passed] Tooltip positions the tooltip to the left when requested (637 ms)
[passed] Tooltip shows a linked tooltip on hover and hides it on leave (445 ms)
[passed] Tooltip supports keyboard focus, Escape and blur without stealing focus (595 ms)
[passed] Tooltip stays visible while hovering the tooltip itself (413 ms)
[passed] Tooltip does not display when disabled (112 ms)
[passed] Tooltip cancels disappearance when the pointer returns during the exit (512 ms)

#### tests/units/frontend/ui-kit/useAsyncAction.test.ts

[passed] useAsyncAction is loading while the action runs (68 ms)
[passed] useAsyncAction ignores a second run while busy (13 ms)
[passed] useAsyncAction settles quietly after unmount (11 ms)
[passed] useAsyncAction surfaces action errors and stops loading (11 ms)
[passed] useAsyncAction times out instead of blocking forever and allows retry (58 ms)

### agent-server

#### tests/units/agent-server/architecture/test_architecture.py

[passed] test_architecture::test_mixed_response_executes_tools_before_accepting_report (289 ms)
[passed] test_architecture::test_empty_response_has_distinct_action_error (3 ms)
[passed] test_architecture::test_langgraph_classifies_multiple_files_and_emits_exact_citations (355 ms)
[passed] test_architecture::test_file_shaped_source_aliases_are_resolved_and_audited_without_downgrading (178 ms)
[passed] test_architecture::test_classification_from_one_file_is_rejected_but_valid_sections_survive (262 ms)
[passed] test_architecture::test_fabricated_deviation_does_not_discard_valid_classification (195 ms)
[passed] test_architecture::test_supported_pattern_requires_path_and_contrast_but_salvages_other_findings[observed_paths] (192 ms)
[passed] test_architecture::test_supported_pattern_requires_path_and_contrast_but_salvages_other_findings[contrast_question] (206 ms)
[passed] test_architecture::test_supported_pattern_requires_path_and_contrast_but_salvages_other_findings[contrast_result] (198 ms)
[passed] test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[single_endpoint] (164 ms)
[passed] test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[unknown_evidence] (215 ms)
[passed] test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[disconnected] (228 ms)
[passed] test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[repeated_global] (198 ms)
[passed] test_architecture::test_missing_path_can_be_reported_as_explicit_hypothesis (162 ms)
[passed] test_architecture::test_missing_assessment_gets_final_turn_or_explicit_unresolved_fallback[True] (257 ms)
[passed] test_architecture::test_missing_assessment_gets_final_turn_or_explicit_unresolved_fallback[False] (233 ms)
[passed] test_architecture::test_provider_failure_during_correction_preserves_valid_sections (189 ms)
[passed] test_architecture::test_handoff_hash_is_checked_before_any_model_call (107 ms)
[passed] test_architecture::test_orientation_citations_cannot_be_used_as_architect_evidence (186 ms)
[passed] test_architecture::test_config_only_does_not_establish_inspected_infrastructure_use (64 ms)
[passed] test_architecture::test_tool_limit_and_token_stop_are_enforced (389 ms)
[passed] test_architecture::test_external_cancellation_propagates (102 ms)
[passed] test_architecture::test_soft_architecture_budgets_allow_submission_and_retry_over_estimated_limits (166 ms)
[passed] test_architecture::test_restricted_tools_block_docs_and_neighbor_source (194 ms)
[passed] test_architecture::test_runner_uses_one_snapshot_and_separate_ledgers_and_usage (588 ms)
[passed] test_architecture::test_runner_relaxed_architecture_defaults_respect_explicit_token_limits (584 ms)
[passed] test_architecture::test_representation_exposes_navigation_and_omissions_without_docs (62 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_citations.py

[passed] test_architecture_boundary_citations::test_single_investigation_receives_verified_edge_and_both_sources_before_first_decision (94 ms)
[passed] test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[direct-close-json] (137 ms)
[passed] test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[direct-close-structured] (91 ms)
[passed] test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[tools-then-close-json] (98 ms)
[passed] test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[tools-then-close-structured] (108 ms)
[passed] test_architecture_boundary_citations::test_multiple_investigations_close_with_one_decision_each (122 ms)
[passed] test_architecture_boundary_citations::test_shared_endpoint_source_is_reused_across_real_planned_boundaries (108 ms)
[passed] test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[components-parts0-uninspected_component] (111 ms)
[passed] test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[relationship_ids-relationship:invented-unexamined_relationship] (94 ms)
[passed] test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[evidence_ids-retrieval:invented-unknown_or_undelivered_evidence] (103 ms)
[passed] test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[symbol_ids-symbol:invented-uninspected_symbol] (96 ms)
[passed] test_architecture_boundary_citations::test_invalid_citation_patch_is_not_accepted (104 ms)
[passed] test_architecture_boundary_citations::test_both_reference_errors_can_be_corrected_in_one_patch_turn (100 ms)
[passed] test_architecture_boundary_citations::test_json_fallback_repairs_citations_with_the_same_strict_checks (94 ms)
[passed] test_architecture_boundary_citations::test_real_planned_only_edge_requires_tool_verification_before_citation (102 ms)
[passed] test_architecture_boundary_citations::test_narrower_source_request_reuses_initial_range_and_provenance (100 ms)
[passed] test_architecture_boundary_citations::test_missing_component_source_cannot_be_repaired_with_metadata_ids (101 ms)
[passed] test_architecture_boundary_citations::test_correct_candidate_keeps_strict_source_and_dependency_provenance[False] (113 ms)
[passed] test_architecture_boundary_citations::test_correct_candidate_keeps_strict_source_and_dependency_provenance[True] (99 ms)
[passed] test_architecture_boundary_citations::test_inconclusive_closes_without_inventing_a_boundary (94 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_doc_driven_input.py

[passed] test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[objective-External task] (33 ms)
[passed] test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[architectural_context-External instructions] (38 ms)
[passed] test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[prompt-External prompt] (37 ms)
[passed] test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[criteria-value3] (45 ms)
[passed] test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[follow_up-value4] (37 ms)
[passed] test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[follow_up_diagnostics-value5] (37 ms)
[passed] test_architecture_boundary_doc_driven_input::test_agent_rejects_even_a_common_typed_prompt_envelope_before_execution (5 ms)
[passed] test_architecture_boundary_doc_driven_input::test_only_internal_prompts_and_read_only_internal_objective_are_used (3 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_doc_driven_investigation.py

[passed] test_architecture_boundary_doc_driven_investigation::test_code_first_without_documentation_is_unchanged (332 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_enriched_structural_cycle_uses_the_same_claim_assessment_path (340 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_normal_synthesis_and_finalize_still_accept_extended_candidates (356 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[supported] (334 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[contradicted] (349 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[not_applicable] (320 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[inconclusive] (340 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_multiple_claims_are_independent_and_no_catalog_leak (349 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_documented_boundary_without_planned_relationships_loads_source (342 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_global_claim_remains_local_even_when_a_portion_is_supported (386 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_bounded_projection_omits_whole_claim_not_literal_quotes (220 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_prompt_distinguishes_permissions_mixed_claims_and_global_coverage (3 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[unknown_claim] (346 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[duplicate] (338 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[claim_as_evidence] (338 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[invented_evidence] (335 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[unexamined_relationship] (346 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[invented_symbol] (355 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[no_source] (334 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[missing_candidate_claim] (335 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_catalog_integrity_failure_is_explicit[missing] (331 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_catalog_integrity_failure_is_explicit[bad_section] (354 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_catalog_integrity_failure_is_explicit[bad_identity] (328 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_missing_assessment_is_pending_not_implicit_no_finding (343 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_missing_code_never_supports_documentary_compatibility (223 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_contradicted_directed_edge_requires_both_source_endpoints (328 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_documentary_uncertainty_cannot_become_supported_by_source_alone (335 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_existing_repair_can_patch_assessment_citations_without_rewriting_status (367 ms)
[passed] test_architecture_boundary_doc_driven_investigation::test_runner_reaches_investigate_but_not_synthesis_and_retains_claims (343 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_doc_driven_planning.py

[passed] test_architecture_boundary_doc_driven_planning::test_without_documentation_preserves_structural_menu (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_normative_claim_has_separate_identity_and_original_provenance (68 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_groups_same_boundary_without_losing_multiple_evidence_references (66 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_same_files_different_obligations_are_not_deduplicated (65 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_document_paths_never_map_to_code_and_unresolved_owners_stay_pending (64 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_related_uncertainty_is_not_a_normative_task[unknown] (67 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_related_uncertainty_is_not_a_normative_task[ambiguity] (64 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_related_uncertainty_is_not_a_normative_task[discrepancy] (65 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_incompatible_context_does_not_disable_structural_planning[repository_id] (66 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_incompatible_context_does_not_disable_structural_planning[commit] (64 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_claim_and_opportunity_ids_are_stable_under_input_reordering (66 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_identity_does_not_depend_on_evidence_or_subject_reference_order (69 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_one_broad_claim_can_seed_independently_owned_scopes (62 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_distinct_symbol_boundaries_sharing_files_are_not_merged (65 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_explicit_cross_project_interaction_keeps_both_owners (64 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_validation_errors_only_block_affected_documentary_claims (62 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item0] (62 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item1] (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item2] (64 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item3] (65 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_combined_model_menu_preserves_original_claims_and_planning_coverage (79 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_documentary_selection_is_grounded_and_never_forced[False] (79 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_documentary_selection_is_grounded_and_never_forced[True] (79 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_menu_and_context_limits_leave_claims_recoverable (109 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_runner_graph_stops_after_planning (75 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_cycle_reuses_applicable_rule_without_a_duplicate_documentary_probe (64 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_cycle_with_unrelated_direction_rule_does_not_acquire_claims (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_cycle_respects_explicit_documentary_exceptions (65 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_large_rule_is_partitioned_with_explicit_partial_selection (88 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_unique_documented_path_suffix_is_corroborated_not_invented (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_multiple_possible_source_roots_remain_ambiguous (67 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_unspecified_modality_uses_actual_architectural_language[app.api allowed imports are app.store interfaces.-applicable] (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_unspecified_modality_uses_actual_architectural_language[app.api has an import example involving app.store.-not_applicable] (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_unspecified_modality_uses_actual_architectural_language[app.api displays an order total.-not_applicable] (64 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_one_claim_can_enrich_independent_cycles_without_double_counting (70 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_non_applicable_claims_are_not_pending_obligations (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_documented_layer_labels_require_real_documentary_ownership (63 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_directed_applicability_does_not_reverse_a_two_owner_title (65 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_large_documentary_attachment_does_not_evict_its_structural_cycle (105 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_multiple_cycle_obligations_keep_each_original_reference (66 ms)
[passed] test_architecture_boundary_doc_driven_planning::test_documented_group_resolution_is_order_independent (63 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_doc_driven_synthesis.py

[passed] test_architecture_boundary_doc_driven_synthesis::test_single_assessment_preserves_original_provenance_scope_and_limits (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_supported_and_contradicted_disjoint_scopes_are_not_a_logical_conflict (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_opposed_outcomes_on_same_scope_remain_separate_and_require_review[anchors0-same_technical_anchors] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_opposed_outcomes_on_same_scope_remain_separate_and_require_review[anchors1-overlapping_or_unknown] (15 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_disjoint_source_ranges_on_same_file_are_not_the_same_interaction (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_not_applicable_is_local_and_inconclusive_keeps_its_missing_information (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_selected_but_never_assessed_or_delivered_stays_pending (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_synthetic_budget_placeholder_does_not_count_as_effective[host_pending] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_synthetic_budget_placeholder_does_not_count_as_effective[unknown] (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_empty_exception_list_is_not_evidence_of_no_exceptions (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[missing_claim-claim_missing_from_catalog] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[doc_as_code-documentary_id_used_as_technical_evidence] (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[unknown_evidence-unknown_technical_evidence] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[wrong_task-claim_not_associated_with_investigation] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[bad_source-unverified_technical_provenance] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[bad_scope-assessment_scope_without_source] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[bad_document-invalid_documentary_provenance] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_duplicate_input_is_deduplicated_but_different_assessments_are_not_overwritten (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_new_delivery_receipts_and_legacy_unknown_are_not_confused (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_deterministic_under_result_order_changes_and_no_input_mutation (8 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_no_documentation_has_no_claims_and_no_global_compliance (4 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_round_trip_keeps_documentary_catalog_and_original_conclusions (6 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_candidate_documentary_ids_are_identity_sets_without_changing_original_fields (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_candidate_collisions_preserve_differences_and_stable_ids[changes0] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_candidate_collisions_preserve_differences_and_stable_ids[changes1] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_candidate_collisions_preserve_differences_and_stable_ids[changes2] (5 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_runner_default_reaches_synthesis_and_finalize_without_extra_model_calls (404 ms)
[passed] test_architecture_boundary_doc_driven_synthesis::test_actual_host_fallback_is_not_misreported_as_evaluated (221 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_doc_driven_tokens.py

[passed] test_architecture_boundary_doc_driven_tokens::test_global_switch_disables_task_and_parent_caps_but_accounts_usage (330 ms)
[passed] test_architecture_boundary_doc_driven_tokens::test_global_enabled_policy_enforces_cumulative_limits (229 ms)
[passed] test_architecture_boundary_doc_driven_tokens::test_reenabled_per_task_limit_remains_effective (332 ms)
[passed] test_architecture_boundary_doc_driven_tokens::test_global_enabled_policy_retains_input_limit (221 ms)
[passed] test_architecture_boundary_doc_driven_tokens::test_runner_rejects_local_budget_switch (8 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_doc_driven_verification.py

[passed] test_architecture_boundary_doc_driven_verification::test_prohibited_import_directive_matches_imported_specifier_and_route[app/orders-route.ts] (418 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_prohibited_import_directive_matches_imported_specifier_and_route[app/accounting-periods-route.ts] (422 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_non_verifiable_candidate_surfaces_limitation_and_no_directive (285 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_claim_without_enforceable_specifier_or_source_blocks_directive (286 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_directive_lists_only_explicitly_prohibited_specifiers (307 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_diagnostic_incorrect_verifier_is_not_allowed (4 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_verification_references_components_strictly (4 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_blackboard_and_report_preserve_verification_and_provenance (433 ms)
[passed] test_architecture_boundary_doc_driven_verification::test_no_verification_survives_old_shape_blackboard (435 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_investigation.py

[passed] test_architecture_boundary_investigation::test_graph_iterates_multiple_queries_and_tasks_in_sequence (127 ms)
[passed] test_architecture_boundary_investigation::test_finding_candidate_requires_real_source_symbols_and_returned_relationships (104 ms)
[passed] test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[evidence] (117 ms)
[passed] test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[symbol] (121 ms)
[passed] test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[relationship] (113 ms)
[passed] test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[component] (124 ms)
[passed] test_architecture_boundary_investigation::test_metadata_alone_cannot_be_no_finding (97 ms)
[passed] test_architecture_boundary_investigation::test_inconclusive_is_valid_without_fabricated_evidence (88 ms)
[passed] test_architecture_boundary_investigation::test_duplicate_queries_are_reused_and_stall_is_bounded (105 ms)
[passed] test_architecture_boundary_investigation::test_query_cache_is_reused_between_investigations (108 ms)
[passed] test_architecture_boundary_investigation::test_task_limits_preserve_fairness_and_terminate[limits0] (117 ms)
[passed] test_architecture_boundary_investigation::test_task_limits_preserve_fairness_and_terminate[limits1] (134 ms)
[failed] test_architecture_boundary_investigation::test_tool_count_caps_are_disabled_without_disabling_usage_or_other_limits (64 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[failed] test_architecture_boundary_investigation::test_finite_tool_limits_can_be_explicitly_reenabled (62 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[failed] test_architecture_boundary_investigation::test_unlimited_default_is_boundary_only_and_repository_defaults_remain_limited (5 ms)
- error: AttributeError: 'BoundaryConfig' object has no attribute 'unlimited_tool_calls'
[failed] test_architecture_boundary_investigation::test_global_model_budget_marks_remaining_tasks_inconclusive (74 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[failed] test_architecture_boundary_investigation::test_model_and_task_call_caps_are_disabled_including_indirect_graph_step_cap (71 ms)
- error: ValueError: The repository budget must permit at least four model calls.
[passed] test_architecture_boundary_investigation::test_tools_errors_are_visible_and_do_not_prevent_next_task (104 ms)
[passed] test_architecture_boundary_investigation::test_scope_expansion_requires_reason_and_documentation_is_unavailable (95 ms)
[passed] test_architecture_boundary_investigation::test_documentation_and_nonproduction_cannot_be_read_by_default[docs/rules.py] (88 ms)
[passed] test_architecture_boundary_investigation::test_documentation_and_nonproduction_cannot_be_read_by_default[fixtures/fake.py] (90 ms)
[passed] test_architecture_boundary_investigation::test_documentation_and_nonproduction_cannot_be_read_by_default[README.md] (89 ms)
[passed] test_architecture_boundary_investigation::test_source_metadata_filters_nonproduction_rows (96 ms)
[passed] test_architecture_boundary_investigation::test_per_task_token_admission_does_not_consume_calls_for_later_tasks (100 ms)
[passed] test_architecture_boundary_investigation::test_explicit_fixture_target_is_preserved_during_investigation (100 ms)
[passed] test_architecture_boundary_investigation::test_schema_corrections_cannot_escape_per_task_call_limit (108 ms)
[passed] test_architecture_boundary_investigation::test_tool_exception_is_sanitized_and_retained_as_a_limitation (94 ms)
[passed] test_architecture_boundary_investigation::test_native_structured_provider_uses_same_tool_cycle (94 ms)
[passed] test_architecture_boundary_investigation::test_planning_tool_result_is_reused_without_executing_same_query_again (97 ms)
[passed] test_architecture_boundary_investigation::test_commit_mismatch_cannot_be_closed_as_no_finding (155 ms)
[passed] test_architecture_boundary_investigation::test_one_slow_task_times_out_without_restarting_completed_or_blocking_later_tasks (152 ms)
[failed] test_architecture_boundary_investigation::test_blackboard_publishes_evidence_not_provisional_candidates_as_findings (93 ms)
- error: KeyError: 'investigation'

#### tests/units/agent-server/architecture/test_architecture_boundary_planning.py

[passed] test_architecture_boundary_planning::test_three_internal_applications_and_both_code_backed_integrations (153 ms)
[passed] test_architecture_boundary_planning::test_model_bias_is_reported_without_adding_unselected_applications (244 ms)
[passed] test_architecture_boundary_planning::test_model_can_abstain_or_select_fewer_than_twelve_tasks[0] (91 ms)
[passed] test_architecture_boundary_planning::test_model_can_abstain_or_select_fewer_than_twelve_tasks[1] (87 ms)
[passed] test_architecture_boundary_planning::test_model_can_abstain_or_select_fewer_than_twelve_tasks[3] (86 ms)
[passed] test_architecture_boundary_planning::test_balancing_preserves_diversity_only_within_selected_projects (89 ms)
[passed] test_architecture_boundary_planning::test_small_menu_and_context_preserve_real_internal_application_diversity (248 ms)
[passed] test_architecture_boundary_planning::test_dependencies_without_boundary_support_do_not_force_application_quotas (226 ms)
[passed] test_architecture_boundary_planning::test_repeated_component_interactions_keep_their_independent_references (100 ms)
[passed] test_architecture_boundary_planning::test_weak_api_label_does_not_suppress_better_indexed_boundary_evidence (79 ms)
[passed] test_architecture_boundary_planning::test_configurable_plan_size_and_compact_context[6] (129 ms)
[passed] test_architecture_boundary_planning::test_configurable_plan_size_and_compact_context[10] (126 ms)
[passed] test_architecture_boundary_planning::test_configurable_plan_size_and_compact_context[15] (124 ms)
[passed] test_architecture_boundary_planning::test_no_padding_for_ordinary_imports_or_empty_applications (76 ms)
[passed] test_architecture_boundary_planning::test_unknown_destinations_do_not_invent_inter_application_edges[http://foreign.invalid/api/orders] (141 ms)
[passed] test_architecture_boundary_planning::test_unknown_destinations_do_not_invent_inter_application_edges[/api/orders] (143 ms)
[passed] test_architecture_boundary_planning::test_unknown_destinations_do_not_invent_inter_application_edges[DYNAMIC_URL] (139 ms)
[passed] test_architecture_boundary_planning::test_unconnected_applications_are_not_connected_by_common_imports (80 ms)
[passed] test_architecture_boundary_planning::test_literal_client_factories_resolve_bases_with_binding_provenance (148 ms)
[passed] test_architecture_boundary_planning::test_comments_strings_and_shadowed_network_names_do_not_create_clients (87 ms)
[passed] test_architecture_boundary_planning::test_conflicting_listener_bindings_remain_ambiguous (155 ms)
[passed] test_architecture_boundary_planning::test_dynamic_http_method_is_not_invented_as_get (143 ms)
[passed] test_architecture_boundary_planning::test_multiple_entrypoints_for_one_integration_boundary_are_one_investigation (150 ms)
[passed] test_architecture_boundary_planning::test_distinct_boundaries_sharing_an_application_are_not_deduplicated (159 ms)
[passed] test_architecture_boundary_planning::test_explicit_test_and_fixture_scopes_are_honored[frontend/fixtures] (145 ms)
[passed] test_architecture_boundary_planning::test_explicit_test_and_fixture_scopes_are_honored[backend/ai-providers.integration.test.ts] (141 ms)
[passed] test_architecture_boundary_planning::test_exclusive_boundary_scope_and_inferred_interfaces_are_not_automatically_preferred (145 ms)
[passed] test_architecture_boundary_planning::test_type_only_cycle_is_not_a_runtime_cycle (85 ms)
[passed] test_architecture_boundary_planning::test_cycle_and_minority_direction_of_same_boundary_are_deduplicated (81 ms)
[passed] test_architecture_boundary_planning::test_scan_budget_disable_and_incomplete_index_are_reported (157 ms)
[passed] test_architecture_boundary_planning::test_optional_structural_queries_are_bounded_and_cached_in_context (75 ms)
[passed] test_architecture_boundary_planning::test_invalid_selection_and_model_calls_fail_closed (104 ms)
[passed] test_architecture_boundary_planning::test_token_admission_is_preserved (88 ms)
[passed] test_architecture_boundary_planning::test_planning_timeout_does_not_become_success (85 ms)
[failed] test_architecture_boundary_planning::test_local_configuration_defaults_levels_and_parent_compatibility (4 ms)
- error:  +  where False = isinstance(BoundaryConfig(provider_request_timeout_seconds=90, max_provider_retries=4, provider_request_interval_seconds=0, provi...tions=15, max_component_probes_per_group_pair=2, max_integration_scan_files=60, max_integr
[passed] test_architecture_boundary_planning::test_same_candidates_reordered_are_not_reported_as_replacements (97 ms)
[passed] test_architecture_boundary_planning::test_graph_connects_synthesis_and_finalization_and_runner_preserves_json_contract (105 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_reasoning.py

[passed] test_architecture_boundary_reasoning::test_bidirectional_components_can_be_legitimate_or_contradict_an_inferred_interface[False] (125 ms)
[passed] test_architecture_boundary_reasoning::test_bidirectional_components_can_be_legitimate_or_contradict_an_inferred_interface[True] (114 ms)
[passed] test_architecture_boundary_reasoning::test_additional_source_is_requested_when_initial_windows_do_not_show_the_contract (130 ms)
[passed] test_architecture_boundary_reasoning::test_missing_implementation_and_boundary_evidence_can_close_inconclusive (109 ms)
[passed] test_architecture_boundary_reasoning::test_investigation_prompt_requires_inference_and_positive_scoped_legitimacy_without_named_patterns_as_proof (3 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_runner.py

[passed] test_architecture_boundary_runner::test_runner_uses_the_corresponding_agent_package[architecture_boundary] (4 ms)
[passed] test_architecture_boundary_runner::test_runner_uses_the_corresponding_agent_package[architecture_boundary_doc_driven] (4 ms)
[skipped] test_architecture_boundary_runner::test_doc_driven_loads_canonical_context_into_request[architecture_boundary] (4 ms)
- error: sin motivo registrado
[failed] test_architecture_boundary_runner::test_doc_driven_loads_canonical_context_into_request[architecture_boundary_doc_driven] (9 ms)
- error:   Use -v to get more diff
[skipped] test_architecture_boundary_runner::test_doc_driven_without_context_does_not_load_a_default_file[architecture_boundary] (5 ms)
- error: sin motivo registrado
[passed] test_architecture_boundary_runner::test_doc_driven_without_context_does_not_load_a_default_file[architecture_boundary_doc_driven] (7 ms)
[passed] test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary-readable] (64 ms)
[passed] test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary-json] (62 ms)
[passed] test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary_doc_driven-readable] (64 ms)
[passed] test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary_doc_driven-json] (63 ms)

#### tests/units/agent-server/architecture/test_architecture_boundary_synthesis.py

[passed] test_architecture_boundary_synthesis::test_exact_duplicates_combine_evidence_and_origins_without_mutating_conclusions (3 ms)
[passed] test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference0] (3 ms)
[passed] test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference1] (14 ms)
[passed] test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference2] (3 ms)
[passed] test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference3] (4 ms)
[passed] test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference4] (4 ms)
[passed] test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference5] (3 ms)
[passed] test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference6] (3 ms)
[passed] test_architecture_boundary_synthesis::test_generated_ids_do_not_collide_with_existing_model_ids (4 ms)
[passed] test_architecture_boundary_synthesis::test_finalize_retains_original_results_ledger_and_provisional_candidate_fields (77 ms)
[passed] test_architecture_boundary_synthesis::test_real_graph_without_findings_preserves_conclusions_and_phase_accounting[no_finding] (94 ms)
[passed] test_architecture_boundary_synthesis::test_real_graph_without_findings_preserves_conclusions_and_phase_accounting[inconclusive] (92 ms)
[passed] test_architecture_boundary_synthesis::test_abstention_still_reaches_synthesis_and_finalize_without_extra_calls (77 ms)

#### tests/units/agent-server/architecture/test_architecture_context_agent.py

[passed] test_architecture_context_agent::test_direct_endpoint_completes_exploration_and_retains_documentary_gaps (356 ms)
[passed] test_architecture_context_agent::test_direct_input_rejects_narrative_overrides_and_invalid_commit (231 ms)
[passed] test_architecture_context_agent::test_complete_documentary_coverage_remains_native (339 ms)
[passed] test_architecture_context_agent::test_empty_documentation_is_partial_without_model_calls (381 ms)

#### tests/units/agent-server/architecture/test_architecture_context_discovery.py

[passed] test_architecture_context_discovery::test_langgraph_discovery_reads_only_metadata_and_returns_sorted_catalog (332 ms)
[passed] test_architecture_context_discovery::test_discovery_fetches_all_pages_without_expanding_planner_context (606 ms)
[passed] test_architecture_context_discovery::test_discovery_isolates_repositories_and_commits (708 ms)
[passed] test_architecture_context_discovery::test_empty_index_is_valid_but_still_checks_identity (208 ms)
[passed] test_architecture_context_discovery::test_unknown_index_is_not_an_empty_success (331 ms)
[passed] test_architecture_context_discovery::test_failed_page_clears_stale_and_partial_catalog[error0] (316 ms)
[passed] test_architecture_context_discovery::test_failed_page_clears_stale_and_partial_catalog[error1] (322 ms)
[passed] test_architecture_context_discovery::test_inconsistent_page_identity_is_rejected (321 ms)

#### tests/units/agent-server/architecture/test_architecture_context_extraction.py

[passed] test_architecture_context_extraction::test_empty_section_is_processed_and_coverage_is_assessed_once (11 ms)
[passed] test_architecture_context_extraction::test_adr_navigation_metadata_is_processed_without_inventing_claims (4 ms)
[passed] test_architecture_context_extraction::test_adr_prose_below_metadata_still_requires_extraction (3 ms)
[passed] test_architecture_context_extraction::test_rejected_section_is_retried_once_with_original_evidence (18 ms)
[passed] test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates0-plan_retrieval] (4 ms)
[passed] test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates1-__end__] (4 ms)
[passed] test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates2-__end__] (3 ms)
[passed] test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates3-__end__] (3 ms)
[passed] test_architecture_context_extraction::test_diversity_continuation_respects_iteration_limit_and_information_gain (4 ms)
[passed] test_architecture_context_extraction::test_workflow_explores_unread_sources_after_complete_coverage (15 ms)
[failed] test_architecture_context_extraction::test_extraction_exception_is_logged_and_empty_knowledge_skips_coverage (6496 ms)
- error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052B4AE030>.text
[failed] test_architecture_context_extraction::test_invalid_citation_does_not_discard_valid_claim_or_prior_knowledge (14 ms)
- error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052B4AD590>.text
[passed] test_architecture_context_extraction::test_malformed_category_does_not_discard_other_category_assessments (12 ms)
[passed] test_architecture_context_extraction::test_partial_section_recovers_without_losing_accepted_claims (14 ms)
[passed] test_architecture_context_extraction::test_dense_detail_review_is_additive_and_budgeted_across_rounds[0] (14 ms)
[passed] test_architecture_context_extraction::test_dense_detail_review_is_additive_and_budgeted_across_rounds[1] (13 ms)
[passed] test_architecture_context_extraction::test_omitted_section_is_retried_alone_once_without_reprocessing_accepted_peer[True] (16 ms)
[passed] test_architecture_context_extraction::test_omitted_section_is_retried_alone_once_without_reprocessing_accepted_peer[False] (18 ms)
[passed] test_architecture_context_extraction::test_relationship_support_excludes_unprocessed_evidence_and_keeps_categories (4 ms)
[passed] test_architecture_context_extraction::test_relationship_source_compaction_preserves_catalog_ranges_and_statuses (3 ms)
[passed] test_architecture_context_extraction::test_relationship_context_does_not_change_other_assessments_or_force_coverage (7 ms)
[passed] test_architecture_context_extraction::test_original_line_ranges_reconstruct_markdown_table_and_mermaid_verbatim (13 ms)
[passed] test_architecture_context_extraction::test_absolute_line_payload_and_literal_reconstruction[A paragraph describes the gateway.\r\nAnother paragraph.\r\n] (3 ms)
[passed] test_architecture_context_extraction::test_absolute_line_payload_and_literal_reconstruction[| Operation | Result |\n|---|---|\n| route | response |\n] (3 ms)
[passed] test_architecture_context_extraction::test_absolute_line_payload_and_literal_reconstruction[```mermaid\ngraph TD\n  A-->B\n```] (3 ms)
[passed] test_architecture_context_extraction::test_empty_or_heading_only_evidence_is_rejected[   \n\t\n] (4 ms)
[passed] test_architecture_context_extraction::test_empty_or_heading_only_evidence_is_rejected[## Gateway\n] (3 ms)
[passed] test_architecture_context_extraction::test_empty_or_heading_only_evidence_is_rejected[Gateway\n=======\n] (3 ms)
[passed] test_architecture_context_extraction::test_coverage_receives_full_catalog_and_pending_sources_not_just_generic_claims (20 ms)
[passed] test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[aims to keep modules independent-unspecified] (12 ms)
[passed] test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[requests are routed through the gateway-unspecified] (13 ms)
[passed] test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[HTTP is not implemented-unspecified] (13 ms)
[passed] test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[the server does not expose HTTP-unspecified] (13 ms)
[passed] test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[all clients MUST authenticate-required] (11 ms)
[passed] test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[clients MUST NOT bypass authentication-prohibited] (13 ms)
[passed] test_architecture_context_extraction::test_normative_prompt_separates_permissions_and_prohibitions_without_rewriting_evidence (12 ms)
[passed] test_architecture_context_extraction::test_compact_coverage_across_rounds_preserves_all_claims_and_large_evidence (49 ms)
[failed] test_architecture_context_extraction::test_compact_coverage_overflow_is_explicit_and_does_not_truncate (11 ms)
- error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052AA51950>.text
[failed] test_architecture_context_extraction::test_cross_section_evidence_ids_are_rejected_and_section_is_failed (11 ms)
- error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052ADDA850>.text
[passed] test_architecture_context_extraction::test_extraction_batches_twelve_sections_without_truncating (30 ms)
[passed] test_architecture_context_extraction::test_quote_accepts_original_lines_not_model_reformatted_text (14 ms)
[passed] test_architecture_context_extraction::test_model_none_preserves_accumulated_knowledge_and_categories (5 ms)
[failed] test_architecture_context_extraction::test_coverage_exception_is_logged_and_call_has_coverage_stage (9 ms)
- error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x000002052B27E8A0>.text
[passed] test_architecture_context_extraction::test_category_coverage_splits_large_corpus_without_dropping_claims (11 ms)
[passed] test_architecture_context_extraction::test_category_coverage_rejects_response_for_different_category (8 ms)
[passed] test_architecture_context_extraction::test_architecture_context_stops_after_one_round_with_budgets_disabled (3 ms)

#### tests/units/agent-server/architecture/test_architecture_context_extraction_evaluation.py

[passed] test_architecture_context_extraction_evaluation::test_score_separates_information_from_classification_and_does_not_double_count (4 ms)
[passed] test_architecture_context_extraction_evaluation::test_keywords_without_correct_evidence_do_not_count[False] (5 ms)
[passed] test_architecture_context_extraction_evaluation::test_keywords_without_correct_evidence_do_not_count[True] (5 ms)
[passed] test_architecture_context_extraction_evaluation::test_missing_retrieval_is_not_reported_as_extraction_failure (4 ms)
[passed] test_architecture_context_extraction_evaluation::test_changed_source_is_rejected_before_evaluation (4 ms)
[passed] test_architecture_context_extraction_evaluation::test_cli_does_not_construct_models_without_explicit_real_flag (20 ms)

#### tests/units/agent-server/architecture/test_architecture_context_finalization.py

[passed] test_architecture_context_finalization::test_final_node_preserves_valid_knowledge_and_confirms_seven_categories (19 ms)
[passed] test_architecture_context_finalization::test_partial_coverage_retains_only_individually_confirmed_categories[False] (4 ms)
[passed] test_architecture_context_finalization::test_partial_coverage_retains_only_individually_confirmed_categories[True] (4 ms)
[passed] test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[quote] (4 ms)
[passed] test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[range] (4 ms)
[passed] test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[section] (4 ms)
[passed] test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[ids] (4 ms)
[passed] test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[blank] (4 ms)
[passed] test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[repository_id-foreign] (4 ms)
[passed] test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[commit-other] (4 ms)
[passed] test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[index_id-other] (5 ms)
[passed] test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[content_hash-other] (4 ms)
[passed] test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[path-invented.md] (4 ms)
[passed] test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[line_count-6] (4 ms)
[passed] test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[end_line-5] (4 ms)
[passed] test_architecture_context_finalization::test_invalid_issue_references_are_reported_without_removing_valid_claims[section] (4 ms)
[passed] test_architecture_context_finalization::test_invalid_issue_references_are_reported_without_removing_valid_claims[document] (4 ms)
[passed] test_architecture_context_finalization::test_early_termination_keeps_valid_knowledge_but_never_reports_complete (4 ms)
[passed] test_architecture_context_finalization::test_discovery_failure_has_a_failed_final_result_without_invented_sources (4 ms)
[passed] test_architecture_context_finalization::test_result_contract_rejects_complete_with_failed_assessment (4 ms)
[passed] test_architecture_context_finalization::test_category_rationale_survives_canonical_export_and_legacy_artifacts (4 ms)
[passed] test_architecture_context_finalization::test_duplicate_section_ids_are_not_silently_resolved (4 ms)
[passed] test_architecture_context_finalization::test_catalog_document_must_belong_to_the_trusted_index[repository_id] (4 ms)
[passed] test_architecture_context_finalization::test_catalog_document_must_belong_to_the_trusted_index[commit] (4 ms)
[passed] test_architecture_context_finalization::test_catalog_document_must_belong_to_the_trusted_index[index_id] (4 ms)
[passed] test_architecture_context_finalization::test_foreign_section_does_not_discard_other_valid_documentary_knowledge (4 ms)

#### tests/units/agent-server/architecture/test_architecture_context_observability.py

[passed] test_architecture_context_observability::test_heading_only_claim_emits_rejected_event (11 ms)
[passed] test_architecture_context_observability::test_coverage_not_run_emits_event_when_payload_exceeds_limit (13 ms)
[passed] test_architecture_context_observability::test_claim_rejection_reaches_execution_buffer_and_trace_sink (13 ms)
[passed] test_architecture_context_observability::test_finalization_emits_status_once (4 ms)

#### tests/units/agent-server/architecture/test_architecture_context_planning.py

[passed] test_architecture_context_planning::test_langgraph_planner_returns_only_structured_plan_and_accounts_usage (10 ms)
[passed] test_architecture_context_planning::test_diversity_mode_can_enrich_covered_categories_without_changing_coverage (7 ms)
[passed] test_architecture_context_planning::test_planner_receives_actual_coverage_gaps_and_preserves_lexical_queries (7 ms)
[passed] test_architecture_context_planning::test_later_invalid_plan_gets_one_validated_correction (10 ms)
[passed] test_architecture_context_planning::test_contextual_plan_errors_have_safe_codes_and_correction_remains_bounded[task0-retrieval_unknown_path] (11 ms)
[passed] test_architecture_context_planning::test_contextual_plan_errors_have_safe_codes_and_correction_remains_bounded[task1-retrieval_repeated_operation] (12 ms)
[passed] test_architecture_context_planning::test_contextual_plan_errors_have_safe_codes_and_correction_remains_bounded[task2-retrieval_nonpending_category] (11 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks0] (7 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks1] (8 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks2] (7 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks3] (6 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks4] (7 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks5] (6 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks6] (7 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks7] (7 ms)
[passed] test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks8] (7 ms)
[passed] test_architecture_context_planning::test_prior_retrieval_and_pending_needs_are_used_without_extracting (17 ms)
[passed] test_architecture_context_planning::test_previous_plan_is_not_repeated (8 ms)
[passed] test_architecture_context_planning::test_empty_catalog_or_no_pending_needs_skips_model[change0] (5 ms)
[passed] test_architecture_context_planning::test_empty_catalog_or_no_pending_needs_skips_model[change1] (5 ms)
[passed] test_architecture_context_planning::test_discovery_failure_is_not_treated_as_empty_catalog (5 ms)
[passed] test_architecture_context_planning::test_shared_call_budget_applies_across_iterations (17 ms)
[passed] test_architecture_context_planning::test_architecture_context_cannot_opt_out_of_global_call_budget (6 ms)
[passed] test_architecture_context_planning::test_shared_token_budget_blocks_provider (7 ms)
[passed] test_architecture_context_planning::test_later_round_budget_stop_preserves_accumulated_state (6 ms)
[passed] test_architecture_context_planning::test_global_disabled_budgets_allow_later_planning_past_ledger_limit (7 ms)
[passed] test_architecture_context_planning::test_large_catalog_is_compact_and_still_prioritizes_architecture_paths (25 ms)
[passed] test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[architectural_style-architecture.md] (7 ms)
[passed] test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[components-components.md] (7 ms)
[passed] test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[responsibilities-responsibilities.md] (7 ms)
[passed] test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[relationships-relationships.md] (7 ms)
[passed] test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[constraints-constraints.md] (7 ms)
[passed] test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[interfaces_and_contracts-contracts.md] (8 ms)
[passed] test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[architectural_decisions-decisions.md] (7 ms)
[passed] test_architecture_context_planning::test_planned_and_executed_tasks_are_not_conflated_with_recovered_sections (7 ms)
[passed] test_architecture_context_planning::test_prompt_history_is_bounded_but_duplicate_validation_uses_full_history (20 ms)
[passed] test_architecture_context_planning::test_planning_context_ignores_claim_volume_but_keeps_open_reference_and_task (24 ms)
[passed] test_architecture_context_planning::test_planner_consumes_retrieval_outcomes_without_confusing_limits_with_execution (11 ms)

#### tests/units/agent-server/architecture/test_architecture_context_retrieval.py

[passed] test_architecture_context_retrieval::test_graph_reads_all_original_sections_with_provenance_and_no_git (359 ms)
[passed] test_architecture_context_retrieval::test_search_and_read_share_fragments_without_duplicate_results (346 ms)
[passed] test_architecture_context_retrieval::test_empty_search_and_empty_document_are_valid_distinct_outcomes (349 ms)
[passed] test_architecture_context_retrieval::test_error_does_not_become_no_results_and_later_tasks_continue (361 ms)
[passed] test_architecture_context_retrieval::test_unknown_index_and_invalid_path_are_explicit_errors (364 ms)
[passed] test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits0-budget0] (347 ms)
[passed] test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits1-budget1] (338 ms)
[passed] test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits2-budget2] (341 ms)
[passed] test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits3-budget3] (351 ms)
[passed] test_architecture_context_retrieval::test_call_budget_persists_and_unexecuted_tasks_are_identified (356 ms)
[passed] test_architecture_context_retrieval::test_expired_deadline_prevents_source_calls (332 ms)
[passed] test_architecture_context_retrieval::test_commit_isolation_and_stale_catalog_rejection (543 ms)
[passed] test_architecture_context_retrieval::test_foreign_repository_results_and_stale_sections_are_rejected (543 ms)
[passed] test_architecture_context_retrieval::test_document_service_pages_and_rejects_unknown_exact_paths (366 ms)
[passed] test_architecture_context_retrieval::test_failed_later_read_page_preserves_only_valid_partial_results (340 ms)
[passed] test_architecture_context_retrieval::test_identical_text_at_different_paths_preserves_both_origins (486 ms)

#### tests/units/agent-server/architecture/test_architecture_context_runner.py

[passed] test_architecture_context_runner::test_usage_rollup_separates_retry_attempts_reported_and_estimated_tokens (4 ms)
[passed] test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-False] (342 ms)
[passed] test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-True] (288 ms)
[passed] test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-file-False] (354 ms)
[passed] test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-file-True] (269 ms)
[passed] test_architecture_context_runner::test_node_error_returns_failure (208 ms)
[passed] test_architecture_context_runner::test_output_and_database_validation_precedes_writes (50 ms)
[passed] test_architecture_context_runner::test_direct_script_execution (1756 ms)
[passed] test_architecture_context_runner::test_stdout_prints_full_report_without_json_file (279 ms)
[passed] test_architecture_context_runner::test_stdout_and_output_are_mutually_exclusive (45 ms)
[passed] test_architecture_context_runner::test_runner_executes_planner_and_exports_plan (288 ms)
[passed] test_architecture_context_runner::test_runner_stops_after_one_round_without_followup_planning (304 ms)
[passed] test_architecture_context_runner::test_runner_continues_for_pending_interfaces_and_accumulates_two_rounds[False] (60342 ms)
[passed] test_architecture_context_runner::test_runner_continues_for_pending_interfaces_and_accumulates_two_rounds[True] (60378 ms)
[passed] test_architecture_context_runner::test_default_export_is_canonical_final_result[--stdout] (257 ms)
[passed] test_architecture_context_runner::test_default_export_is_canonical_final_result[--output] (222 ms)
[passed] test_architecture_context_runner::test_default_export_is_canonical_final_result[--output-file] (205 ms)
[passed] test_architecture_context_runner::test_later_planner_failure_finalizes_and_exports_previous_valid_knowledge (293 ms)
[passed] test_architecture_context_runner::test_discovery_only_does_not_create_model (276 ms)
[passed] test_architecture_context_runner::test_stdout_no_trace_keeps_json_clean_and_prints_usage_summary (285 ms)
[passed] test_architecture_context_runner::test_runner_prints_partial_usage_after_provider_failure (290 ms)
[passed] test_architecture_context_runner::test_empty_catalog_needs_no_credentials_and_has_empty_plan (222 ms)
[passed] test_architecture_context_runner::test_provider_failure_closes_client_and_returns_failure (307 ms)
[passed] test_architecture_context_runner::test_no_trace_disables_operational_and_exception_traces[False] (282 ms)
[passed] test_architecture_context_runner::test_no_trace_disables_operational_and_exception_traces[True] (284 ms)
[passed] test_architecture_context_runner::test_runner_respects_global_finite_budget_and_preserves_failed_attempt_accounting (289 ms)
[passed] test_architecture_context_runner::test_output_override_reaches_both_model_settings_and_execution_limits (290 ms)
[passed] test_architecture_context_runner::test_duplicate_planning_json_is_diagnosed_without_payload_leak (289 ms)
[passed] test_architecture_context_runner::test_runner_verifies_commit_and_keeps_selected_subdirectory (324 ms)

#### tests/units/agent-server/architecture/test_architecture_coverage.py

[passed] test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[True-True] (308 ms)
[passed] test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[True-False] (250 ms)
[passed] test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[False-True] (352 ms)
[passed] test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[False-False] (310 ms)

#### tests/units/agent-server/architecture/test_architecture_discovery.py

[passed] test_architecture_discovery::test_connected_candidates_require_adapter_implementation_not_only_import (72 ms)
[passed] test_architecture_discovery::test_primary_connected_source_set_survives_context_fitting (3 ms)
[passed] test_architecture_discovery::test_file_shaped_citation_alias_requires_one_inspected_source_range[0] (72 ms)
[passed] test_architecture_discovery::test_file_shaped_citation_alias_requires_one_inspected_source_range[1] (74 ms)
[passed] test_architecture_discovery::test_file_shaped_citation_alias_requires_one_inspected_source_range[2] (77 ms)
[passed] test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[False-False] (73 ms)
[passed] test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[False-True] (74 ms)
[passed] test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[True-False] (73 ms)
[passed] test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[True-True] (76 ms)
[passed] test_architecture_discovery::test_endpoint_citations_do_not_establish_an_unresolved_or_reversed_connection (75 ms)

#### tests/units/agent-server/architecture/test_diagram.py

[passed] test_diagram::test_multiple_views_and_deviations_are_traceable_and_reviewable (69 ms)
[passed] test_diagram::test_deviation_annotations_reject_unavailable_references[/deviations/99-node_ids0] (65 ms)
[passed] test_diagram::test_deviation_annotations_reject_unavailable_references[/deviations/0-node_ids1] (65 ms)
[passed] test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-existing organization] (65 ms)
[passed] test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-existing nodes] (67 ms)
[passed] test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-direction] (65 ms)
[passed] test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-connection description] (62 ms)
[passed] test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-existing group] (63 ms)
[passed] test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-unique|Duplicate] (65 ms)
[passed] test_diagram::test_diagram_inherits_evidence_and_new_types_are_reviewed (66 ms)
[passed] test_diagram::test_semantic_labels_require_linked_claim_and_interpretation_reviews (72 ms)
[passed] test_diagram::test_hypothesis_uses_dashed_edges_without_upgrading_certainty (66 ms)
[passed] test_diagram::test_node_fill_and_border_represent_independent_judgments[supported-#15803d] (72 ms)
[passed] test_diagram::test_node_fill_and_border_represent_independent_judgments[overstated-#c2410c] (68 ms)
[passed] test_diagram::test_node_fill_and_border_represent_independent_judgments[contradicted-#b91c1c] (66 ms)
[passed] test_diagram::test_node_fill_and_border_represent_independent_judgments[insufficient_evidence-#64748b] (67 ms)
[passed] test_diagram::test_labels_cannot_inject_mermaid_nodes_html_or_directives (66 ms)
[passed] test_diagram::test_invalid_diagram_is_omitted_without_losing_valid_report (67 ms)
[passed] test_diagram::test_nested_dependency_and_runtime_references_are_resolved (70 ms)
[passed] test_diagram::test_cli_prints_diagram_and_keeps_json_machine_readable (71 ms)
[passed] test_diagram::test_architect_retains_diagram_without_an_extra_model_call (112 ms)
[passed] test_diagram::test_main_investigation_has_no_diagram_contract_or_automatic_selection (111 ms)
[passed] test_diagram::test_changed_projection_is_not_exempt_from_semantic_scope_review (76 ms)
[passed] test_diagram::test_compact_composition_preserves_model_selection_and_native_output_limit (100 ms)
[passed] test_diagram::test_composition_failure_preserves_report_and_guarantees_fallback_views[direction] (100 ms)
[passed] test_diagram::test_composition_failure_preserves_report_and_guarantees_fallback_views[provider] (92 ms)
[passed] test_diagram::test_composition_external_cancellation_propagates (92 ms)
[passed] test_diagram::test_missing_views_are_corrected_once_by_model (99 ms)
[passed] test_diagram::test_fallback_adds_flow_only_for_explicit_supported_calls (67 ms)
[passed] test_diagram::test_empty_connection_report_has_explicit_dependency_and_flow_limits (68 ms)
[passed] test_diagram::test_pipeline_composes_original_and_revised_views_before_their_reviews (149 ms)
[passed] test_diagram::test_pipeline_selects_revised_diagram_with_matching_review_only (93 ms)
[passed] test_diagram::test_runner_checkpoints_before_503_and_resumes_without_investigation (439 ms)
[passed] test_diagram::test_runner_routes_configured_diagram_model_only_to_composition (210 ms)

#### tests/units/agent-server/architecture/test_project_architecture_definition.py

[passed] test_project_architecture_definition.TestInput::test_defaults_mirror_cli_investigation (3 ms)
[passed] test_project_architecture_definition.TestInput::test_invalid_input_is_422 (4 ms)
[passed] test_project_architecture_definition.TestRegistry::test_project_architecture_registered_with_three_stages (3 ms)
[passed] test_project_architecture_definition.TestRegistry::test_list_pipelines_sorted (4 ms)
[passed] test_project_architecture_definition.TestResolveModelSettings::test_explicit_config_passes_through (9 ms)
[passed] test_project_architecture_definition.TestResolveModelSettings::test_missing_name_is_422 (6 ms)
[passed] test_project_architecture_definition.TestResolveModelSettings::test_explicit_config_works_without_development_defaults (4 ms)
[passed] test_project_architecture_definition.TestResolveModelSettings::test_missing_development_defaults_still_reject_incomplete_config (4 ms)
[passed] test_project_architecture_definition.TestWorkspaceGuard::test_root_outside_workspace_is_422 (6 ms)
[passed] test_project_architecture_definition.TestBuildProjectAgents::test_builds_three_agents_over_real_snapshot (93 ms)
[passed] test_project_architecture_definition.TestBuildProjectAgents::test_closes_earlier_model_when_a_later_stage_fails (72 ms)
[failed] test_project_architecture_definition.TestHooksAdapter::test_tracks_rows_and_ignores_diagram_node (6 ms)
- error:     Failed and 'boom' in (('Error details withheld because their safety could not be verified.')))
[failed] test_project_architecture_definition.TestHooksAdapter::test_skipped_stage_closes_its_row_instead_of_hanging (5 ms)
- error: AssertionError: assert 'Skipped' in (('Error details withheld because their safety could not be verified.'))

#### tests/units/agent-server/architecture/test_relationship_coverage.py

[passed] test_relationship_coverage::test_one_supported_connection_does_not_cover_other_module_boundaries (66 ms)
[passed] test_relationship_coverage::test_explicit_unresolved_boundaries_close_as_uncertainty_without_invented_edges (66 ms)
[passed] test_relationship_coverage::test_supported_missing_edge_resolves_coverage_and_false_isolation_is_rejected (66 ms)
[passed] test_relationship_coverage::test_omitted_investigations_become_review_targets_and_cannot_be_approved (75 ms)
[passed] test_relationship_coverage::test_receipts_cannot_claim_uninspected_files (64 ms)
[passed] test_relationship_coverage::test_agent_forces_endpoint_recovery_and_then_resolves_connections (205 ms)
[passed] test_relationship_coverage::test_agent_cannot_close_by_repeating_unresolved_and_records_budget_stop (470 ms)
[passed] test_relationship_coverage::test_failed_endpoint_is_explained_without_repeating_unavailable_reads (200 ms)

#### tests/units/agent-server/configuration/test_agent_catalog.py

[passed] test_agent_catalog::test_missing_optional_development_agent_config_returns_no_defaults (4 ms)
[passed] test_agent_catalog::test_agent_source_tree_contains_only_quality_implementations (4 ms)
[passed] test_agent_catalog::test_catalog_covers_existing_configuration_and_real_hierarchy_without_changing_direct_execution (54 ms)
[passed] test_agent_catalog::test_backend_can_resolve_all_attribute_selections_into_valid_model_maps_and_callback_keys (36 ms)
[passed] test_agent_catalog::test_verification_suite_has_model_discovery_without_registering_generators (35 ms)
[passed] test_agent_catalog::test_quality_contexts_are_explicit_for_hierarchies_shared_reports_and_non_audit_workflows (69 ms)
[passed] test_agent_catalog::test_all_details_resolve_public_settings_and_contracts_without_credentials_or_internal_config (1146 ms)
[passed] test_agent_catalog::test_maintainability_output_defaults_are_published_without_developer_controls (524 ms)
[passed] test_agent_catalog::test_new_direct_registration_is_discovered_from_the_injected_registry (115 ms)

#### tests/units/agent-server/configuration/test_agent_execution_observer.py

[passed] test_agent_execution_observer::test_same_observer_captures_and_reports_without_duplicating_lifecycle (6 ms)
[passed] test_agent_execution_observer::test_disabled_observer_suppresses_inherited_capture_without_losing_parent (6 ms)
[passed] test_agent_execution_observer::test_legacy_paths_are_same_modules_not_duplicate_services (4 ms)

#### tests/units/agent-server/configuration/test_audit_configuration.py

[passed] test_audit_configuration::test_drawer_schema_and_validation_use_runtime_contracts[maintainability-call_limits] (51 ms)
[passed] test_audit_configuration::test_drawer_schema_and_validation_use_runtime_contracts[security-security_config] (31 ms)
[passed] test_audit_configuration::test_drawer_schema_and_validation_use_runtime_contracts[functional_adequacy-functional_config] (31 ms)
[passed] test_audit_configuration::test_category_settings_cannot_expose_another_category_or_credentials (18 ms)
[passed] test_audit_configuration::test_drawer_rejects_output_reservations_that_cannot_fit_provider_tpm[maintainability] (26 ms)
[passed] test_audit_configuration::test_drawer_rejects_output_reservations_that_cannot_fit_provider_tpm[security] (23 ms)
[passed] test_audit_configuration::test_drawer_rejects_output_reservations_that_cannot_fit_provider_tpm[functional_adequacy] (24 ms)

#### tests/units/agent-server/configuration/test_chat_model.py

[passed] test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[gemini-google_genai-None] (4 ms)
[passed] test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[google-google_genai-None] (4 ms)
[passed] test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[openrouter-openai-https://openrouter.ai/api/v1] (5 ms)
[passed] test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[groq-openai-https://api.groq.com/openai/v1] (6 ms)
[passed] test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[openai-openai-None] (4 ms)
[passed] test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[anthropic-anthropic-None] (4 ms)
[passed] test_chat_model::test_native_client_cleanup_deduplicates_aliases (6 ms)
[passed] test_chat_model::test_native_limits_use_real_provider_fields_without_call_time_max_tokens[gemini-gemini-2.5-flash-max_output_tokens] (102 ms)
[passed] test_chat_model::test_native_limits_use_real_provider_fields_without_call_time_max_tokens[openai-gpt-4o-mini-max_tokens] (142 ms)

#### tests/units/agent-server/configuration/test_cli.py

[passed] test_cli::test_dev_limits_reload_to_source_and_configuration (4 ms)
[passed] test_cli::test_dev_settings_do_not_require_llm_api_key (4 ms)
[passed] test_cli::test_dev_runs_with_real_settings_without_a_model_key (4 ms)

#### tests/units/agent-server/configuration/test_functional_audit_configuration.py

[passed] test_functional_audit_configuration::test_functional_controls_derive_constraints_and_preserve_partial_quotas (9 ms)
[passed] test_functional_audit_configuration::test_functional_configuration_endpoint_validates_transversal_controls (30 ms)
[passed] test_functional_audit_configuration::test_transversal_configuration_reaches_model_gateway_and_attribute_deadline (89 ms)
[failed] test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[calls-4] (7 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[failed] test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[context-0] (6 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[failed] test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[local_tokens-0] (7 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[failed] test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[shared_tokens-0] (6 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[failed] test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[unlimited_tokens-1] (5 ms)
- error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden
[passed] test_functional_audit_configuration::test_explicit_functional_deadline_stops_both_modes_without_changing_their_selection[requirements0] (277 ms)
[passed] test_functional_audit_configuration::test_explicit_functional_deadline_stops_both_modes_without_changing_their_selection[requirements1] (273 ms)
[passed] test_functional_audit_configuration::test_provider_timeout_and_retry_overrides_bound_actual_attempts[timeout-1-1] (149 ms)
[passed] test_functional_audit_configuration::test_provider_timeout_and_retry_overrides_bound_actual_attempts[transient-0-1] (99 ms)
[passed] test_functional_audit_configuration::test_provider_timeout_and_retry_overrides_bound_actual_attempts[transient-1-2] (140 ms)
[passed] test_functional_audit_configuration::test_null_functional_patch_preserves_transport_timeout_and_exploratory_mode (95 ms)

#### tests/units/agent-server/configuration/test_global_provider_quotas.py

[passed] test_global_provider_quotas::test_concurrent_groups_and_another_process_share_one_rpm_window (589 ms)
[passed] test_global_provider_quotas::test_aggregate_tpm_settlement_expiry_and_old_receipts (40 ms)
[passed] test_global_provider_quotas::test_same_model_uses_strictest_active_policy_and_other_models_are_independent (24 ms)
[passed] test_global_provider_quotas::test_waiting_global_call_is_cancellable_without_a_request_reservation (19 ms)
[passed] test_global_provider_quotas::test_native_groups_direct_generation_and_probes_share_admission (56 ms)
[passed] test_global_provider_quotas::test_access_probe_waits_for_the_same_global_window_before_contacting_provider (1104 ms)
[passed] test_global_provider_quotas::test_failed_and_cancelled_submitted_attempts_keep_global_reservations (23 ms)

#### tests/units/agent-server/configuration/test_groq_model.py

[passed] test_groq_model::test_groq_client_settings_and_async_generation (15 ms)
[passed] test_groq_model::test_switch_to_groq_requires_explicit_model (4 ms)
[passed] test_groq_model::test_request_overrides_reach_groq_client (7 ms)
[passed] test_groq_model::test_yaml_groq_defaults_and_server_key (8 ms)
[passed] test_groq_model::test_unknown_provider_still_rejected (4 ms)

#### tests/units/agent-server/configuration/test_model_access.py

[passed] test_model_access::test_access_probe_uses_explicit_model_and_key_and_sanitizes_failures (19 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[400-422-rejected the verification request] (15 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[401-403-rejected the credential] (13 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[403-403-rejected the credential] (13 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[404-404-Model not found] (13 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[429-429-rate limit or quota] (13 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[500-503-temporarily unavailable] (15 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[503-503-temporarily unavailable] (14 ms)
[passed] test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[504-504-timed out] (15 ms)
[passed] test_model_access::test_access_probe_classifies_sdk_and_deadline_timeouts[error0] (14 ms)
[passed] test_model_access::test_access_probe_classifies_sdk_and_deadline_timeouts[error1] (14 ms)
[passed] test_model_access::test_openai_and_openrouter_use_their_own_endpoints (4 ms)
[passed] test_model_access::test_google_applies_generation_parameters (21 ms)
[passed] test_model_access::test_anthropic_applies_saved_model_and_credentials (4 ms)
[passed] test_model_access::test_backend_overrides_are_used_in_agent_construction (7 ms)

#### tests/units/agent-server/configuration/test_node_verification.py

[passed] test_node_verification::test_detect_languages_and_fences (5 ms)
[passed] test_node_verification::test_writer_confines_node_tests (5 ms)
[passed] test_node_verification::test_install_uses_lock_ignore_scripts_and_clean_env (8 ms)
[passed] test_node_verification::test_node_runner_pass_red_import_and_mixed_failures (551 ms)
[passed] test_node_verification::test_portable_node_execution_does_not_install_into_checkout (182 ms)
[passed] test_node_verification::test_plan_has_target_source_even_if_layout_truncated (29 ms)

#### tests/units/agent-server/configuration/test_process.py

[passed] test_process::test_unsupported_subprocess_transport_runs_without_blocking_loop (277 ms)
[passed] test_process::test_cancel_during_fallback_spawn_reaps_owned_process (82 ms)

#### tests/units/agent-server/configuration/test_token_budget_policy.py

[passed] test_token_budget_policy::test_disabled_switch_keeps_usage_and_estimates_across_scopes (4 ms)
[passed] test_token_budget_policy::test_one_switch_controls_calls_tokens_context_and_dispatch[False] (4 ms)
[passed] test_token_budget_policy::test_one_switch_controls_calls_tokens_context_and_dispatch[True] (4 ms)
[passed] test_token_budget_policy::test_active_wall_and_outer_timeouts_follow_global_switch[False] (35 ms)
[passed] test_token_budget_policy::test_active_wall_and_outer_timeouts_follow_global_switch[True] (6 ms)
[passed] test_token_budget_policy::test_disabled_deadline_still_propagates_explicit_cancellation (6 ms)
[passed] test_token_budget_policy::test_global_default_is_finite_and_switch_is_strict (8 ms)
[passed] test_token_budget_policy::test_per_agent_overrides_are_not_supported (5 ms)
[passed] test_token_budget_policy::test_repository_read_caps_follow_switch_without_disabling_access_policy[False] (197 ms)
[passed] test_token_budget_policy::test_repository_read_caps_follow_switch_without_disabling_access_policy[True] (186 ms)
[passed] test_token_budget_policy::test_runner_cannot_override_global_switch (5 ms)
[passed] test_token_budget_policy::test_disabled_budgets_do_not_disable_provider_quotas_or_pacing (19 ms)

#### tests/units/agent-server/configuration/test_usage_callbacks.py

[passed] test_usage_callbacks::test_callback_client_sends_cumulative_camel_case_usage (7 ms)
[passed] test_usage_callbacks::test_single_agent_reports_live_usage_and_final_counts[False] (5 ms)
[passed] test_usage_callbacks::test_single_agent_reports_live_usage_and_final_counts[True] (6 ms)
[passed] test_usage_callbacks::test_failed_direct_result_reports_incident_without_changing_delivery_semantics (6 ms)
[passed] test_usage_callbacks::test_direct_execution_closes_the_model_client_after_completion (5 ms)
[passed] test_usage_callbacks::test_missing_usage_is_estimated_and_callback_failure_does_not_fail_generation (6 ms)
[passed] test_usage_callbacks::test_gateway_usage_is_attributed_per_stage_including_architecture_revisions (7 ms)
[passed] test_usage_callbacks::test_retry_usage_keeps_unknown_attempts_separate_from_reported_counts (6 ms)
[passed] test_usage_callbacks::test_real_project_pipeline_reports_each_stage_and_closes_validation_last (396 ms)

#### tests/units/agent-server/configuration/test_workspace_root.py

[passed] test_workspace_root::test_default_is_the_repo_workspace (6 ms)
[passed] test_workspace_root::test_env_override_relocates_the_root (6 ms)
[passed] test_workspace_root::test_blank_override_keeps_the_default (7 ms)
[passed] test_workspace_root::test_find_repo_root_by_marker (6 ms)

#### tests/units/agent-server/http/test_app_lifespan.py

[passed] test_app_lifespan::test_blackboard_is_shared_during_lifespan_and_recreated_on_restart (22 ms)

#### tests/units/agent-server/http/test_audit_artifacts_http.py

[passed] test_audit_artifacts_http::test_published_artifacts_roundtrip_over_http_and_enforce_integrity (331 ms)

#### tests/units/agent-server/http/test_http_trace_middleware.py

[passed] test_http_trace_middleware::test_middleware_traces_a_successful_request (21 ms)
[passed] test_http_trace_middleware::test_middleware_marks_4xx_as_error_with_status_code (18 ms)
[passed] test_http_trace_middleware::test_requests_without_trace_headers_leave_no_trace_files (15 ms)

#### tests/units/agent-server/http/test_openapi_contracts.py

[failed] test_openapi_contracts::test_portal_and_exact_operation_coverage (1518 ms)
- error:   ...Full output truncated (9 lines hidden), use '-vv' to show
[passed] test_openapi_contracts::test_run_examples_match_registered_agent_inputs (16 ms)
[passed] test_openapi_contracts::test_pipeline_contract_preserves_stage_configuration_and_nested_results (23 ms)
[failed] test_openapi_contracts::test_status_and_list_responses (23 ms)
- error:   Use -v to get more diff
[passed] test_openapi_contracts::test_agent_schema_response_matches_pydantic_models[dummy] (25 ms)
[passed] test_openapi_contracts::test_execution_serialization_preserves_output[dummy-result0] (21 ms)
[passed] test_openapi_contracts::test_execution_serialization_preserves_output[dummy-result1] (21 ms)
[passed] test_openapi_contracts::test_request_validation_422[body0] (22 ms)
[passed] test_openapi_contracts::test_request_validation_422[body1] (20 ms)
[passed] test_openapi_contracts::test_request_validation_422[body2] (21 ms)
[passed] test_openapi_contracts::test_request_validation_422[body3] (19 ms)
[passed] test_openapi_contracts::test_request_validation_422[body4] (21 ms)
[failed] test_openapi_contracts::test_domain_errors_match_documented_responses[error0-404] (18 ms)
- error:   Use -v to get more diff
[failed] test_openapi_contracts::test_domain_errors_match_documented_responses[error1-422] (16 ms)
- error:   Use -v to get more diff
[failed] test_openapi_contracts::test_domain_errors_match_documented_responses[error2-422] (15 ms)
- error:   Use -v to get more diff
[failed] test_openapi_contracts::test_domain_errors_match_documented_responses[error3-422] (16 ms)
- error:   Use -v to get more diff
[passed] test_openapi_contracts::test_domain_errors_match_documented_responses[error4-504] (22 ms)
[failed] test_openapi_contracts::test_unknown_agent_schema (16 ms)
- error:   Use -v to get more diff
[passed] test_openapi_contracts::test_defaults_and_nullable_overrides (17 ms)
[passed] test_openapi_contracts::test_documented_response_examples_validate (18 ms)
[passed] test_openapi_contracts::test_service_resolves_defaults_and_zero_overrides (11 ms)
[passed] test_openapi_contracts::test_service_rejects_invalid_agent_input_before_execution (13 ms)

#### tests/units/agent-server/http/test_web.py

[passed] test_web::test_blackboard_page_and_stylesheet (28 ms)
[passed] test_web::test_run_id_is_preserved_and_escaped_in_the_lookup_form (14 ms)

#### tests/units/agent-server/pipeline/test_abstraction_candidate_repair.py

[passed] test_abstraction_candidate_repair::test_close_with_log_failures_is_repaired_not_rejected (102 ms)

#### tests/units/agent-server/pipeline/test_abstraction_doc_driven_investigation.py

[passed] test_abstraction_doc_driven_investigation::test_unexamined_references_are_dropped_with_limitations (87 ms)
[passed] test_abstraction_doc_driven_investigation::test_delivered_ranges_are_reported_and_continuation_possible (98 ms)
[passed] test_abstraction_doc_driven_investigation::test_coverage_gap_is_scoped_to_the_question (83 ms)
[passed] test_abstraction_doc_driven_investigation::test_uninspected_components_fail_validation_and_are_retried (90 ms)
[passed] test_abstraction_doc_driven_investigation::test_claim_assessment_evidence_is_unioned_with_the_conclusion (83 ms)
[passed] test_abstraction_doc_driven_investigation::test_identical_tool_requests_are_reused_without_reexecuting (95 ms)
[passed] test_abstraction_doc_driven_investigation::test_notification_evidence_kinds_remain_distinct (83 ms)

#### tests/units/agent-server/pipeline/test_abstraction_doc_driven_investigation_multifindings.py

[passed] test_abstraction_doc_driven_investigation_multifindings::test_finding_candidate_allows_multiple_findings_per_investigation (83 ms)
[passed] test_abstraction_doc_driven_investigation_multifindings::test_synthesis_finalize_produces_provisional_findings (84 ms)

#### tests/units/agent-server/pipeline/test_abstraction_doc_driven_planning.py

[passed] test_abstraction_doc_driven_planning::test_normalize_knowledge_assigns_positional_ids_and_preserves_documentary_fields (4 ms)
[passed] test_abstraction_doc_driven_planning::test_normalize_knowledge_accepts_the_typed_architecture_context (4 ms)
[passed] test_abstraction_doc_driven_planning::test_normalize_knowledge_returns_empty_for_missing_or_empty_documented_context (4 ms)
[passed] test_abstraction_doc_driven_planning::test_normalize_knowledge_degrades_without_a_documentary_index_id (4 ms)
[passed] test_abstraction_doc_driven_planning::test_normalize_knowledge_validates_claims_before_assigning_ids (4 ms)
[passed] test_abstraction_doc_driven_planning::test_interfaces_and_protocols_are_discovered (4 ms)
[passed] test_abstraction_doc_driven_planning::test_documented_helper_create_api_handler_is_discovered (4 ms)
[passed] test_abstraction_doc_driven_planning::test_subject_matching_normalizes_case_spacing_and_punctuation (5 ms)
[passed] test_abstraction_doc_driven_planning::test_subject_matching_accepts_exact_qualified_name_reference (4 ms)
[passed] test_abstraction_doc_driven_planning::test_data_contract_retrocompatibility_is_preserved_not_turned_into_interchangeability (4 ms)
[passed] test_abstraction_doc_driven_planning::test_llm_provider_is_documented_with_decisions_and_contracts (5 ms)
[passed] test_abstraction_doc_driven_planning::test_irrelevant_claims_are_excluded_from_candidate_selection (4 ms)
[passed] test_abstraction_doc_driven_planning::test_component_claim_does_not_misattribute_responsibilities_to_abstractions (5 ms)
[passed] test_abstraction_doc_driven_planning::test_related_references_without_a_single_owner_are_ambiguous (5 ms)
[passed] test_abstraction_doc_driven_planning::test_ambiguous_correspondence_does_not_invent_a_component (4 ms)
[passed] test_abstraction_doc_driven_planning::test_structural_candidate_without_documentation_gets_no_invented_purpose (4 ms)
[passed] test_abstraction_doc_driven_planning::test_max_investigations_is_respected (15 ms)
[passed] test_abstraction_doc_driven_planning::test_plan_contains_documentary_traceability_for_selected_candidates (5 ms)
[passed] test_abstraction_doc_driven_planning::test_empty_plan_is_valid (4 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_rejects_unknown_or_duplicate_candidate_ids (4 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_rejects_questions_without_primary_component (4 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_rejects_too_many_candidates (6 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_accepts_obligation_requirements (4 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_rejects_obligation_requirements_for_unknown_candidates (4 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_rejects_malformed_obligation_requirements (5 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_deduplicates_obligation_requirements (5 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_requires_obligations_for_every_selected_candidate (4 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_bounds_obligation_requirement_length (5 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_rejects_bundled_claims_or_components (6 ms)
[passed] test_abstraction_doc_driven_planning::test_selection_validation_requires_an_obligation_anchor (4 ms)

#### tests/units/agent-server/pipeline/test_abstraction_doc_driven_retry.py

[passed] test_abstraction_doc_driven_retry::test_transient_503_is_not_ignored_and_attempt_budget_is_respected (79 ms)

#### tests/units/agent-server/pipeline/test_abstraction_doc_driven_shell.py

[passed] test_abstraction_doc_driven_shell::test_abstraction_shell_is_registered_with_reusability_and_uses_32k_output (13 ms)
[passed] test_abstraction_doc_driven_shell::test_execution_shell_compiles_expected_graph_and_initializes_snapshot (69 ms)
[passed] test_abstraction_doc_driven_shell::test_plan_investigation_selects_and_traces_candidates_without_findings (78 ms)
[passed] test_abstraction_doc_driven_shell::test_plan_investigation_empty_menu_never_calls_the_model (68 ms)
[passed] test_abstraction_doc_driven_shell::test_agent_run_stops_honestly_without_model_calls (72 ms)
[passed] test_abstraction_doc_driven_shell::test_plan_investigation_records_missing_documented_architecture_honestly (69 ms)
[passed] test_abstraction_doc_driven_shell::test_shell_selection_may_abstain_from_weak_candidates (82 ms)
[passed] test_abstraction_doc_driven_shell::test_plan_investigation_traces_menu_and_selection_to_stderr (79 ms)
[passed] test_abstraction_doc_driven_shell::test_plan_investigation_prompt_requires_guarantees_and_rejects_functional_questions (4 ms)
[passed] test_abstraction_doc_driven_shell::test_agent_run_drives_investigation_loop_with_tools (87 ms)

#### tests/units/agent-server/pipeline/test_abstraction_documentary.py

[passed] test_abstraction_documentary::test_matching_canonical_context_delivers_claims (5 ms)
[passed] test_abstraction_documentary::test_divergent_canonical_context_marks_claim_unavailable (5 ms)
[passed] test_abstraction_documentary::test_missing_consulted_document_marks_claim_unavailable (4 ms)
[passed] test_abstraction_documentary::test_unavailable_claim_flows_to_host_pending_and_visible_coverage (5 ms)
[passed] test_abstraction_documentary::test_supported_claim_is_evaluated_with_source_and_scope (5 ms)
[passed] test_abstraction_documentary::test_result_rejects_consolidated_claim_absent_from_plan_catalog (4 ms)
[passed] test_abstraction_documentary::test_finding_candidate_requires_contradicted_claim_linked_to_candidate (4 ms)
[passed] test_abstraction_documentary::test_consolidated_origins_keep_documentary_references (5 ms)
[passed] test_abstraction_documentary::test_consolidated_candidates_do_not_merge_colliding_ids_with_different_content (5 ms)
[passed] test_abstraction_documentary::test_consolidated_candidates_merge_equivalent_content_with_disjoint_evidence (4 ms)
[passed] test_abstraction_documentary::test_close_records_delivery_and_host_pending_assessment (4 ms)

#### tests/units/agent-server/pipeline/test_abstraction_evidence_sufficiency.py

[passed] test_abstraction_evidence_sufficiency::test_reads_without_requirement_resolution_cannot_close (82 ms)
[passed] test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[missing] (83 ms)
[passed] test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[duplicate] (82 ms)
[passed] test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[pending] (84 ms)
[passed] test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[metadata] (86 ms)
[passed] test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[fabricated] (277 ms)
[passed] test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[wrong_scope] (86 ms)
[passed] test_abstraction_evidence_sufficiency::test_inconclusive_retains_partial_requirement_assessment (87 ms)
[passed] test_abstraction_evidence_sufficiency::test_unresolved_documentary_claim_blocks_no_finding (87 ms)
[passed] test_abstraction_evidence_sufficiency::test_documentary_exclusion_does_not_require_code_or_resolve_requirements (86 ms)
[passed] test_abstraction_evidence_sufficiency::test_substitution_requirement_citing_only_primary_is_rejected (87 ms)
[passed] test_abstraction_evidence_sufficiency::test_substitution_requirement_citing_related_component_is_accepted (86 ms)
[passed] test_abstraction_evidence_sufficiency::test_no_finding_with_guarantee_question_citing_only_primary_is_rejected (87 ms)
[passed] test_abstraction_evidence_sufficiency::test_no_finding_with_guarantee_question_citing_related_component_is_accepted (87 ms)
[passed] test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[fabricated] (89 ms)
[passed] test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[metadata] (86 ms)
[passed] test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[wrong_scope] (84 ms)
[passed] test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[blank_rationale] (82 ms)
[passed] test_abstraction_evidence_sufficiency::test_rejected_premature_closure_can_retrieve_and_resolve_without_reset (103 ms)

#### tests/units/agent-server/pipeline/test_abstraction_plan_salvage.py

[passed] test_abstraction_plan_salvage::test_salvage_keeps_conforming_candidates_after_retries (79 ms)
[passed] test_abstraction_plan_salvage::test_last_attempt_obligation_failure_is_salvaged (79 ms)

#### tests/units/agent-server/pipeline/test_abstraction_planning_affinity.py

[passed] test_abstraction_planning_affinity::test_affinity_anchors_capability_claim_to_selected_component (5 ms)
[passed] test_abstraction_planning_affinity::test_affinity_anchors_strong_module_match (5 ms)
[passed] test_abstraction_planning_affinity::test_affinity_anchors_directory_segment_only_match (4 ms)
[passed] test_abstraction_planning_affinity::test_capability_affinity_respects_per_candidate_cap (5 ms)
[passed] test_abstraction_planning_affinity::test_affinity_does_not_invent_an_owner_for_unrelated_words (4 ms)
[passed] test_abstraction_planning_affinity::test_unanchored_explicit_claim_is_visible_in_limitations (4 ms)

#### tests/units/agent-server/pipeline/test_execution_error_details.py

[passed] test_execution_error_details::test_nested_exception_keeps_original_child_identity_time_and_safe_message[failure0] (6 ms)
[passed] test_execution_error_details::test_nested_exception_keeps_original_child_identity_time_and_safe_message[failure1] (5 ms)
[passed] test_execution_error_details::test_handled_child_failure_propagates_without_relabelling_the_parent (5 ms)
[passed] test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[failed] (6 ms)
[passed] test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[timeout] (6 ms)
[passed] test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[partial] (5 ms)
[passed] test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[cancelled] (6 ms)
[passed] test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[completed] (5 ms)
[passed] test_execution_error_details::test_cancellation_exception_never_creates_an_incident (5 ms)
[passed] test_execution_error_details::test_callback_serialization_and_legacy_contracts (7 ms)
[passed] test_execution_error_details::test_concurrent_audits_capture_handled_exceptions_without_a_callback_sink (5 ms)

#### tests/units/agent-server/pipeline/test_execution_events.py

[passed] test_execution_events::test_graph_nodes_native_model_tools_and_repeated_phases_have_correlated_events (23 ms)
[passed] test_execution_events::test_nested_invocations_and_concurrent_audits_do_not_mix_identities (8 ms)
[passed] test_execution_events::test_cancelled_and_failed_actions_close_without_exception_text (6 ms)
[passed] test_execution_events::test_ambiguous_delivery_retries_identical_events_only_during_process_lifetime (6 ms)
[passed] test_execution_events::test_gateway_records_each_provider_attempt_and_retry_without_payloads (6 ms)
[passed] test_execution_events::test_buffer_sequences_are_atomic_across_threads (9 ms)
[passed] test_execution_events::test_repeated_identical_phase_entries_are_not_lost (5 ms)
[passed] test_execution_events::test_legacy_components_and_external_lifecycle_callbacks_keep_audit_correlation (7 ms)
[passed] test_execution_events::test_synchronous_work_cannot_turn_an_expired_deadline_into_success (6 ms)
[passed] test_execution_events::test_direct_blackboard_publications_are_recorded_once_without_record_content (5 ms)
[passed] test_execution_events::test_delivery_buffer_is_bounded_and_never_writes_files (5 ms)
[passed] test_execution_events::test_unassociated_runs_are_not_retained (4 ms)

#### tests/units/agent-server/pipeline/test_execution_failures.py

[failed] test_execution_failures::test_hierarchy_call_envelopes_reserve_full_initial_wave (20 ms)
- error: AttributeError: 'types.SimpleNamespace' object has no attribute 'investigator_selection'
[passed] test_execution_failures::test_child_reservation_failure_explains_available_and_required (4 ms)
[passed] test_execution_failures::test_validation_failures_publish_host_cause_without_arbitrary_exception_values (5 ms)

#### tests/units/agent-server/pipeline/test_functional_adequacy.py

[passed] test_functional_adequacy::test_exploration_never_loads_semantic_retrieval_or_calls_a_model (19 ms)
[passed] test_functional_adequacy::test_missing_semantic_retrieval_returns_the_branch_controlled_result (20 ms)
[passed] test_functional_adequacy::test_rejects_duplicate_requirement_ids (4 ms)
[passed] test_functional_adequacy::test_sbert_retrieves_expected_fragments (10439 ms)
[passed] test_functional_adequacy::test_full_execution_and_coverage (77 ms)
[passed] test_functional_adequacy::test_invalid_llm_response (72 ms)
[passed] test_functional_adequacy::test_no_code_skips_sbert_and_llm (29 ms)
[passed] test_functional_adequacy::test_llm_provider_failure (58 ms)
[passed] test_functional_adequacy::test_explicit_route_symbol_is_retrieved (25 ms)

#### tests/units/agent-server/pipeline/test_functional_adequacy_characterization.py

[passed] test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[exploratory] (29 ms)
[passed] test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[empty] (30 ms)
[passed] test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[requirements] (27 ms)
[passed] test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[missing_dependency] (23 ms)
[passed] test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[invalid_llm] (26 ms)

#### tests/units/agent-server/pipeline/test_functional_adequacy_document_references.py

[passed] test_functional_adequacy_document_references::test_document_reference_found_in_markdown_heading (6 ms)
[passed] test_functional_adequacy_document_references::test_missing_requirement_identifier_leaves_references_empty (6 ms)
[passed] test_functional_adequacy_document_references::test_repository_without_documents_leaves_references_empty (5 ms)
[passed] test_functional_adequacy_document_references::test_duplicated_identifier_across_documents_keeps_all_references (5 ms)
[passed] test_functional_adequacy_document_references::test_document_reference_lines_match_document_content (5 ms)
[passed] test_functional_adequacy_document_references::test_finding_without_requirement_identifiers_has_no_references (5 ms)
[passed] test_functional_adequacy_document_references::test_exploratory_findings_carry_document_references_and_keep_evidence (77 ms)
[passed] test_functional_adequacy_document_references::test_endpoint_inherits_document_references_through_implemented_calls (5 ms)
[passed] test_functional_adequacy_document_references::test_document_reference_kinds_are_classified (5 ms)
[passed] test_functional_adequacy_document_references::test_findings_are_sorted_definition_first (5 ms)

#### tests/units/agent-server/pipeline/test_functional_adequacy_exploratory.py

[passed] test_functional_adequacy_exploratory::test_repository_without_requirements_runs_exploratory_mode (87 ms)
[passed] test_functional_adequacy_exploratory::test_exploratory_result_contains_no_recommendations (86 ms)
[passed] test_functional_adequacy_exploratory::test_repository_with_requirements_keeps_requirements_mode (123 ms)
[passed] test_functional_adequacy_exploratory::test_repository_without_compatible_source_produces_structured_result (86 ms)
[passed] test_functional_adequacy_exploratory::test_repository_without_detectable_entrypoints_uses_symbols (89 ms)
[passed] test_functional_adequacy_exploratory::test_exploratory_evidence_has_valid_paths_and_lines (69 ms)
[passed] test_functional_adequacy_exploratory::test_repository_analysis_failure_is_reported_in_result (22 ms)
[passed] test_functional_adequacy_exploratory::test_analysis_failure_is_reported_in_requirements_mode (23 ms)
[passed] test_functional_adequacy_exploratory::test_model_failure_in_requirements_mode_keeps_structured_result (124 ms)
[passed] test_functional_adequacy_exploratory::test_exploratory_result_is_reproducible (165 ms)
[passed] test_functional_adequacy_exploratory::test_cli_accepts_repository_without_input_json (70 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[pass] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[pass  # TODO] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[...] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[raise NotImplementedError] (4 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[raise NotImplementedError("pending")] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[throw new Error("not implemented")] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[def pending():\n    pass] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[def documented():\n    """Pendiente de implementar."""] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[def commented():\n    # TODO implementar\n    # FIXME pendiente] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return check_password(username, password)] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return bypass_checks(user)] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return passphrase] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return score >= 60] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return compass.bearing()] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return "please pass"] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return sum(...values)] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return a + b  # TODO tune] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return data.get("password")] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[todo_list.append(1)] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[TODO_LIST = []] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[throw new Error("Invalid input")] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[def calculate(): return 10] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[async def fetch_data(): return await get_data()] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[function calculate() { return 10; }] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[async function fetch_data() { return await getData(); }] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[export function calculate() { return 10; }] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[def pending(): pass] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[def pending(): ...] (5 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[def pending(): raise NotImplementedError] (4 ms)
[passed] test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[function pending() { throw new Error("not implemented"); }] (5 ms)
[passed] test_functional_adequacy_exploratory::test_real_password_implementation_is_not_stub_and_is_confirmed (5 ms)
[passed] test_functional_adequacy_exploratory::test_endpoint_delegating_to_incomplete_method_is_not_confirmed[raise NotImplementedError("pendiente")] (78 ms)
[passed] test_functional_adequacy_exploratory::test_endpoint_delegating_to_incomplete_method_is_not_confirmed[pass] (84 ms)
[passed] test_functional_adequacy_exploratory::test_endpoint_delegating_to_incomplete_method_is_not_confirmed[...] (83 ms)
[passed] test_functional_adequacy_exploratory::test_endpoint_propagates_to_private_incomplete_method (83 ms)
[passed] test_functional_adequacy_exploratory::test_missing_method_does_not_resolve_to_unrelated_skeleton (83 ms)
[passed] test_functional_adequacy_exploratory::test_import_without_real_call_does_not_confirm_or_propagate (86 ms)
[passed] test_functional_adequacy_exploratory::test_imported_function_call_resolves_to_source_module (87 ms)
[passed] test_functional_adequacy_exploratory::test_import_alias_resolves_to_original_imported_name (83 ms)
[passed] test_functional_adequacy_exploratory::test_local_function_shadows_imported_function (82 ms)
[passed] test_functional_adequacy_exploratory::test_parameter_shadows_imported_function (85 ms)
[passed] test_functional_adequacy_exploratory::test_local_variable_shadows_imported_function (84 ms)
[passed] test_functional_adequacy_exploratory::test_local_import_does_not_leak_to_other_functions (86 ms)
[passed] test_functional_adequacy_exploratory::test_homonymous_functions_resolve_by_imported_module (85 ms)
[passed] test_functional_adequacy_exploratory::test_module_level_function_shadows_imported_function (87 ms)
[passed] test_functional_adequacy_exploratory::test_endpoint_delegating_to_implemented_method_remains_confirmed (83 ms)
[passed] test_functional_adequacy_exploratory::test_ambiguous_call_is_not_propagated (84 ms)
[passed] test_functional_adequacy_exploratory::test_endpoint_propagates_through_implemented_intermediate_method (85 ms)
[passed] test_functional_adequacy_exploratory::test_endpoint_propagates_through_multiple_levels_with_full_evidence (85 ms)
[passed] test_functional_adequacy_exploratory::test_cycle_in_resolved_calls_does_not_block_propagation (85 ms)
[passed] test_functional_adequacy_exploratory::test_call_uses_type_before_later_reassignment (85 ms)
[passed] test_functional_adequacy_exploratory::test_call_uses_other_type_before_later_reassignment (87 ms)
[passed] test_functional_adequacy_exploratory::test_conditional_types_leave_call_unresolved (84 ms)
[passed] test_functional_adequacy_exploratory::test_conditional_branches_with_same_type_keep_resolution (86 ms)
[passed] test_functional_adequacy_exploratory::test_unrelated_incomplete_method_does_not_propagate (85 ms)

#### tests/units/agent-server/pipeline/test_functional_adequacy_integration.py

[passed] test_functional_adequacy_integration::test_functional_adequacy_runs_through_execution_service (65 ms)
[passed] test_functional_adequacy_integration::test_functional_adequacy_accepts_missing_requirements (53 ms)

#### tests/units/agent-server/pipeline/test_functional_adequacy_pipeline.py

[passed] test_functional_adequacy_pipeline::test_pipeline_runs_exploratory_without_building_a_model (21 ms)
[passed] test_functional_adequacy_pipeline::test_pipeline_requirements_mode_uses_main_executor_contract_and_blackboard (6 ms)

#### tests/units/agent-server/pipeline/test_functional_adequacy_repository_adapter.py

[passed] test_functional_adequacy_repository_adapter::test_builds_traceable_fragments (5 ms)
[passed] test_functional_adequacy_repository_adapter::test_excludes_unsupported_and_unprocessed_files (16 ms)
[passed] test_functional_adequacy_repository_adapter::test_splits_fragments_into_line_ranges (5 ms)
[passed] test_functional_adequacy_repository_adapter::test_respects_fragment_limit (13 ms)
[passed] test_functional_adequacy_repository_adapter::test_prepare_repository_input_preserves_requirements (6 ms)

#### tests/units/agent-server/pipeline/test_functional_quality_audit.py

[passed] test_functional_quality_audit::test_impossible_output_is_rejected_before_accepting_an_audit[category] (8 ms)
[passed] test_functional_quality_audit::test_impossible_output_is_rejected_before_accepting_an_audit[individual] (7 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes0] (802 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes1] (882 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes2] (916 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes3] (971 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes0] (885 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes1] (886 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes2] (918 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes3] (975 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes0] (816 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes1] (879 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes2] (983 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes3] (1052 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes0] (827 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes1] (882 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes2] (915 ms)
[passed] test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes3] (978 ms)
[passed] test_functional_quality_audit::test_functional_requirements_are_validated_before_audit_execution[requirements0] (5 ms)
[passed] test_functional_quality_audit::test_functional_requirements_are_validated_before_audit_execution[requirements1] (5 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[False-None] (1291 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[False-requirements1] (1370 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[True-None] (1449 ms)
[passed] test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[True-requirements1] (1346 ms)
[passed] test_functional_quality_audit::test_exploration_with_unverified_classifications_does_not_degrade_status (1304 ms)
[passed] test_functional_quality_audit::test_exploration_without_source_retains_uncertainty_in_audit_status (712 ms)

#### tests/units/agent-server/pipeline/test_generic_pipeline_service.py

[passed] test_generic_pipeline_service::test_pipeline_injects_one_blackboard_into_all_stage_agents (6 ms)
[passed] test_generic_pipeline_service.TestRegistry::test_lists_registered_pipelines (6 ms)
[passed] test_generic_pipeline_service.TestRegistry::test_unknown_pipeline_raises (6 ms)
[passed] test_generic_pipeline_service.TestGenericHappyPath::test_reports_both_rows_in_order (7 ms)
[passed] test_generic_pipeline_service.TestGenericHappyPath::test_without_execution_ids_nothing_is_reported (7 ms)
[passed] test_generic_pipeline_service.TestGenericHappyPath::test_missing_stage_ids_is_422 (6 ms)
[passed] test_generic_pipeline_service.TestGenericHappyPath::test_bad_input_is_422 (7 ms)
[passed] test_generic_pipeline_service.TestGenericFailure::test_second_stage_is_skipped (6 ms)
[passed] test_generic_pipeline_service.TestGenericFailure::test_timeout_fails_open_rows (1022 ms)
[passed] test_generic_pipeline_service.TestGenericRoute::test_lists_pipelines (22 ms)
[passed] test_generic_pipeline_service.TestGenericRoute::test_runs_by_name (17 ms)
[passed] test_generic_pipeline_service.TestGenericRoute::test_unknown_name_is_404 (18 ms)

#### tests/units/agent-server/pipeline/test_investigation_tracing.py

[passed] test_investigation_tracing::test_provider_503_emits_node_and_provider_traces (254 ms)
[passed] test_investigation_tracing::test_phase_node_emits_started_and_finished (9 ms)

#### tests/units/agent-server/pipeline/test_maintainability_context_input.py

[failed] test_maintainability_context_input::test_saved_partial_context_is_forwarded_without_promoting_coverage (6 ms)
- error:   Use -v to get more diff
[passed] test_maintainability_context_input::test_mismatched_or_failed_context_is_rejected_before_execution[source0] (5 ms)
[passed] test_maintainability_context_input::test_mismatched_or_failed_context_is_rejected_before_execution[source1] (6 ms)
[passed] test_maintainability_context_input::test_mismatched_or_failed_context_is_rejected_before_execution[source2] (5 ms)
[passed] test_maintainability_context_input::test_security_does_not_require_maintainability_context (5 ms)

#### tests/units/agent-server/pipeline/test_maintainability_context_propagation.py

[passed] test_maintainability_context_propagation::test_manager_plans_without_documentary_json_while_retaining_transport (214 ms)
[passed] test_maintainability_context_propagation::test_coordinator_plans_without_documentary_json_while_retaining_transport (208 ms)
[passed] test_maintainability_context_propagation::test_manager_coordinator_investigator_transport_preserves_full_canonical_context (202 ms)
[passed] test_maintainability_context_propagation::test_investigator_without_explicit_field_never_receives_documentary_context[False] (199 ms)
[passed] test_maintainability_context_propagation::test_investigator_without_explicit_field_never_receives_documentary_context[True] (194 ms)

#### tests/units/agent-server/pipeline/test_maintainability_selection.py

[passed] test_maintainability_selection::test_selection_derives_required_coordinators_without_exposing_a_manager_toggle (6 ms)
[passed] test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection0] (5 ms)
[passed] test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection1] (7 ms)
[passed] test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection2] (5 ms)
[passed] test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection3] (6 ms)
[passed] test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection4] (6 ms)
[passed] test_maintainability_selection::test_selection_requires_the_maintainability_attribute (5 ms)

#### tests/units/agent-server/pipeline/test_maintainability_v2_delegation.py

[passed] test_maintainability_v2_delegation::test_single_assignment_preserves_inputs_output_provenance_and_usage (73 ms)
[passed] test_maintainability_v2_delegation::test_coordinator_request_excludes_sibling_selection_manifest[modularity-Evaluate component responsibility cohesion.] (6 ms)
[passed] test_maintainability_v2_delegation::test_coordinator_request_excludes_sibling_selection_manifest[testability-Evaluate controllability and isolation for independent tests.] (6 ms)
[passed] test_maintainability_v2_delegation::test_multiple_assignments_are_concurrent_isolated_and_stably_ordered (101 ms)
[passed] test_maintainability_v2_delegation::test_empty_plan_does_not_resolve_or_invoke_children_or_llm (72 ms)
[passed] test_maintainability_v2_delegation::test_unknown_coordinator_retains_individual_failure_and_successful_sibling (73 ms)
[passed] test_maintainability_v2_delegation::test_partial_failure_preserves_success_and_failed_usage_without_leaking_payload (78 ms)
[passed] test_maintainability_v2_delegation::test_mismatched_result_identity_is_failed_but_full_output_is_retained[repository_id-other] (73 ms)
[passed] test_maintainability_v2_delegation::test_mismatched_result_identity_is_failed_but_full_output_is_retained[snapshot_hash-stale] (75 ms)
[passed] test_maintainability_v2_delegation::test_mismatched_result_identity_is_failed_but_full_output_is_retained[commit-other] (80 ms)
[passed] test_maintainability_v2_delegation::test_invalid_assignment_scope_skips_without_constructing_a_coordinator (76 ms)
[passed] test_maintainability_v2_delegation::test_exact_duplicate_not_executed_twice_and_has_distinct_trace_record (75 ms)
[passed] test_maintainability_v2_delegation::test_wrong_manager_snapshot_does_not_dispatch (75 ms)
[passed] test_maintainability_v2_delegation::test_insufficient_call_budget_does_not_start_children (73 ms)
[passed] test_maintainability_v2_delegation::test_real_modularity_planner_is_invoked_and_explicitly_remains_partial (115 ms)
[passed] test_maintainability_v2_delegation::test_manager_keeps_existing_planning_budget_defaults (6 ms)
[passed] test_maintainability_v2_delegation::test_planning_only_registration_cannot_claim_a_completed_assessment (77 ms)
[passed] test_maintainability_v2_delegation::test_invalid_or_failed_output_retained_without_false_success[changes0] (74 ms)
[passed] test_maintainability_v2_delegation::test_invalid_or_failed_output_retained_without_false_success[changes1] (76 ms)
[passed] test_maintainability_v2_delegation::test_invalid_or_failed_output_retained_without_false_success[changes2] (76 ms)
[passed] test_maintainability_v2_delegation::test_non_structured_output_retained_as_invalid_raw_response (74 ms)
[passed] test_maintainability_v2_delegation::test_timeout_is_an_individual_error_not_a_success (74 ms)
[passed] test_maintainability_v2_delegation::test_registered_assessment_output_does_not_require_a_planner_state (74 ms)

#### tests/units/agent-server/pipeline/test_maintainability_v2_finalization.py

[passed] test_maintainability_v2_finalization::test_one_coordinator_retains_original_finding_and_all_provenance (84 ms)
[passed] test_maintainability_v2_finalization::test_multiple_different_findings_are_independent_when_no_shared_anchors (78 ms)
[passed] test_maintainability_v2_finalization::test_only_exact_payloads_merge_preserving_original_ids_and_origins (80 ms)
[passed] test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change0] (77 ms)
[passed] test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change1] (76 ms)
[passed] test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change2] (75 ms)
[passed] test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change3] (78 ms)
[passed] test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change4] (80 ms)
[passed] test_maintainability_v2_finalization::test_shared_file_links_do_not_require_the_same_evidence_window_or_merge (78 ms)
[passed] test_maintainability_v2_finalization::test_completed_coordinator_without_findings_does_not_establish_compliance (74 ms)
[passed] test_maintainability_v2_finalization::test_no_assignments_is_distinct_from_a_failed_or_completed_audit (72 ms)
[passed] test_maintainability_v2_finalization::test_partial_and_total_failures_remain_explicit[False] (76 ms)
[passed] test_maintainability_v2_finalization::test_partial_and_total_failures_remain_explicit[True] (80 ms)
[passed] test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[unknown_evidence] (79 ms)
[passed] test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[stale_evidence] (75 ms)
[passed] test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[duplicate_id] (77 ms)
[passed] test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[key_mismatch] (76 ms)
[passed] test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[missing_id] (76 ms)
[passed] test_maintainability_v2_finalization::test_missing_or_unassigned_receipts_cannot_establish_completion (71 ms)
[passed] test_maintainability_v2_finalization::test_duplicate_receipts_and_repeated_nodes_do_not_double_charge (77 ms)
[passed] test_maintainability_v2_finalization::test_canonical_consolidated_findings_keep_nested_contributions (76 ms)
[passed] test_maintainability_v2_finalization::test_serialized_audit_rejects_unknown_relation_references (75 ms)
[passed] test_maintainability_v2_finalization::test_full_graph_ends_after_finalization_with_only_one_manager_model_call (86 ms)
[passed] test_maintainability_v2_finalization::test_graph_closes_on_empty_plan_or_planning_error[False] (78 ms)
[passed] test_maintainability_v2_finalization::test_graph_closes_on_empty_plan_or_planning_error[True] (79 ms)
[passed] test_maintainability_v2_finalization::test_real_modularity_remains_partial_and_does_not_manufacture_findings (111 ms)
[passed] test_maintainability_v2_finalization::test_same_text_and_evidence_id_do_not_merge_different_source_receipts (79 ms)
[passed] test_maintainability_v2_finalization::test_explicit_inconclusive_finding_remains_inconclusive_without_confidence_adjustment (76 ms)
[passed] test_maintainability_v2_finalization::test_legacy_validation_fields_are_opaque_not_a_manager_verdict (77 ms)
[passed] test_maintainability_v2_finalization::test_synthesis_is_stable_under_receipt_order_changes (78 ms)
[passed] test_maintainability_v2_finalization::test_historical_native_request_evidence_is_not_current_audit_coverage (76 ms)

#### tests/units/agent-server/pipeline/test_maintainability_v2_integration.py

[passed] test_maintainability_v2_integration::test_quality_pipeline_executes_only_v2_and_returns_portable_unreviewed_findings (1362 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection0] (5 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection1] (6 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection2] (6 ms)
[passed] test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection3] (5 ms)
[passed] test_maintainability_v2_integration::test_v2_child_without_output_remains_visible_in_web_diagnostics (6 ms)

#### tests/units/agent-server/pipeline/test_maintainability_v2_plan_audit.py

[passed] test_maintainability_v2_plan_audit::test_specific_request_selects_one_from_dynamic_catalog (78 ms)
[passed] test_maintainability_v2_plan_audit::test_multiple_coordinators_have_specific_independent_objectives (75 ms)
[passed] test_maintainability_v2_plan_audit::test_general_request_does_not_force_all_registered_coordinators (77 ms)
[passed] test_maintainability_v2_plan_audit::test_component_scope_inherited_and_request_constraints_are_not_lost (78 ms)
[passed] test_maintainability_v2_plan_audit::test_narrower_scope_is_allowed_and_paths_normalized (75 ms)
[passed] test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope0] (81 ms)
[passed] test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope1] (75 ms)
[passed] test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope2] (74 ms)
[passed] test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope3] (75 ms)
[passed] test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope4] (84 ms)
[passed] test_maintainability_v2_plan_audit::test_no_compatible_coordinator_allows_explained_empty_plan[capabilities0] (78 ms)
[passed] test_maintainability_v2_plan_audit::test_no_compatible_coordinator_allows_explained_empty_plan[capabilities1] (76 ms)
[passed] test_maintainability_v2_plan_audit::test_empty_plan_without_explanation_is_not_a_valid_plan (78 ms)
[passed] test_maintainability_v2_plan_audit::test_fictitious_coordinator_rejected_without_silently_replacing_it (76 ms)
[passed] test_maintainability_v2_plan_audit::test_exact_duplicates_removed_but_distinct_objectives_preserved (79 ms)
[passed] test_maintainability_v2_plan_audit::test_order_is_deterministic_and_model_limitations_are_preserved (83 ms)
[passed] test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[not json] (75 ms)
[passed] test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response1] (75 ms)
[passed] test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response2] (77 ms)
[passed] test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response3] (74 ms)
[passed] test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response4] (77 ms)
[passed] test_maintainability_v2_plan_audit::test_duplicate_catalog_ids_fail_before_calling_model (5 ms)
[passed] test_maintainability_v2_plan_audit::test_planner_config_rejects_tools_and_other_prompt_nodes (6 ms)
[passed] test_maintainability_v2_plan_audit::test_public_entry_point_runs_only_plan_audit (75 ms)
[passed] test_maintainability_v2_plan_audit::test_native_structured_output_is_locally_validated (77 ms)
[passed] test_maintainability_v2_plan_audit::test_per_call_context_limit_returns_explicit_failure_without_provider_call (75 ms)

#### tests/units/agent-server/pipeline/test_maintainability_v2_runner.py

[passed] test_maintainability_v2_runner::test_prompt_required_and_repeatable_scope_constraints (11 ms)
[passed] test_maintainability_v2_runner::test_stops_at_plan_and_overwrites_canonical_output[False] (80 ms)
[passed] test_maintainability_v2_runner::test_stops_at_plan_and_overwrites_canonical_output[True] (79 ms)
[passed] test_maintainability_v2_runner::test_run_loads_capabilities_and_closes_model_on_failure (10 ms)
[passed] test_maintainability_v2_runner::test_runner_uses_registered_coordinators_when_capabilities_omitted (9 ms)
[passed] test_maintainability_v2_runner::test_runner_loads_canonical_context_for_transport_without_changing_scope (215 ms)
[passed] test_maintainability_v2_runner::test_runner_rejects_noncanonical_context_before_constructing_a_model (8 ms)
[passed] test_maintainability_v2_runner::test_runner_default_reaches_finalize_and_serializes_final_result (86 ms)

#### tests/units/agent-server/pipeline/test_maintainability_v2_selection_enforcement.py

[passed] test_maintainability_v2_selection_enforcement::test_planner_catalog_is_restricted_to_the_selection (75 ms)
[passed] test_maintainability_v2_selection_enforcement::test_assignment_to_an_unselected_coordinator_is_rejected_deterministically (74 ms)
[passed] test_maintainability_v2_selection_enforcement::test_selection_may_enumerate_several_coordinators (77 ms)
[passed] test_maintainability_v2_selection_enforcement::test_no_selection_preserves_the_legacy_full_catalog (75 ms)
[passed] test_maintainability_v2_selection_enforcement::test_selected_coordinators_ignores_unregistered_keys (6 ms)

#### tests/units/agent-server/pipeline/test_maintainability_versions.py

[passed] test_maintainability_versions::test_boundary_version_owns_its_contracts_and_prompt_resources[v1] (5 ms)
[passed] test_maintainability_versions::test_boundary_version_owns_its_contracts_and_prompt_resources[v2] (20 ms)
[passed] test_maintainability_versions::test_boundary_v2_imports_without_v1_and_production_stays_on_v1 (5294 ms)

#### tests/units/agent-server/pipeline/test_modularity_v2_execution.py

[passed] test_modularity_v2_execution::test_executes_only_selected_investigators_and_aggregates_once[1] (105 ms)
[passed] test_modularity_v2_execution::test_executes_only_selected_investigators_and_aggregates_once[2] (98 ms)
[passed] test_modularity_v2_execution::test_executes_only_selected_investigators_and_aggregates_once[3] (97 ms)
[passed] test_modularity_v2_execution::test_empty_plan_runs_no_investigator (91 ms)
[passed] test_modularity_v2_execution::test_checkout_semantics_constraints_and_identity_travel_in_native_context (92 ms)
[passed] test_modularity_v2_execution::test_documentary_request_preserves_scope_but_does_not_forward_external_instructions (94 ms)
[passed] test_modularity_v2_execution::test_partial_and_total_failures_preserve_successful_siblings[False] (98 ms)
[passed] test_modularity_v2_execution::test_partial_and_total_failures_preserve_successful_siblings[True] (97 ms)
[passed] test_modularity_v2_execution::test_no_finding_and_inconclusive_results_are_not_fabricated_as_findings (98 ms)
[passed] test_modularity_v2_execution::test_equivalent_findings_merge_without_losing_evidence_or_original_origins (97 ms)
[passed] test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes0] (96 ms)
[passed] test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes1] (96 ms)
[passed] test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes2] (101 ms)
[passed] test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes3] (99 ms)
[passed] test_modularity_v2_execution::test_invalid_evidence_is_reported_and_original_payload_is_retained (93 ms)
[passed] test_modularity_v2_execution::test_native_continuation_is_forwarded_not_reinvented (98 ms)
[passed] test_modularity_v2_execution::test_unsupported_continuation_does_not_silently_start_a_fresh_investigation (93 ms)
[passed] test_modularity_v2_execution::test_concurrent_children_have_isolated_caches_and_budget_scopes (92 ms)
[passed] test_modularity_v2_execution::test_identical_native_requests_are_not_dispatched_twice (95 ms)
[passed] test_modularity_v2_execution::test_underreported_tokens_do_not_disappear_or_get_charged_twice (95 ms)
[passed] test_modularity_v2_execution::test_investigator_cannot_override_global_budget_policy (6 ms)
[passed] test_modularity_v2_execution::test_coordinator_cancellation_reaches_the_actual_child_task (95 ms)
[passed] test_modularity_v2_execution::test_validation_failure_in_one_result_does_not_erase_a_valid_sibling (94 ms)
[passed] test_modularity_v2_execution::test_insufficient_envelope_does_not_start_or_charge_an_investigator (95 ms)
[passed] test_modularity_v2_execution::test_non_executable_registration_returns_an_error_not_a_fabricated_result (95 ms)
[passed] test_modularity_v2_execution::test_planner_failure_closes_the_graph_without_invoking_any_investigator (78 ms)
[passed] test_modularity_v2_execution::test_single_invocation_limit_is_effective_without_forcing_all_three (95 ms)
[passed] test_modularity_v2_execution::test_negative_reported_usage_is_not_accepted_as_a_resource_credit (93 ms)
[passed] test_modularity_v2_execution::test_documentary_finding_schema_has_no_legacy_review_fields (118 ms)
[passed] test_modularity_v2_execution::test_v2_graph_uses_unified_agent_observer_without_extra_calls (102 ms)

#### tests/units/agent-server/pipeline/test_modularity_v2_hierarchy.py

[passed] test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[True-False] (1303 ms)
[passed] test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[True-True] (1039 ms)
[passed] test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[False-False] (976 ms)
[passed] test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[False-True] (1088 ms)
[passed] test_modularity_v2_hierarchy::test_manager_collects_coordinator_findings_from_a_simulated_native_investigator (263 ms)

#### tests/units/agent-server/pipeline/test_modularity_v2_plan_assessment.py

[failed] test_modularity_v2_plan_assessment::test_real_catalog_contains_only_documentary_boundary_v2 (73 ms)
- error:   Use -v to get more diff
[passed] test_modularity_v2_plan_assessment::test_distinct_objectives_use_only_the_available_specialty (74 ms)
[passed] test_modularity_v2_plan_assessment::test_general_architecture_request_does_not_require_all_investigators (74 ms)
[passed] test_modularity_v2_plan_assessment::test_scoped_checkout_preserves_original_and_delegated_objectives_and_restrictions (76 ms)
[passed] test_modularity_v2_plan_assessment::test_semantic_checkout_without_a_path_is_not_invented_or_discarded (73 ms)
[passed] test_modularity_v2_plan_assessment::test_empty_or_incompatible_partial_catalog_retains_uncovered_requirements[capabilities0] (72 ms)
[passed] test_modularity_v2_plan_assessment::test_empty_or_incompatible_partial_catalog_retains_uncovered_requirements[capabilities1] (75 ms)
[passed] test_modularity_v2_plan_assessment::test_partial_catalog_can_select_only_its_available_investigator (72 ms)
[passed] test_modularity_v2_plan_assessment::test_unknown_or_unavailable_id_fails_without_fallback_plan[invented] (75 ms)
[passed] test_modularity_v2_plan_assessment::test_unknown_or_unavailable_id_fails_without_fallback_plan[dependency_impact] (79 ms)
[passed] test_modularity_v2_plan_assessment::test_unknown_or_unavailable_id_fails_without_fallback_plan[responsibility] (73 ms)
[passed] test_modularity_v2_plan_assessment::test_exact_duplicates_removed_without_merging_distinct_assignments (76 ms)
[passed] test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets0] (75 ms)
[passed] test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets1] (74 ms)
[passed] test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets2] (73 ms)
[passed] test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets3] (74 ms)
[passed] test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets4] (73 ms)
[passed] test_modularity_v2_plan_assessment::test_valid_narrow_scope_and_assignment_constraints_survive (77 ms)
[passed] test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[not JSON] (74 ms)
[passed] test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response1] (75 ms)
[passed] test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response2] (76 ms)
[passed] test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response3] (78 ms)
[passed] test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response4] (78 ms)
[passed] test_modularity_v2_plan_assessment::test_order_and_serialization_are_deterministic (76 ms)
[failed] test_modularity_v2_plan_assessment::test_catalogs_bind_real_contracts_and_discovery_does_not_construct_agents (6 ms)
- error:   Use -v to get more diff
[failed] test_modularity_v2_plan_assessment::test_catalog_override_cannot_reintroduce_legacy_investigators[responsibility] (75 ms)
- error: Failed: DID NOT RAISE ValueError
[passed] test_modularity_v2_plan_assessment::test_catalog_override_cannot_reintroduce_legacy_investigators[dependency_impact] (64 ms)
[failed] test_modularity_v2_plan_assessment::test_manager_advertises_only_the_actual_documentary_boundary_capabilities (7 ms)
- error:   Use -v to get more diff
[failed] test_modularity_v2_plan_assessment::test_manager_default_node_state_discovers_modularity (73 ms)
- error:   Use -v to get more diff
[passed] test_modularity_v2_plan_assessment::test_manager_to_modularity_planning_integration_without_delegation (88 ms)
[passed] test_modularity_v2_plan_assessment::test_duplicate_catalog_ids_and_direct_tools_rejected (6 ms)
[passed] test_modularity_v2_plan_assessment::test_provider_failure_retains_estimated_consumption_and_safe_diagnostic (78 ms)
[passed] test_modularity_v2_plan_assessment::test_native_structured_response_still_rejects_unknown_investigators (76 ms)
[passed] test_modularity_v2_plan_assessment::test_independent_runner_stops_after_plan_assessment (77 ms)
[passed] test_modularity_v2_plan_assessment::test_runner_respects_registered_subset_or_empty_catalog[options0-expected0] (10 ms)
[passed] test_modularity_v2_plan_assessment::test_runner_respects_registered_subset_or_empty_catalog[options1-expected1] (9 ms)
[passed] test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[invented] (10 ms)
[failed] test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[responsibility] (10 ms)
- error: AssertionError: Unknown selection must fail before loading a provider.
[passed] test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[dependency_impact] (9 ms)
[passed] test_modularity_v2_plan_assessment::test_runner_default_reaches_final_assessment_without_inventing_investigations (94 ms)

#### tests/units/agent-server/pipeline/test_pipeline_ports.py

[passed] test_pipeline_ports.TestCallbackPorts::test_noop_never_touches_http (8 ms)
[passed] test_pipeline_ports.TestCallbackPorts::test_backend_sink_forwards_to_client (6 ms)
[passed] test_pipeline_ports.TestPortsInjectedIntoPipeline::test_pipeline_runs_with_noop_tracing_and_recorder_sink (9 ms)
[passed] test_pipeline_ports::test_pipeline_closes_definition_resources_if_composition_fails (7 ms)

#### tests/units/agent-server/pipeline/test_quality_audit_pipeline.py

[passed] test_quality_audit_pipeline::test_pipeline_preserves_partial_audit_and_returns_the_existing_report_and_docx[False] (710 ms)
[passed] test_quality_audit_pipeline::test_pipeline_preserves_partial_audit_and_returns_the_existing_report_and_docx[True] (711 ms)
[passed] test_quality_audit_pipeline::test_security_pipeline_resolves_its_own_stage_and_returns_portable_artifacts (741 ms)
[passed] test_quality_audit_pipeline::test_joint_pipeline_applies_common_and_security_overrides_to_the_real_toolsets (784 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[None] (904 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[maintainability] (952 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[security] (790 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[security_timeout] (1001 ms)
[passed] test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[shared_token_limit] (923 ms)
[passed] test_quality_audit_pipeline::test_pipeline_reports_the_run_id_before_the_audit_finishes (665 ms)
[passed] test_quality_audit_pipeline::test_failed_pipeline_cancels_its_audit_and_leaves_the_service_open (1190 ms)
[passed] test_quality_audit_pipeline::test_direct_audit_rejects_incomplete_agent_models_before_scheduling (22 ms)
[passed] test_quality_audit_pipeline::test_direct_audit_resolves_distinct_models_and_closes_all_clients (109 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes0] (6 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes1] (6 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes2] (7 ms)
[passed] test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes3] (6 ms)
[passed] test_quality_audit_pipeline::test_changed_revision_is_rejected_before_spending_model_calls (95 ms)
[passed] test_quality_audit_pipeline::test_git_verification_failure_is_controlled_before_audit_start[failure0-timed out] (9 ms)
[passed] test_quality_audit_pipeline::test_git_verification_failure_is_controlled_before_audit_start[failure1-could not start] (11 ms)

#### tests/units/agent-server/pipeline/test_response_healing.py

[passed] test_response_healing::test_prunes_nested_and_array_extras_with_paths (5 ms)
[passed] test_response_healing::test_keeps_free_form_maps_and_singleton_arrays (7 ms)
[passed] test_response_healing::test_diagram_with_extras_validates (10 ms)
[passed] test_response_healing::test_snapshot_ignores_invalid_escape_warnings (65 ms)

#### tests/units/agent-server/pipeline/test_reusability_v2_coordinator.py

[passed] test_reusability_v2_coordinator::test_reusability_catalog_registers_active_investigators (6 ms)
[passed] test_reusability_v2_coordinator::test_reusability_with_empty_selection_returns_not_applicable (95 ms)

#### tests/units/agent-server/project_analysis/test_document_indexing.py

[passed] test_document_indexing::test_index_retrieval_retains_exact_original_and_excludes_dependencies (518 ms)
[passed] test_document_indexing::test_incremental_commits_preserve_old_results_and_reuse_unchanged_documents (871 ms)
[passed] test_document_indexing::test_repository_isolation_and_bound_langchain_tools (741 ms)
[passed] test_document_indexing::test_langgraph_tool_node_can_consume_the_opt_in_tools (387 ms)
[passed] test_document_indexing::test_deduplicated_sources_keep_path_provenance_and_survive_reopening (637 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Same\nfirst\n\n# Same\nsecond\n] (7 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[\n# Top\n\n## Child\n\n### Deep\ntext\n] (6 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Top\n~~~md\n## Fake\n\ncontent\n~~~\n## Real\nbody] (6 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Top\n```\n## Fake\nunterminated\n] (6 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[no headings\r\n  text\t  \r\n\r\nnext paragraph] (5 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[\n\n] (6 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[] (6 ms)
[passed] test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Header only] (6 ms)
[passed] test_document_indexing::test_paragraphs_share_sections_but_repeated_headings_do_not (6 ms)
[passed] test_document_indexing::test_bm25_ranking_and_literal_query (445 ms)
[passed] test_document_indexing::test_failed_index_is_atomic_and_uncommitted_files_are_ignored (966 ms)
[passed] test_document_indexing::test_symlink_files_are_not_read (517 ms)
[passed] test_document_indexing::test_nested_directory_scope_verifies_commit_without_expanding_to_parent (939 ms)

#### tests/units/agent-server/project_analysis/test_document_indexing_cli.py

[passed] test_document_indexing_cli::test_list_search_and_reuse (407 ms)
[passed] test_document_indexing_cli::test_default_database_can_be_overridden_by_host (295 ms)
[passed] test_document_indexing_cli::test_database_inside_repository_is_rejected_before_writing (157 ms)
[passed] test_document_indexing_cli::test_bad_repository_and_invalid_commit_fail (206 ms)
[passed] test_document_indexing_cli::test_invalid_arguments_are_rejected_without_creating_database[options0] (156 ms)
[passed] test_document_indexing_cli::test_invalid_arguments_are_rejected_without_creating_database[options1] (162 ms)
[passed] test_document_indexing_cli::test_invalid_arguments_are_rejected_without_creating_database[options2] (158 ms)
[passed] test_document_indexing_cli::test_direct_script_execution (846 ms)
[passed] test_document_indexing_cli::test_json_export_payload_without_reading_json[None] (283 ms)
[passed] test_document_indexing_cli::test_json_export_payload_without_reading_json[gateway] (298 ms)
[passed] test_document_indexing_cli::test_json_export_payload_without_reading_json[absentword] (307 ms)
[passed] test_document_indexing_cli::test_export_includes_all_document_pages_and_untruncated_content (535 ms)
[passed] test_document_indexing_cli::test_export_never_overwrites_existing_files_or_database (159 ms)
[passed] test_document_indexing_cli::test_cli_indexes_committed_directory_without_expanding_to_parent (390 ms)

#### tests/units/agent-server/project_analysis/test_graph_extraction.py

[passed] test_graph_extraction::test_extracts_selected_commit_and_publishes_atomically (264 ms)
[passed] test_graph_extraction::test_failed_extraction_does_not_publish_partial_output (248 ms)
[passed] test_graph_extraction::test_real_git_and_graphify_work_on_windows_selector_loop (1366 ms)
[passed] test_graph_extraction::test_graph_job_reports_lifecycle_and_bounds_queue (228 ms)
[passed] test_graph_extraction::test_snapshot_unpack_rejects_traversal_and_skips_links (8 ms)
[passed] test_graph_extraction::test_publication_retries_transient_locks_without_exposing_partial_output (74 ms)
[passed] test_graph_extraction::test_graph_callback_uses_task_route_and_private_capability[completed-None-{"phase":"completed"}] (7 ms)
[passed] test_graph_extraction::test_graph_callback_uses_task_route_and_private_capability[failed-storage_failed-{"phase":"failed","errorCode":"storage_failed"}] (9 ms)
[failed] test_graph_extraction::test_graph_jobs_report_failure_and_cancel_without_exposing_exception (9 ms)
- error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x00000205662D97F0>.text
[passed] test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure0-commit_unavailable] (8 ms)
[passed] test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure1-timeout] (9 ms)
[passed] test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure2-extractor_unavailable] (9 ms)
[passed] test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure3-storage_failed] (9 ms)
[passed] test_graph_extraction::test_graph_http_accepts_without_waiting_and_rejects_invalid_commit (16 ms)

#### tests/units/agent-server/project_analysis/test_graphify.py

[passed] test_graphify::test_extract_real_code_without_modifying_repository (986 ms)
[passed] test_graphify::test_command_is_local_isolated_and_does_not_inherit_secrets (30 ms)
[passed] test_graphify::test_reject_invalid_paths_before_spawning[missing] (8 ms)
[passed] test_graphify::test_reject_invalid_paths_before_spawning[file] (9 ms)
[passed] test_graphify::test_reject_invalid_paths_before_spawning[inside] (8 ms)
[passed] test_graphify::test_reject_invalid_paths_before_spawning[existing] (8 ms)
[passed] test_graphify::test_failed_or_missing_output_is_not_success[1-execution_failed] (9 ms)
[passed] test_graphify::test_failed_or_missing_output_is_not_success[0-missing_output] (9 ms)
[passed] test_graphify::test_spawn_error_is_sanitized (29 ms)
[passed] test_graphify::test_timeout_and_cancellation_stop_process[False] (31 ms)
[passed] test_graphify::test_timeout_and_cancellation_stop_process[True] (11 ms)
[passed] test_graphify::test_invalid_timeout_is_rejected[0] (7 ms)
[passed] test_graphify::test_invalid_timeout_is_rejected[-1] (6 ms)
[passed] test_graphify::test_invalid_timeout_is_rejected[inf] (5 ms)
[passed] test_graphify::test_invalid_timeout_is_rejected[nan] (7 ms)
[passed] test_graphify::test_invalid_worker_count_is_rejected[0] (6 ms)
[passed] test_graphify::test_invalid_worker_count_is_rejected[-1] (6 ms)
[passed] test_graphify::test_invalid_worker_count_is_rejected[True] (6 ms)
[passed] test_graphify::test_invalid_worker_count_is_rejected[1.5] (5 ms)
[passed] test_graphify::test_stop_reaps_real_process (74 ms)
[passed] test_graphify::test_stop_reaps_process_on_windows_selector_loop (116 ms)

#### tests/units/agent-server/project_analysis/test_graphify_integration.py

[passed] test_graphify_integration::test_extract_python_and_typescript_modules_symbols_and_relationships (1000 ms)
[skipped] test_graphify_integration::test_extract_real_veraud_repository (1 ms)
- error: sin motivo registrado

#### tests/units/agent-server/project_analysis/test_orientation.py

[passed] test_orientation::test_graph_interprets_existing_snapshot_with_two_calls_and_one_tool (95 ms)
[passed] test_orientation::test_one_correction_then_invalid_components_are_discarded_without_losing_purpose (100 ms)
[passed] test_orientation::test_supported_observations_cannot_cite_unretrieved_source (92 ms)
[passed] test_orientation::test_tool_and_call_limits_terminate_repetitive_requests (109 ms)
[passed] test_orientation::test_token_stop_happens_before_submission_and_external_cancellation_propagates (94 ms)
[passed] test_orientation::test_runner_mode_is_explicit_and_smoke_retains_uncertainty (172 ms)
[passed] test_orientation::test_representation_projection_is_compact_and_access_filtered (70 ms)

#### tests/units/agent-server/project_analysis/test_project_analysis_exports.py

[passed] test_project_analysis_exports::test_limits_exports_are_the_canonical_configuration_classes[project_architecture-ArchitectureLimits] (6 ms)
[passed] test_project_analysis_exports::test_limits_exports_are_the_canonical_configuration_classes[project_orientation-OrientationLimits] (6 ms)
[passed] test_project_analysis_exports::test_limits_exports_are_the_canonical_configuration_classes[project_semantic_validation-ValidationLimits] (6 ms)

#### tests/units/agent-server/project_analysis/test_project_pipeline.py

[passed] test_project_pipeline::test_backend_pipeline_runs_all_stages_over_one_snapshot (386 ms)
[passed] test_project_pipeline::test_pipeline_skip_stages_and_reuse_does_not_reuse_ledgers (394 ms)
[passed] test_project_pipeline::test_failed_revision_preserves_first_review_and_stops (317 ms)
[passed] test_project_pipeline::test_developed_report_reviews_findings_beyond_old_limit (359 ms)
[passed] test_project_pipeline::test_graph_returns_for_corrections_once[True-overstated] (494 ms)
[passed] test_project_pipeline::test_graph_returns_for_corrections_once[True-contradicted] (472 ms)
[passed] test_project_pipeline::test_graph_returns_for_corrections_once[False-overstated] (314 ms)
[passed] test_project_pipeline::test_graph_returns_for_corrections_once[False-contradicted] (312 ms)
[passed] test_project_pipeline::test_terminal_503_keeps_orientation_cause_and_skips_downstream_stages (270 ms)
[passed] test_project_pipeline::test_orientation_provider_failure_does_not_stop_a_different_healthy_gateway (232 ms)
[passed] test_project_pipeline::test_pipeline_deadline_and_external_cancellation (117 ms)

#### tests/units/agent-server/project_analysis/test_repository_structure.py

[passed] test_repository_structure::test_service_delegates_to_graphify_adapter (7 ms)
[passed] test_repository_structure::test_service_preserves_adapter_failure (8 ms)
[passed] test_repository_structure::test_runner_extracts_real_repository (997 ms)
[passed] test_repository_structure::test_runner_reports_safe_error (7 ms)
[passed] test_repository_structure::test_runner_rejects_invalid_limits_before_extraction[--timeout-0] (8 ms)
[passed] test_repository_structure::test_runner_rejects_invalid_limits_before_extraction[--max-workers-0] (7 ms)
[passed] test_repository_structure::test_runner_passes_limits_and_paths_to_service (8 ms)
[passed] test_repository_structure::test_runner_reports_interruption (7 ms)

#### tests/units/agent-server/project_analysis/test_semantic_cases.py

[passed] test_semantic_cases::test_six_cases_have_accessible_source_and_stable_targets (104 ms)

#### tests/units/agent-server/project_analysis/test_semantic_runner.py

[passed] test_semantic_runner::test_standalone_and_integrated_smoke_preserve_original (1122 ms)
[passed] test_semantic_runner::test_architecture_runner_initial_review_continues_after_token_target (338 ms)

#### tests/units/agent-server/project_analysis/test_semantic_validation.py

[passed] test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[supported-accepted] (112 ms)
[passed] test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[overstated-revisions_needed] (99 ms)
[passed] test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[contradicted-revisions_needed] (97 ms)
[passed] test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[insufficient_evidence-needs_evidence] (107 ms)
[passed] test_semantic_validation::test_architect_citations_cannot_be_reused_as_validator_evidence (106 ms)
[passed] test_semantic_validation::test_selection_and_partial_salvage_never_accept_unreviewed_claims (125 ms)
[passed] test_semantic_validation::test_selection_prioritizes_classification_before_responsibilities (65 ms)
[passed] test_semantic_validation::test_snapshot_and_ledger_rejection_happens_before_model_call (83 ms)
[passed] test_semantic_validation::test_strict_admission_and_external_cancellation (100 ms)
[passed] test_semantic_validation::test_first_pipeline_review_ignores_token_budgets_but_revalidation_is_strict (110 ms)
[passed] test_semantic_validation::test_evidence_requests_cannot_target_documentation_or_neighbors (104 ms)
[passed] test_semantic_validation::test_no_evidence_is_not_contradiction_contract (6 ms)
[passed] test_semantic_validation::test_decisive_verdict_cannot_omit_literal_counterevidence_check (7 ms)
[passed] test_semantic_validation::test_provider_failure_preserves_previously_accepted_findings (103 ms)
[passed] test_semantic_validation::test_rejected_extra_finding_is_visible_even_when_all_targets_were_reviewed (96 ms)
[passed] test_semantic_validation::test_unrelated_inspected_source_cannot_replace_the_claims_cited_range (108 ms)
[passed] test_semantic_validation::test_finding_cannot_silently_review_a_different_statement (106 ms)
[passed] test_semantic_validation::test_summary_identifies_displayed_report_and_separates_certainty[False] (103 ms)
[passed] test_semantic_validation::test_summary_identifies_displayed_report_and_separates_certainty[True] (96 ms)
[passed] test_semantic_validation::test_summary_explains_partial_review_and_failed_revision (81 ms)
[passed] test_semantic_validation::test_summary_does_not_apply_original_review_to_unvalidated_revision (97 ms)
[passed] test_semantic_validation::test_pipeline_returns_once_preserves_history_and_revalidates (123 ms)
[passed] test_semantic_validation::test_pipeline_does_not_return_for_decisive_findings (98 ms)

#### tests/units/agent-server/reporting/test_audit_diagnostics.py

[passed] test_audit_diagnostics::test_nested_failure_without_evidence_keeps_its_cause_and_avoids_inherited_diagnostic_duplication (7 ms)
[passed] test_audit_diagnostics::test_snapshot_and_report_use_the_same_diagnostics_and_generate_a_grounded_summary (48 ms)
[passed] test_audit_diagnostics::test_historical_security_scope_does_not_get_reinterpreted_as_an_execution_failure (7 ms)

#### tests/units/agent-server/reporting/test_audit_report.py

[passed] test_audit_report::test_document_has_all_sections_and_only_verified_findings_drive_risks_and_actions (48 ms)
[passed] test_audit_report::test_missing_reference_cannot_be_resolved_from_another_audit (46 ms)
[passed] test_audit_report::test_invalid_support_downgrades_a_claim_even_if_investigator_accepted[changes0-commit_attribution_unverified] (44 ms)
[passed] test_audit_report::test_invalid_support_downgrades_a_claim_even_if_investigator_accepted[changes1-no_technical_evidence] (44 ms)
[passed] test_audit_report::test_coordinator_dispute_and_withdrawal_are_not_presented_as_confirmed_defects (85 ms)
[passed] test_audit_report::test_attribute_neutral_contract_accepts_future_security_results_without_fabricating_other_dimensions (44 ms)
[passed] test_audit_report::test_empty_blackboard_and_failed_assessment_do_not_imply_compliance (77 ms)
[passed] test_audit_report::test_mixed_revisions_remain_explicit_and_cannot_support_one_verified_claim (48 ms)
[passed] test_audit_report::test_read_only_repeated_reports_have_stable_source_digest_and_preserve_original_records (89 ms)
[passed] test_audit_report::test_positive_abstraction_is_a_strength_not_a_technical_risk (43 ms)
[passed] test_audit_report::test_snapshot_only_evidence_is_not_relabelled_as_commit_verified (46 ms)
[passed] test_audit_report::test_cyclic_assessments_do_not_produce_a_completed_report (49 ms)
[passed] test_audit_report::test_offline_runner_exports_report_from_saved_blackboard_snapshot (2415 ms)

#### tests/units/agent-server/reporting/test_audit_report_docx.py

[passed] test_audit_report_docx::test_same_json_produces_identical_valid_docx_with_all_ten_sections_and_traceability (1272 ms)
[passed] test_audit_report_docx::test_renderer_presents_source_as_text_and_replaces_invalid_xml_control_characters (682 ms)
[passed] test_audit_report_docx::test_nested_json_is_presented_as_word_tables_and_lists_with_generated_summary (865 ms)
[passed] test_audit_report_docx::test_docx_references_are_short_internal_links_to_real_findings_and_evidence (582 ms)
[passed] test_audit_report_docx::test_tables_fit_the_page_and_do_not_contain_nested_tables (542 ms)
[passed] test_audit_report_docx::test_source_content_is_not_rewritten_even_when_it_contains_record_ids (500 ms)
[passed] test_audit_report_docx::test_symbol_names_are_resolved_everywhere_with_real_destinations_and_literal_source (512 ms)
[passed] test_audit_report_docx::test_extensive_tables_and_annexes_have_collapsible_headings_without_hidden_rows (669 ms)
[passed] test_audit_report_docx::test_exploratory_functional_finding_is_presented_with_capability_evidence_and_document_references (713 ms)
[passed] test_audit_report_docx::test_finding_details_use_human_labels_instead_of_internal_codes (542 ms)
[passed] test_audit_report_docx::test_index_lists_every_finding_and_canonical_note_lives_in_annex (982 ms)
[passed] test_audit_report_docx::test_docx_endpoint_downloads_blackboard_report_and_returns_404_for_unknown_audit (667 ms)
[passed] test_audit_report_docx::test_large_security_report_is_readable_without_expanding_raw_evidence_and_execution_logs (2956 ms)
[passed] test_audit_report_docx::test_editorial_selection_prioritizes_current_verified_findings_and_retains_qualifications (687 ms)

#### tests/units/agent-server/reporting/test_audit_report_interpretation.py

[passed] test_audit_report_interpretation::test_continuation_resolves_historical_status_and_preserves_receipts_and_replay_snapshot (93 ms)
[passed] test_audit_report_interpretation::test_invalid_continuation_does_not_hide_unresolved_original_work[True-False] (50 ms)
[passed] test_audit_report_interpretation::test_invalid_continuation_does_not_hide_unresolved_original_work[False-True] (49 ms)
[passed] test_audit_report_interpretation::test_resolving_one_subject_does_not_close_another_or_count_unrelated_source_as_coverage (98 ms)
[passed] test_audit_report_interpretation::test_specific_objectives_use_current_subjects_instead_of_internal_repair_instructions (53 ms)
[passed] test_audit_report_interpretation::test_conflicting_symbol_metadata_is_not_guessed_and_source_is_not_scanned_for_names (7 ms)
[passed] test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[conditional-conditional_proposal-False] (43 ms)
[passed] test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[recommended-opportunity-False] (45 ms)
[passed] test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[context_dependent_risk-contextual_risk-True] (42 ms)
[passed] test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[verified_obstacle-defect-True] (42 ms)
[passed] test_audit_report_interpretation::test_manager_group_relationships_resolve_to_original_findings (48 ms)
[passed] test_audit_report_interpretation::test_failed_child_without_published_source_keeps_specialized_analysis (44 ms)
[passed] test_audit_report_interpretation::test_traceability_checks_reject_forged_provenance_and_lost_conditions (48 ms)

#### tests/units/agent-server/reporting/test_audit_snapshot_reports.py

[passed] test_audit_snapshot_reports::test_exported_snapshot_generates_json_and_word_without_a_live_audit (719 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[malformed] (22 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[report_instead_of_snapshot] (26 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[mixed_runs] (25 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[duplicate] (27 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[missing_list] (26 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[invalid_investigation] (26 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[invalid_contribution] (25 ms)
[passed] test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[invalid_question] (24 ms)

#### tests/units/agent-server/reporting/test_audits.py

[passed] test_audits::test_http_cancellation_retains_evidence_and_does_not_cancel_sibling (173 ms)
[passed] test_audits::test_cancellation_before_first_task_turn_prevents_repository_and_model_work (10 ms)
[passed] test_audits::test_late_work_stays_cancelling_and_cannot_start_new_stages (114 ms)
[passed] test_audits::test_http_starts_without_waiting_and_manager_uses_the_server_blackboard (95 ms)
[passed] test_audits::test_absolute_audit_deadline_expires_even_while_all_work_is_waiting_for_quota (228 ms)
[passed] test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[partial-partial] (84 ms)
[passed] test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[failed-failed] (76 ms)
[passed] test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[error-failed] (76 ms)
[passed] test_audits::test_legacy_scope_is_rejected_before_provider_calls (18 ms)
[passed] test_audits::test_shutdown_cancels_running_audits_before_releasing_blackboard (91 ms)
[passed] test_audits::test_timeout_is_recorded_and_releases_clients (1023 ms)
[passed] test_audits::test_audit_stays_running_during_quota_wait_and_resumes_after_timeout_duration (1326 ms)
[passed] test_audits::test_rejects_invalid_paths_and_configuration_before_scheduling (32 ms)
[passed] test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides0] (99 ms)
[passed] test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides1] (87 ms)
[passed] test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides2] (89 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[False-None] (91 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[False-3000000] (90 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[True-None] (91 ms)
[passed] test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[True-3000000] (90 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults0] (20 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults1] (20 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults2] (23 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults3] (28 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults4] (28 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults5] (21 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults6] (20 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults7] (19 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults8] (18 ms)
[passed] test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults9] (19 ms)
[passed] test_audits::test_invalid_global_token_cap_is_rejected_before_scheduling (16 ms)
[passed] test_audits::test_partial_defaults_preserve_agent_specific_values (7 ms)
[passed] test_audits::test_shutdown_cancels_audit_that_has_not_started_yet (10 ms)
[passed] test_audits::test_status_includes_live_records_and_preserves_them_after_completion_or_failure[False] (182 ms)
[passed] test_audits::test_status_includes_live_records_and_preserves_them_after_completion_or_failure[True] (206 ms)
[passed] test_audits::test_shutdown_waits_for_cleanup_of_a_completed_audit (74 ms)

#### tests/units/agent-server/reporting/test_blackboard_injection.py

[passed] test_blackboard_injection::test_execution_service_injects_blackboard_per_run (9 ms)
[passed] test_blackboard_injection::test_investigator_execution_receives_injected_blackboard (8 ms)

#### tests/units/agent-server/reporting/test_blackboard_publication.py

[passed] test_blackboard_publication::test_investigation_mapping_preserves_uncertainty_domain_data_and_collected_evidence (10 ms)
[passed] test_blackboard_publication::test_local_ids_are_namespaced_by_invocation_and_audit (9 ms)
[passed] test_blackboard_publication::test_investigation_payload_is_shared_by_evidence_with_order_independent_replay (94 ms)
[passed] test_blackboard_publication::test_legacy_full_investigation_evidence_replays_without_rewriting_records (10 ms)
[passed] test_blackboard_publication::test_report_rejects_dangling_investigation_reference (8 ms)
[passed] test_blackboard_publication::test_query_evidence_is_scoped_filterable_and_returns_detached_records (8 ms)
[passed] test_blackboard_publication::test_audit_identity_is_immutable_and_children_reuse_assignment_ids (6 ms)
[passed] test_blackboard_publication::test_blank_identity_is_rejected_instead_of_silently_generating_a_new_one[values0] (7 ms)
[passed] test_blackboard_publication::test_blank_identity_is_rejected_instead_of_silently_generating_a_new_one[values1] (7 ms)
[passed] test_blackboard_publication::test_reconstructed_publication_is_idempotent_and_preserves_original_timestamps (8 ms)
[passed] test_blackboard_publication::test_conflicting_publication_preserves_original_and_reports_safe_host_cause (7 ms)
[passed] test_blackboard_publication::test_conflicting_references_are_rejected_before_any_claim_is_published (6 ms)
[passed] test_blackboard_publication::test_reconstructed_retry_resumes_after_evidence_was_written (8 ms)
[passed] test_blackboard_publication::test_conflicting_retry_keeps_the_original_claim (8 ms)
[passed] test_blackboard_publication::test_concurrent_reconstructed_publications_do_not_conflict_on_generated_timestamps (14 ms)
[passed] test_blackboard_publication::test_empty_incomplete_assessments_are_published_with_the_original_report[partial] (8 ms)
[passed] test_blackboard_publication::test_empty_incomplete_assessments_are_published_with_the_original_report[failed] (8 ms)
[passed] test_blackboard_publication::test_assessment_references_published_claims_without_replacing_them_after_collection (10 ms)

#### tests/units/agent-server/reporting/test_invocation_reporting.py

[passed] test_invocation_reporting::test_concurrent_roots_keep_parents_and_usage_scoped_and_preserve_cancellation (7 ms)
[passed] test_invocation_reporting::test_graph_phases_remain_scoped_to_invocations_and_clear_on_completion (7 ms)
[passed] test_invocation_reporting::test_known_usage_continues_after_an_unmetered_attempt_without_claiming_exact_totals (7 ms)
[passed] test_invocation_reporting::test_unmetered_runtime_does_not_hide_known_usage_from_another_source (7 ms)

#### tests/units/agent-server/reporting/test_trace_sink.py

[passed] test_trace_sink::test_trace_sink_persists_execution_events_without_interrupting_execution (8 ms)
[passed] test_trace_sink::test_timed_trace_records_duration_and_preserves_result_and_exception (10 ms)

#### tests/units/agent-server/repository_runtime/test_budgeted_model.py

[passed] test_budgeted_model::test_per_prompt_output_limit_reaches_adapter_and_does_not_leak[False] (9 ms)
[passed] test_budgeted_model::test_per_prompt_output_limit_reaches_adapter_and_does_not_leak[True] (12 ms)
[passed] test_budgeted_model::test_native_chat_output_field_is_set_before_structured_wrapper (16 ms)
[passed] test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[context_budget_exhausted] (7 ms)
[passed] test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[model_call_budget_exhausted] (6 ms)
[passed] test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[local_token_budget_exhausted] (7 ms)
[passed] test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[shared_token_budget_exhausted] (7 ms)
[passed] test_budgeted_model::test_failed_large_output_request_can_exhaust_retry_budget_without_hiding_cause (8 ms)
[passed] test_budgeted_model::test_native_schema_preserves_raw_json_usage_and_shared_call_budget[False] (13 ms)
[passed] test_budgeted_model::test_native_schema_preserves_raw_json_usage_and_shared_call_budget[True] (13 ms)
[passed] test_budgeted_model::test_only_global_switch_disables_model_call_limit_and_attempts_still_count (8 ms)
[passed] test_budgeted_model::test_unsupported_native_schema_uses_validated_json_fallback (9 ms)
[passed] test_budgeted_model::test_structured_finish_reason_is_not_lost_or_accepted_as_complete[MAX_TOKENS-output_token_limit_reached] (8 ms)
[passed] test_budgeted_model::test_structured_finish_reason_is_not_lost_or_accepted_as_complete[length-output_token_limit_reached] (8 ms)
[passed] test_budgeted_model::test_structured_finish_reason_is_not_lost_or_accepted_as_complete[SAFETY-provider_content_filter] (8 ms)
[passed] test_budgeted_model::test_managed_calls_settle_actual_usage_and_stop_at_call_limit (9 ms)
[passed] test_budgeted_model::test_token_limits_block_provider_calls_before_dispatch[1000-100000-local_token] (8 ms)
[passed] test_budgeted_model::test_token_limits_block_provider_calls_before_dispatch[100000-1000-shared_token] (8 ms)

#### tests/units/agent-server/repository_runtime/test_cancellation.py

[passed] test_cancellation::test_cancelled_scope_rejects_new_work_without_affecting_other_audits (9 ms)
[passed] test_cancellation::test_cancellation_during_quota_wait_does_not_make_another_provider_attempt (7 ms)
[passed] test_cancellation::test_cancellation_keeps_recorded_invocation_usage_and_publishes_final_receipt (7 ms)

#### tests/units/agent-server/repository_runtime/test_investigation_messages.py

[passed] test_investigation_messages::test_empty_turn_filter_preserves_calls_responses_and_original_history (6 ms)

#### tests/units/agent-server/repository_runtime/test_model_runtime.py

[passed] test_model_runtime::test_slow_gateway_request_exits_once_and_keeps_failed_usage (55 ms)
[passed] test_model_runtime::test_wrapped_google_quota_error_is_classified_without_retrying_daily_quota[False] (33 ms)
[passed] test_model_runtime::test_wrapped_google_quota_error_is_classified_without_retrying_daily_quota[True] (10 ms)
[passed] test_model_runtime::test_project_gemini_factory_uses_adapter_and_bounds_json_output[google] (29 ms)
[passed] test_model_runtime::test_project_gemini_factory_uses_adapter_and_bounds_json_output[gemini] (26 ms)
[passed] test_model_runtime::test_retry_requires_token_admission_and_counts_only_submitted_attempts (8 ms)
[passed] test_model_runtime::test_gateway_retry_text_normalization_usage_and_terminal_stop (10 ms)
[passed] test_model_runtime::test_gateway_explains_provider_retry_after_without_real_wait (8 ms)
[passed] test_model_runtime::test_gateway_skips_retry_beyond_budget_without_poisoning_shared_pacer (8 ms)
[passed] test_model_runtime::test_gateway_rejects_hours_long_provider_wait_without_wall_deadline (8 ms)
[passed] test_model_runtime::test_gateway_cancellation_records_attempt_and_cleanup_attempts_every_resource (9 ms)

#### tests/units/agent-server/repository_runtime/test_provenance.py

[passed] test_provenance::test_verification_preserves_retained_bytes_including_bom_and_line_endings[print('ok')\n] (6 ms)
[passed] test_provenance::test_verification_preserves_retained_bytes_including_bom_and_line_endings[\xef\xbb\xbfprint('ok')\r\n] (7 ms)
[passed] test_provenance::test_operational_failure_is_not_reported_as_different_commit_bytes[failure0-git_unavailable] (6 ms)
[passed] test_provenance::test_operational_failure_is_not_reported_as_different_commit_bytes[failure1-git_verification_timeout] (7 ms)
[passed] test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a\r\nb\r\n-True] (7 ms)
[passed] test_provenance::test_only_line_ending_differences_are_equivalent[a\r\nb\r\n-a\nb\n-True] (6 ms)
[passed] test_provenance::test_only_line_ending_differences_are_equivalent[a\r\nb\n-a\nb\r\n-True] (7 ms)
[passed] test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a \r\nb\r\n-False] (6 ms)
[passed] test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a\r\nc\r\n-False] (7 ms)
[passed] test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-\xef\xbb\xbfa\r\nb\r\n-False] (6 ms)
[passed] test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a\rb\n-False] (6 ms)

#### tests/units/agent-server/repository_runtime/test_repository_runner.py

[passed] test_repository_runner::test_wait_progress_heartbeat_and_cancellation_cleanup (168 ms)
[passed] test_repository_runner::test_provider_wait_heartbeat_shows_reason_and_countdown (83 ms)
[passed] test_repository_runner::test_verbose_progress_keeps_json_clean_and_quiet_suppresses_it[main0] (214 ms)
[passed] test_repository_runner::test_verbose_progress_keeps_json_clean_and_quiet_suppresses_it[main1] (541 ms)
[passed] test_repository_runner::test_runner_scope_budget_errors_and_readable_summary[main0] (143 ms)
[passed] test_repository_runner::test_runner_scope_budget_errors_and_readable_summary[main1] (321 ms)

#### tests/units/agent-server/repository_runtime/test_service.py

[passed] test_service::test_python_snapshot_covers_all_seven_analysis_areas (85 ms)
[passed] test_service::test_repeated_analysis_is_deterministic_and_does_not_write_files (142 ms)
[passed] test_service::test_queries_retain_old_source_and_validate_ranges (73 ms)
[passed] test_service::test_python_relative_imports_and_unknown_dependencies_are_not_host_dependent (61 ms)
[passed] test_service::test_monorepo_aliases_lock_versions_and_typescript_decorators (93 ms)
[passed] test_service::test_large_tsx_ranges_and_next_static_export (71 ms)
[passed] test_service::test_limits_parse_errors_and_unsupported_languages_are_visible (94 ms)
[passed] test_service::test_invalid_manifest_does_not_prevent_other_projects_from_being_extracted (74 ms)
[passed] test_service::test_snapshot_rejects_source_changes_during_extraction (36 ms)
[passed] test_service::test_setup_py_is_parsed_but_never_executed_and_empty_directories_are_retained (65 ms)
[passed] test_service::test_query_pagination_and_relationship_direction (78 ms)
[passed] test_service::test_django_database_engine_and_tiled_xml_are_detected (68 ms)

#### tests/units/agent-server/repository_runtime/test_snapshot_cache.py

[passed] test_snapshot_cache::test_snapshot_cache_survives_memory_clear (198 ms)
[passed] test_snapshot_cache::test_snapshot_cache_invalidates_on_content_change_without_new_commit (137 ms)
[passed] test_snapshot_cache::test_snapshot_cache_can_be_disabled (129 ms)
[passed] test_snapshot_cache::test_default_cache_directory_lives_under_the_workspace (6 ms)

#### tests/units/agent-server/repository_runtime/test_telemetry.py

[passed] test_telemetry::test_serialized_partition_preserves_prompt_and_counts_escaped_source (7 ms)
[passed] test_telemetry::test_measured_and_estimated_usage_are_separate_and_stage_totals_reconcile (8 ms)
[passed] test_telemetry::test_missing_provider_usage_is_not_replaced_by_estimates (8 ms)
[passed] test_telemetry::test_google_sdk_receives_identical_wire_content_for_measured_and_plain_prompts (72 ms)
[passed] test_telemetry::test_text_observer_strips_metadata_before_calling_delegate (8 ms)

#### tests/units/agent-server/repository_runtime/test_timing.py

[passed] test_timing::test_quota_waits_pause_active_time_but_never_extend_the_wall_deadline (7 ms)
[passed] test_timing::test_parent_pauses_only_when_all_running_children_are_waiting (7 ms)
[passed] test_timing::test_outer_timer_tracks_pause_transitions_and_keeps_wall_deadline (323 ms)
[passed] test_timing::test_slow_model_work_and_external_cancellation_remain_bounded (48 ms)
[passed] test_timing::test_concurrent_observer_cannot_erase_another_timers_pause_notification (273 ms)
[passed] test_timing::test_uncooperative_cancellation_cannot_hold_the_supervisor[False] (68 ms)
[passed] test_timing::test_uncooperative_cancellation_cannot_hold_the_supervisor[True] (33 ms)

#### tests/units/agent-server/repository_runtime/test_tools.py

[passed] test_tools::test_execution_history_includes_uncharged_tool_rejections (85 ms)
[passed] test_tools::test_descendants_share_actual_retrieval_usage_without_static_budget_division (97 ms)
[passed] test_tools::test_tool_telemetry_detects_repeats_with_defaults_without_retaining_content (80 ms)
[passed] test_tools::test_tools_are_bound_to_one_checkout_not_the_workspace_or_another_root (209 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[../sibling/outside.py] (87 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[/etc/passwd] (89 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[C:\\Windows\\system.ini] (85 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[\\\\server\\share\\file.py] (85 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[src/main.py:stream] (86 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[file:///outside.py] (84 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[src/../../outside.py] (95 ms)
[passed] test_tools::test_paths_cannot_escape_the_selected_checkout[src/\x00main.py] (76 ms)
[passed] test_tools::test_documentation_is_filtered_before_search_pagination_and_indirect_retrieval (79 ms)
[passed] test_tools::test_every_query_adapter_works_and_preserves_reference_scope (85 ms)
[passed] test_tools::test_source_ranges_remain_exact_and_queries_never_read_live_files (79 ms)
[passed] test_tools::test_search_delivers_line_evidence_while_metadata_does_not_claim_source_inspection (83 ms)
[passed] test_tools::test_tool_call_budget_includes_invalid_requests_and_is_atomic (91 ms)
[passed] test_tools::test_content_budget_and_response_limits_register_only_delivered_evidence (83 ms)
[passed] test_tools::test_invalid_arguments_unknown_tools_and_replayed_call_ids_are_controlled (76 ms)
[passed] test_tools::test_time_budget_prevents_delivery (79 ms)
[passed] test_tools::test_large_source_and_nested_metadata_omissions_are_explicit (81 ms)
[passed] test_tools::test_poisoned_snapshot_paths_and_cross_checkout_evidence_are_rejected (128 ms)

#### tests/units/agent-server/repository_runtime/test_working_context.py

[passed] test_working_context::test_large_metadata_does_not_hide_source_or_repeat_initial_prompt[orientation] (347 ms)
[passed] test_working_context::test_large_metadata_does_not_hide_source_or_repeat_initial_prompt[architecture] (294 ms)
[passed] test_working_context::test_range_bounding_registers_the_actual_range_and_marks_the_requested_omission (68 ms)
[passed] test_working_context::test_protection_prefers_distinct_source_files_without_mutating_retained_context (7 ms)
[passed] test_working_context::test_initial_navigation_is_kept_until_source_is_available (7 ms)
[passed] test_working_context::test_rejected_request_reports_sizes_and_budget_without_submitting[ProjectOrientationAgent] (81 ms)
[passed] test_working_context::test_rejected_request_reports_sizes_and_budget_without_submitting[ProjectArchitectureAgent] (105 ms)

#### tests/units/agent-server/security/test_public_error_security.py

[passed] test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[sk-proj-fake-key-only-for-tests] (10 ms)
[passed] test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[password=fake-password-731] (9 ms)
[passed] test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[Authorization: Bearer fake-bearer-942] (9 ms)
[passed] test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[https://fake-user:fake-pass@provider.invalid?api_key=fake-query-315] (9 ms)
[passed] test_public_error_security::test_unknown_code_and_exception_names_are_not_public_channels (7 ms)

#### tests/units/agent-server/security/test_security_audit.py

[passed] test_security_audit::test_security_uses_native_model_limits_and_structured_messages_in_both_dispatch_paths[attributes0] (95 ms)
[passed] test_security_audit::test_security_uses_native_model_limits_and_structured_messages_in_both_dispatch_paths[attributes1] (94 ms)
[passed] test_security_audit::test_security_repairs_invalid_schema_with_bounded_accounted_calls[0] (97 ms)
[passed] test_security_audit::test_security_repairs_invalid_schema_with_bounded_accounted_calls[1] (101 ms)
[passed] test_security_audit::test_security_retains_original_provider_validation_failure_for_skipped_remediations (100 ms)
[passed] test_security_audit::test_security_scanners_publish_portable_candidates_without_claiming_verification (866 ms)
[passed] test_security_audit::test_security_scans_typescript_and_skips_empty_files (105 ms)
[passed] test_security_audit::test_cancellation_keeps_the_candidate_and_closes_provider (83 ms)
[passed] test_security_audit::test_token_budget_falls_back_without_losing_detection[100000-1000-audit_token_limit] (84 ms)
[passed] test_security_audit::test_token_budget_falls_back_without_losing_detection[1000-100000-token_limit] (81 ms)
[passed] test_security_audit::test_http_accepts_the_common_security_defaults_and_records_the_effective_policy (94 ms)
[passed] test_security_audit::test_security_specific_call_limit_overrides_common_defaults_and_preserves_all_candidates (104 ms)
[passed] test_security_audit::test_security_context_limit_bounds_the_actual_provider_prompt[4000-partial-0] (100 ms)
[passed] test_security_audit::test_security_context_limit_bounds_the_actual_provider_prompt[20000000-completed-1] (99 ms)
[passed] test_security_audit::test_security_catalog_keeps_developer_controls_out_of_the_user_panel (11 ms)
[passed] test_security_audit::test_security_call_ceiling_uses_its_effective_contract_without_widening_other_agents (14 ms)
[passed] test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[200-attributes0] (171 ms)
[passed] test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[200-attributes1] (179 ms)
[passed] test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[250-attributes0] (195 ms)
[passed] test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[250-attributes1] (209 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides0] (18 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides1] (20 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides2] (18 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides3] (21 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides4] (19 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides5] (19 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides6] (19 ms)
[passed] test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides7] (21 ms)
[passed] test_security_audit::test_security_transport_controls_bound_the_actual_source_reads[controls0-completed-2] (97 ms)
[passed] test_security_audit::test_security_transport_controls_bound_the_actual_source_reads[controls1-completed-2] (93 ms)
[passed] test_security_audit::test_security_transport_controls_bound_the_actual_source_reads[controls2-partial-None] (89 ms)
[passed] test_security_audit::test_real_security_incompleteness_retains_specific_reasons[files-security_file_limit] (81 ms)
[passed] test_security_audit::test_real_security_incompleteness_retains_specific_reasons[tools-tool_call_limit] (82 ms)
[passed] test_security_audit::test_real_security_incompleteness_retains_specific_reasons[read_failure-security_source_read_failed] (76 ms)
[passed] test_security_audit::test_real_security_incompleteness_retains_specific_reasons[empty_scope-security_empty_scope] (82 ms)
[passed] test_security_audit::test_real_security_incompleteness_retains_specific_reasons[provider_failure-security_remediation_fallback] (86 ms)
[passed] test_security_audit::test_security_reassembles_ranges_and_links_late_findings[20-True] (101 ms)
[passed] test_security_audit::test_security_reassembles_ranges_and_links_late_findings[2-False] (95 ms)
[passed] test_security_audit::test_security_reconstructs_manifests_before_dependency_scanning (102 ms)
[passed] test_security_audit::test_security_retries_smaller_ranges_when_serialized_response_is_too_large (121 ms)
[passed] test_security_audit::test_security_read_errors_expose_real_tool_cause_and_resource_usage[source-line-limit] (101 ms)
[passed] test_security_audit::test_security_read_errors_expose_real_tool_cause_and_resource_usage[response-limit] (91 ms)
[passed] test_security_audit::test_security_read_errors_expose_real_tool_cause_and_resource_usage[retrieval-limit] (134 ms)
[passed] test_security_audit::test_security_can_complete_large_sources_with_an_explicit_retrieval_budget (164 ms)
[passed] test_security_audit::test_joint_cancellation_stops_both_attributes_and_retains_the_shared_analysis (118 ms)
[passed] test_security_audit::test_http_selects_security_and_reconstructs_its_export_without_the_repository[None] (602 ms)
[passed] test_security_audit::test_http_selects_security_and_reconstructs_its_export_without_the_repository[attributes1] (602 ms)

#### tests/units/agent-server/security/test_security_scan.py

[passed] test_security_scan::test_security_scan_is_deterministic_and_uses_audited_commit (341 ms)
[passed] test_security_scan::test_security_scan_ignores_working_tree_edits (310 ms)

#### tests/units/agent-server/security/test_security_verifier.py

[failed] test_security_verifier::test_confirmed_vulnerabilities_carry_the_test_code_that_found_them (1705 ms)
- error: KeyError: 'outcome'
[failed] test_security_verifier::test_secrets_are_confirmed_by_a_black_box_test_without_exposing_the_value (1676 ms)
- error: KeyError: 'test_kind'
[failed] test_security_verifier::test_seed_reexecutes_only_changed_files_and_resolved_findings_drop_the_code (3271 ms)
- error: KeyError: 'test_kind'
[failed] test_security_verifier::test_evidence_report_is_read_only_and_documents_the_basis (1803 ms)
- error: assert 'Prueba de integración que confirma la vulnerabilidad' in "Informe de evidencias de seguridad\n\n1. Metodología\nDetección: SAST por reglas (inyección SQL, deserialización inse... 'requests' catalogada\nLínea detectada\n2: requests==

#### tests/units/agent-server/security/test_web_credentials_without_env_key.py

[passed] test_web_credentials_without_env_key::test_request_api_key_is_used_without_a_server_key (7 ms)
[passed] test_web_credentials_without_env_key::test_empty_server_key_keeps_the_development_fallback (8 ms)
[passed] test_web_credentials_without_env_key::test_server_key_is_still_used_when_present (6 ms)
[passed] test_web_credentials_without_env_key::test_standalone_runner_requires_an_explicit_key (8 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution.py

[passed] test_finding_resolution::test_read_finding_and_plan_verification (97 ms)
[passed] test_finding_resolution::test_empty_request_does_not_invent_findings (81 ms)
[passed] test_finding_resolution::test_findings_have_independent_contexts_and_leave_originals_unchanged (105 ms)
[passed] test_finding_resolution::test_invalid_plans_are_not_retained[finding_id] (82 ms)
[passed] test_finding_resolution::test_invalid_plans_are_not_retained[tool] (82 ms)
[passed] test_finding_resolution::test_invalid_plans_are_not_retained[arguments] (97 ms)
[passed] test_finding_resolution::test_shared_token_budget_blocks_planning_before_provider_call (81 ms)
[passed] test_finding_resolution::test_shared_call_budget_retains_completed_plans (106 ms)
[passed] test_finding_resolution::test_native_structured_output_uses_the_same_plan_contract (92 ms)
[passed] test_finding_resolution::test_input_contract_has_exactly_two_required_fields_and_reuses_finding (10 ms)
[passed] test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values0] (7 ms)
[passed] test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values1] (6 ms)
[passed] test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values2] (7 ms)
[passed] test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values3] (6 ms)
[passed] test_finding_resolution::test_output_accepts_each_status_and_retains_evidence_ids[resolved] (7 ms)
[passed] test_finding_resolution::test_output_accepts_each_status_and_retains_evidence_ids[persists] (7 ms)
[passed] test_finding_resolution::test_output_accepts_each_status_and_retains_evidence_ids[inconclusive] (7 ms)
[passed] test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids0] (7 ms)
[passed] test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids1] (7 ms)
[passed] test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids2] (7 ms)
[passed] test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids3] (7 ms)
[passed] test_finding_resolution::test_output_rejects_invalid_result_fields[changes0] (7 ms)
[passed] test_finding_resolution::test_output_rejects_invalid_result_fields[changes1] (7 ms)
[passed] test_finding_resolution::test_output_rejects_invalid_result_fields[changes2] (7 ms)
[passed] test_finding_resolution::test_output_rejects_invalid_result_fields[changes3] (7 ms)
[passed] test_finding_resolution::test_output_requires_original_request_for_coverage_validation (7 ms)
[passed] test_finding_resolution::test_output_rejects_ambiguous_original_ids (7 ms)
[passed] test_finding_resolution::test_output_accepts_one_result_per_finding_independent_of_order (7 ms)
[passed] test_finding_resolution::test_direct_agent_is_registered_for_execution (7 ms)
[passed] test_finding_resolution::test_direct_agent_returns_the_compact_job_envelope (91 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_diagnostics.py

[passed] test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[missing-pydantic_validation-checks.0.resolved_if-missing] (88 ms)
[passed] test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[arguments-tool_arguments-checks.0.queries.0.arguments.start_line-greater_than_equal] (85 ms)
[passed] test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[disabled-agent_validation-checks.0.queries.0.name-enabled_repository_tool] (85 ms)
[passed] test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[identity-agent_validation-finding_id-current_finding_id] (88 ms)
[passed] test_finding_resolution_diagnostics::test_malformed_responses_are_not_reported_as_provider_failures[False] (96 ms)
[passed] test_finding_resolution_diagnostics::test_malformed_responses_are_not_reported_as_provider_failures[True] (93 ms)
[passed] test_finding_resolution_diagnostics::test_provider_error_has_safe_protocol_details_not_exception_payload (90 ms)
[passed] test_finding_resolution_diagnostics::test_adapter_parser_exception_is_not_mislabelled_as_transport_failure (90 ms)
[passed] test_finding_resolution_diagnostics::test_generation_truncation_is_identifiable (96 ms)
[passed] test_finding_resolution_diagnostics::test_structured_generation_setup_error_is_reported_without_a_provider_call (87 ms)
[passed] test_finding_resolution_diagnostics::test_recoverable_failure_summary_separates_findings_from_global_stop (144 ms)
[passed] test_finding_resolution_diagnostics::test_plan_conditions_and_executed_search_are_visible_without_source_or_credentials (105 ms)
[passed] test_finding_resolution_diagnostics::test_specific_json_parsing_rules_are_logged[{"finding_id":"f1","finding_id":"f2"}-duplicate_json_keys] (93 ms)
[passed] test_finding_resolution_diagnostics::test_specific_json_parsing_rules_are_logged[{"confidence":NaN}-nonstandard_json_constant] (93 ms)
[passed] test_finding_resolution_diagnostics::test_dubious_criteria_are_displayed_not_silently_rewritten_or_rejected (95 ms)
[passed] test_finding_resolution_diagnostics::test_untrusted_schema_values_and_criteria_do_not_leak_to_logs (120 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_direct.py

[passed] test_finding_resolution_direct::test_direct_agent_is_registered_for_http_dispatch (6 ms)
[passed] test_finding_resolution_direct::test_direct_request_and_result_contracts_are_exported (8 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_evaluation.py

[passed] test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[json-resolved] (99 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[json-persists] (96 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[json-inconclusive] (98 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[structured-resolved] (102 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[structured-persists] (105 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[structured-inconclusive] (108 ms)
[passed] test_finding_resolution_evaluation::test_limited_investigation_can_still_establish_persistence (101 ms)
[passed] test_finding_resolution_evaluation::test_concrete_checks_return_to_investigation_with_same_plan_and_new_evidence (121 ms)
[passed] test_finding_resolution_evaluation::test_repeated_requests_are_bounded_and_fall_back_to_inconclusive[0] (134 ms)
[passed] test_finding_resolution_evaluation::test_repeated_requests_are_bounded_and_fall_back_to_inconclusive[1] (120 ms)
[passed] test_finding_resolution_evaluation::test_invalid_evaluations_are_inconclusive_and_keep_valid_evidence[schema] (111 ms)
[passed] test_finding_resolution_evaluation::test_invalid_evaluations_are_inconclusive_and_keep_valid_evidence[historical] (128 ms)
[passed] test_finding_resolution_evaluation::test_invalid_evaluations_are_inconclusive_and_keep_valid_evidence[unsupported_resolved] (135 ms)
[passed] test_finding_resolution_evaluation::test_absence_and_tool_errors_are_not_resolution (121 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_call_reserve_is_used_after_investigation_is_preempted (99 ms)
[passed] test_finding_resolution_evaluation::test_tool_budget_does_not_prevent_evaluation_of_existing_source (95 ms)
[passed] test_finding_resolution_evaluation::test_global_token_shortage_records_inconclusive_without_provider_call (86 ms)
[passed] test_finding_resolution_evaluation::test_failed_evaluation_is_local_and_cannot_cite_other_finding_evidence (139 ms)
[passed] test_finding_resolution_evaluation::test_evaluator_receives_conflicting_summary_and_can_conclude_persistence (102 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_token_reserve_preempts_only_investigation (98 ms)
[passed] test_finding_resolution_evaluation::test_evaluation_provider_failure_retains_source_and_stops_globally (99 ms)
[passed] test_finding_resolution_evaluation::test_unverified_current_provenance_cannot_support_decisive_evaluation (99 ms)
[passed] test_finding_resolution_evaluation::test_return_requires_concrete_checks_not_an_empty_request (101 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_finalize.py

[passed] test_finding_resolution_finalize::test_complete_finalization_reuses_decisions_without_extra_calls (122 ms)
[passed] test_finding_resolution_finalize::test_missing_results_are_completed_in_original_order_without_mutation (75 ms)
[passed] test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[historical] (76 ms)
[passed] test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[duplicate] (78 ms)
[passed] test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[blank] (75 ms)
[passed] test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[no_source] (73 ms)
[passed] test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[model_call_limit] (79 ms)
[passed] test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[token_limit] (82 ms)
[passed] test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[time_limit] (83 ms)
[passed] test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[tool_call_limit] (85 ms)
[passed] test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[model_or_schema_error] (85 ms)
[passed] test_finding_resolution_finalize::test_local_evaluation_error_still_finalizes_later_findings (118 ms)
[passed] test_finding_resolution_finalize::test_empty_request_has_valid_empty_final_result (83 ms)
[passed] test_finding_resolution_finalize::test_finalization_retains_only_current_finding_citations (111 ms)
[passed] test_finding_resolution_finalize::test_missing_evaluation_retains_verifiable_source_without_deciding_resolution (113 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_investigation.py

[passed] test_finding_resolution_investigation::test_direct_close_records_a_limitation_without_unnecessary_queries (107 ms)
[passed] test_finding_resolution_investigation::test_full_investigation_flow_and_visible_evidence[json] (104 ms)
[passed] test_finding_resolution_investigation::test_full_investigation_flow_and_visible_evidence[structured] (112 ms)
[passed] test_finding_resolution_investigation::test_repeated_query_reuses_current_finding_cache_and_provenance (101 ms)
[passed] test_finding_resolution_investigation::test_missing_original_path_can_be_located_by_repository_search (121 ms)
[passed] test_finding_resolution_investigation::test_evidence_and_history_are_isolated_across_findings (117 ms)
[passed] test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[historical] (105 ms)
[passed] test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[unknown] (95 ms)
[passed] test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[missing_source] (95 ms)
[passed] test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[status] (96 ms)
[passed] test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[invalid_tool] (94 ms)
[passed] test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[iterations] (97 ms)
[passed] test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[tools] (103 ms)
[passed] test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[calls] (106 ms)
[passed] test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[no_progress] (103 ms)
[passed] test_finding_resolution_investigation::test_token_admission_after_retrieval_preserves_evidence (92 ms)
[passed] test_finding_resolution_investigation::test_other_finding_evidence_cannot_be_cited (115 ms)
[passed] test_finding_resolution_investigation::test_access_error_is_returned_to_model_and_retained_without_a_verdict (98 ms)
[passed] test_finding_resolution_investigation::test_time_limit_after_retrieval_keeps_collected_source (103 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_patch_suite.py

[passed] test_finding_resolution_patch_suite::test_isolated_patches_immediate_progress_reports_and_metadata (158 ms)
[passed] test_finding_resolution_patch_suite::test_patch_and_agent_errors_are_distinct_and_do_not_stop_later_scenarios (187 ms)
[passed] test_finding_resolution_patch_suite::test_validation_error_is_separate_from_status_matches (26 ms)
[passed] test_finding_resolution_patch_suite::test_selection_always_includes_control_and_uses_suite_findings (15 ms)
[passed] test_finding_resolution_patch_suite::test_real_oracle_all_34_patches_preserve_metadata_without_rewriting (35 ms)
[passed] test_finding_resolution_patch_suite::test_reports_cannot_overwrite_original_fixture (12 ms)
[passed] test_finding_resolution_patch_suite::test_cli_selection_paths_and_exit_status[True-0] (10 ms)
[passed] test_finding_resolution_patch_suite::test_cli_selection_paths_and_exit_status[False-1] (10 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_recovery.py

[passed] test_finding_resolution_recovery::test_middle_finding_exhausts_retries_but_later_finding_is_processed[json] (142 ms)
[passed] test_finding_resolution_recovery::test_middle_finding_exhausts_retries_but_later_finding_is_processed[citation] (137 ms)
[passed] test_finding_resolution_recovery::test_call_limit_at_invalid_response_does_not_start_the_next_finding (139 ms)
[passed] test_finding_resolution_recovery::test_provider_failure_after_invalid_response_is_not_cleared (116 ms)
[passed] test_finding_resolution_recovery::test_cancellation_during_middle_finding_propagates (96 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_runner.py

[passed] test_finding_resolution_runner::test_default_fixture_loads_all_original_findings_without_changes (14 ms)
[passed] test_finding_resolution_runner::test_accepts_plain_findings_list_and_utf8_bom (10 ms)
[passed] test_finding_resolution_runner::test_readable_plan_shows_checks_criteria_and_pending_findings (11 ms)
[passed] test_finding_resolution_runner::test_readable_empty_input_is_not_reported_as_resolution (9 ms)
[passed] test_finding_resolution_runner::test_readable_investigation_shows_collected_source_not_a_resolution (12 ms)
[passed] test_finding_resolution_runner::test_readable_errors_identify_the_failed_phase[planificacion] (11 ms)
[passed] test_finding_resolution_runner::test_readable_errors_identify_the_failed_phase[investigacion] (12 ms)
[passed] test_finding_resolution_runner::test_readable_output_includes_structured_diagnostics_and_global_summary (11 ms)
[passed] test_finding_resolution_runner::test_readable_output_displays_individual_evaluation (11 ms)
[passed] test_finding_resolution_runner::test_runner_serializes_final_contract_and_preserves_diagnostics (122 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_scenarios.py

[passed] test_finding_resolution_scenarios::test_comparison_is_by_id_status_not_order_reason_or_exact_citations (119 ms)
[passed] test_finding_resolution_scenarios::test_comparison_validates_reason_and_local_current_citations_separately[blank_reason] (117 ms)
[passed] test_finding_resolution_scenarios::test_comparison_validates_reason_and_local_current_citations_separately[historical] (122 ms)
[passed] test_finding_resolution_scenarios::test_comparison_validates_reason_and_local_current_citations_separately[other_finding] (121 ms)
[failed] test_finding_resolution_scenarios::test_all_34_patches_and_control_run_independently_and_preserve_oracle (586 ms)
- error:  +    where {'C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-o20vhnzq\\repository'} = set(['C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-o20vhnzq\\repository'])
[passed] test_finding_resolution_scenarios::test_unknown_scenario_is_rejected_before_running (10 ms)
[passed] test_finding_resolution_scenarios::test_different_valid_evidence_lists_do_not_change_status_comparison (107 ms)

#### tests/units/agent-server/verification_suite/test_finding_resolution_source_ranges.py

[passed] test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments0-1] (98 ms)
[passed] test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments1-1] (101 ms)
[passed] test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments2-2] (103 ms)
[passed] test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments3-1] (103 ms)
[passed] test_finding_resolution_source_ranges::test_shared_tool_still_rejects_invalid_ranges_but_agent_recovers (100 ms)
[passed] test_finding_resolution_source_ranges::test_empty_source_range_error_uses_text_search_then_inspects_current_consumer (105 ms)
[passed] test_finding_resolution_source_ranges::test_recovery_respects_tool_budget_and_does_not_claim_absence (95 ms)
[passed] test_finding_resolution_source_ranges::test_repeated_oversized_requests_reuse_corrected_range_cache (108 ms)
[passed] test_finding_resolution_source_ranges::test_fallback_attempt_is_bounded_when_range_errors_persist (99 ms)

#### tests/units/agent-server/verification_suite/test_testability_hierarchy_controllability.py

[passed] test_testability_hierarchy_controllability::test_hierarchy_wires_manager_testability_and_test_controllability (266 ms)
[passed] test_testability_hierarchy_controllability::test_dispatch_forwards_documented_architecture_and_keeps_internal_objective (185 ms)

#### tests/units/agent-server/verification_suite/test_testability_hierarchy_isolation.py

[passed] test_testability_hierarchy_isolation::test_hierarchy_wires_manager_testability_and_test_isolation (250 ms)
[passed] test_testability_hierarchy_isolation::test_registered_testability_path_flow_through_real_registry (8 ms)

#### tests/units/agent-server/verification_suite/test_unified_verification_suite.py

[passed] test_unified_verification_suite::test_split_routes_by_subcharacteristic (7 ms)
[passed] test_unified_verification_suite::test_group_of_falls_back_to_criterion_id (7 ms)
[passed] test_unified_verification_suite::test_audit_input_adapter_preserves_probe_fields (7 ms)
[passed] test_unified_verification_suite::test_merge_assigns_groups_and_generators (544 ms)
[passed] test_unified_verification_suite::test_compose_flattens_categories_shares_identical_helpers_and_disambiguates_tests (63 ms)
[passed] test_unified_verification_suite::test_compose_rejects_conflicting_helper_paths (22 ms)
[passed] test_unified_verification_suite::test_merged_runner_supports_group_selection (3202 ms)
[passed] test_unified_verification_suite::test_validate_zip_supports_only_selection (1589 ms)
[passed] test_unified_verification_suite::test_endpoint_create_with_zero_findings_builds_empty_suite (45 ms)
[passed] test_unified_verification_suite::test_endpoint_create_runs_both_agents_and_merges (72 ms)

#### tests/units/agent-server/verification_suite/test_validate_test_isolation.py

[passed] test_validate_test_isolation::test_deterministic_checks_accept_grounded_finding (10 ms)
[passed] test_validate_test_isolation::test_deterministic_checks_reject_wrong_path (7 ms)
[passed] test_validate_test_isolation::test_violates_control_uses_components_and_evidence (8 ms)
[passed] test_validate_test_isolation::test_is_complete_rejects_inconclusive_and_provider_errors (7 ms)
[passed] test_validate_test_isolation::test_cohen_kappa_perfect_and_disagreeing (8 ms)
[passed] test_validate_test_isolation::test_normalize_defects_accepts_list_evidence (7 ms)
[passed] test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override0-True-None] (7 ms)
[passed] test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override1-False-invalid_structured_response] (8 ms)
[passed] test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override2-False-None] (8 ms)
[passed] test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override3-False-unverifiable_quote] (8 ms)
[passed] test_validate_test_isolation::test_provider_failure_abstains_instead_of_rejecting (7 ms)
[passed] test_validate_test_isolation::test_semantic_aggregate_excludes_unjudged_runs (8 ms)
[passed] test_validate_test_isolation::test_human_review_requires_explicit_opt_in (8 ms)

#### tests/units/agent-server/verification_suite/test_verification_classification.py

[passed] test_verification_classification::test_classifier_assigns_one_category_per_generated_file (10 ms)
[passed] test_verification_classification::test_classification_without_model_is_explicitly_unclassified (10 ms)
[passed] test_verification_classification::test_category_registry_is_valid_and_extensible (7 ms)

#### tests/units/agent-server/verification_suite/test_verification_model_configuration.py

[passed] test_verification_model_configuration::test_explicit_access_never_reads_development_files[finding_test_generation-ProviderFindingLLMClient-FindingTestConfig] (11 ms)
[passed] test_verification_model_configuration::test_explicit_access_never_reads_development_files[testability_probe-ProviderProbeLLMClient-TestabilityProbeConfig] (7 ms)
[passed] test_verification_model_configuration::test_runner_defaults_still_use_dummy_and_environment_key[finding_test_generation-ProviderFindingLLMClient-FindingTestConfig] (9 ms)
[passed] test_verification_model_configuration::test_runner_defaults_still_use_dummy_and_environment_key[testability_probe-ProviderProbeLLMClient-TestabilityProbeConfig] (9 ms)
[passed] test_verification_model_configuration::test_generation_requires_configuration_but_execution_is_model_free (8 ms)
[passed] test_verification_model_configuration::test_probe_keeps_oracle_contract_in_system_role_and_accounts_for_usage (8 ms)
[passed] test_verification_model_configuration::test_suite_composition_supplies_production_access_to_each_generator[finding_test_generation-ProviderFindingLLMClient-_run_finding_test_generation] (9 ms)
[passed] test_verification_model_configuration::test_suite_composition_supplies_production_access_to_each_generator[testability_probe-ProviderProbeLLMClient-_run_probe] (10 ms)
[passed] test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[google-google_genai-None] (8 ms)
[passed] test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[OpenAI-openai-None] (7 ms)
[passed] test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[openrouter-openai-https://openrouter.ai/api/v1] (7 ms)
[passed] test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[groq-openai-https://api.groq.com/openai/v1] (7 ms)
[passed] test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[anthropic-anthropic-None] (8 ms)

#### tests/units/agent-server/verification_suite/test_verification_suite_http.py

[failed] test_verification_suite_http::test_verification_suite_http_lifecycle (190 ms)
- error:  +  where 500 = <Response [500 Internal Server Error]>.status_code
[passed] test_verification_suite_http::test_verification_suite_requires_llm_config_or_explicit_none (188 ms)

#### tests/units/agent-server/verification_suite/test_verification_suite_recovery.py

[passed] test_verification_suite_recovery::test_create_publishes_attempt_identity_without_running_repository (34 ms)

#### tests/units/agent-server/verification_suite/test_verification_suite_tracing.py

[passed] test_verification_suite_tracing::test_create_spans_wrap_both_generator_coroutines (66 ms)
[passed] test_verification_suite_tracing::test_no_key_returns_coroutine_result_without_wrapping (12 ms)

## Notas

- `history/` guarda los resúmenes de las últimas corridas y sus logs comprimidos.
