# Informe de tests de integración — Veraud

Generado: 2026-12-13T13:35:12.061Z

Ejecución de la suite de integración `agent-server` desde `tests/integration/agent-server/`, con el resultado de cada test.

## Índice

- [Cómo se ejecutaron los tests](#como-se-ejecutaron-los-tests)
- [Resultado de la corrida](#resultado-de-la-corrida)
  - [Captura de la corrida](#captura-de-la-corrida)
- [Detalle de la suite: agent-server](#detalle-de-la-suite-agent-server)
  - [Por categoría](#por-categoria)
  - [Fallos: 1](#fallos-1)
- [Inventario de tests](#inventario-de-tests)
  - [Fuentes de los tests](#fuentes-de-los-tests)
  - [Inventario: agent-server](#inventario-agent-server)
    - [http (2 archivos · 4 tests)](#http-2-archivos-4-tests)
      - [http/test_audit_artifacts_http.py](#http-testauditartifactshttp-py)
      - [http/test_http_trace_middleware.py](#http-testhttptracemiddleware-py)
    - [pipeline (3 archivos · 52 tests)](#pipeline-3-archivos-52-tests)
      - [pipeline/test_functional_quality_audit.py](#pipeline-testfunctionalqualityaudit-py)
      - [pipeline/test_maintainability_v2_integration.py](#pipeline-testmaintainabilityv2integration-py)
      - [pipeline/test_quality_audit_pipeline.py](#pipeline-testqualityauditpipeline-py)
    - [project_analysis (1 archivos · 2 tests)](#projectanalysis-1-archivos-2-tests)
      - [project_analysis/test_graphify_integration.py](#projectanalysis-testgraphifyintegration-py)
    - [reporting (1 archivos · 36 tests)](#reporting-1-archivos-36-tests)
      - [reporting/test_audits.py](#reporting-testaudits-py)
    - [verification_suite (1 archivos · 2 tests)](#verificationsuite-1-archivos-2-tests)
      - [verification_suite/test_verification_suite_http.py](#verificationsuite-testverificationsuitehttp-py)

## Cómo se ejecutaron los tests

La suite se ejecuta con `tests/integration/agent-server/run.cmd`, que puede lanzarse desde cualquier carpeta:

`agent-server/run.cmd → runner/bootstrap.ps1 → run-and-report.mjs → run-integration-tests.mjs → agent-server.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.

1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.
2) **Ejecución.** `run-integration-tests.mjs` corre el comando `uv run --directory agent-server python -m pytest ../tests/integration/agent-server --junitxml=tests/integration/agent-server/agent-server.junit.xml -q` desde el directorio de la app, con la salida visible en terminal. El resultado queda en tres archivos: `agent-server.log` (salida), `agent-server.junit.xml` (crudo) y `agent-server.json` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). Antes de sobrescribir, la corrida anterior se archiva en `history/`.
3) **Informe.** `build-report.mjs` lee `agent-server.json` y genera este documento en Markdown y PDF (Chromium).
4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow` sin enfocarla ni minimizarla. Guarda `agent-server-screenshot.png` y su `agent-server-metadata.json` (con el código de salida de la captura), y cierra la ventana.
5) **Verificación y cierre.** Se comprueban enlaces, conteos contra el crudo y limpieza de artefactos. El código de salida del `run.cmd` refleja la orquestación; en esta corrida la suite terminó con código 1.

## Resultado de la corrida

**96 tests · 94 passed (97.9 %) · 1 failed · 1 skipped.**

Los fallos se detallan por aplicación. Versión imprimible: [integration-tests-report.pdf](./integration-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| agent-server | 96 | 94 | 1 | 1 | 48.7 | [agent-server.log](./agent-server.log) | [agent-server.json](./agent-server.json) |

### Captura de la corrida

Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Captura de la corrida en Windows Terminal](./agent-server-screenshot.png)

| app | captura final | metadatos |
| --- | --- | --- |
| agent-server | [agent-server-screenshot.png](./agent-server-screenshot.png) | [agent-server-metadata.json](./agent-server-metadata.json) |

## Detalle de la suite: agent-server

Comando: `uv run --directory agent-server python -m pytest ../tests/integration/agent-server --junitxml=tests/integration/agent-server/agent-server.junit.xml -q`

Captura de consola: [agent-server.log](./agent-server.log) · Resultado crudo: [agent-server.junit.xml](./agent-server.junit.xml)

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
| test_verification_suite_http::test_verification_suite_http_lifecycle | verification_suite | 184 |  +  where 500 = <Response [500 Internal Server Error]>.status_code |

## Inventario de tests

Fecha: 2026-12-13T13:35:12.010Z

Resultados: `{passed: 94, failed: 1, skipped: 1, total: 96}`

Descripciones catalogadas: 96/96

Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.

### Fuentes de los tests

- Resultados por test: [agent-server.json](./agent-server.json) — 96 tests, generado el 2026-12-13T13:35:12.010Z.
- Captura de terminal: [agent-server.log](./agent-server.log)
- Resultado crudo del runner: [agent-server.junit.xml](./agent-server.junit.xml) — 96 casos.
- Captura real de Windows Terminal: [agent-server-screenshot.png](./agent-server-screenshot.png) · [agent-server-metadata.json](./agent-server-metadata.json)

### Inventario: agent-server

#### http (2 archivos · 4 tests)

##### http/test_audit_artifacts_http.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audit_artifacts_http::test_published_artifacts_roundtrip_over_http_and_enforce_integrity | 415 | Verifies that published report, DOCX and manifest round-trip over HTTP with matching sizes and sections, and corrupted or unknown runs return 404. |

##### http/test_http_trace_middleware.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_http_trace_middleware::test_middleware_traces_a_successful_request | 80 | Verifies that a successful request with trace headers echoes the trace ID and writes started/completed NDJSON envelopes with status 200. |
| **passed** | test_http_trace_middleware::test_middleware_marks_4xx_as_error_with_status_code | 16 | Verifies that a 404 response is traced as an error completed envelope with errorCode http_404 and HTTP status 404. |
| **passed** | test_http_trace_middleware::test_requests_without_trace_headers_leave_no_trace_files | 12 | Verifies that a request without trace headers succeeds without creating trace files. |

#### pipeline (3 archivos · 52 tests)

##### pipeline/test_functional_quality_audit.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_quality_audit::test_impossible_output_is_rejected_before_accepting_an_audit[category] | 4 | Verifies that an impossible max_output_tokens from individual or category defaults is rejected before the audit is accepted. |
| **passed** | test_functional_quality_audit::test_impossible_output_is_rejected_before_accepting_an_audit[individual] | 5 | Verifies that an impossible max_output_tokens from individual or category defaults is rejected before the audit is accepted. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes0] | 945 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes1] | 855 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes2] | 931 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-False-attributes3] | 967 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes0] | 906 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes1] | 898 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes2] | 956 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[None-True-attributes3] | 950 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes0] | 857 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes1] | 885 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes2] | 933 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-False-attributes3] | 949 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes0] | 862 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes1] | 893 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes2] | 952 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_attribute_runs_in_shared_quality_pipeline_with_live_receipts_and_portable_reports[24000-True-attributes3] | 974 | Verifies that functional adequacy runs in the shared quality pipeline with live phase receipts, portable JSON/DOCX reports, and no leaked secrets. |
| **passed** | test_functional_quality_audit::test_functional_requirements_are_validated_before_audit_execution[requirements0] | 3 | Verifies that duplicate requirement IDs and blank descriptions are rejected before audit execution. |
| **passed** | test_functional_quality_audit::test_functional_requirements_are_validated_before_audit_execution[requirements1] | 3 | Verifies that duplicate requirement IDs and blank descriptions are rejected before audit execution. |
| **passed** | test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[False-None] | 1343 | Verifies that exploratory functional analysis reuses one snapshot, publishes identical agent output without model calls, with findings and evidence. |
| **passed** | test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[False-requirements1] | 1310 | Verifies that exploratory functional analysis reuses one snapshot, publishes identical agent output without model calls, with findings and evidence. |
| **passed** | test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[True-None] | 1414 | Verifies that exploratory functional analysis reuses one snapshot, publishes identical agent output without model calls, with findings and evidence. |
| **passed** | test_functional_quality_audit::test_exploration_reuses_snapshot_and_publishes_identical_agent_output_without_functional_model[True-requirements1] | 1393 | Verifies that exploratory functional analysis reuses one snapshot, publishes identical agent output without model calls, with findings and evidence. |
| **passed** | test_functional_quality_audit::test_exploration_with_unverified_classifications_does_not_degrade_status | 1328 | Verifies that exploratory classifications returning unverified do not degrade status, with limitations noted and findings left unreviewed. |
| **passed** | test_functional_quality_audit::test_exploration_without_source_retains_uncertainty_in_audit_status | 710 | Verifies that exploration without source files stays partial with incomplete evidence and empty capabilities, without creating a model. |

##### pipeline/test_maintainability_v2_integration.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_v2_integration::test_quality_pipeline_executes_only_v2_and_returns_portable_unreviewed_findings | 1533 | Verifies that the quality pipeline runs only V2 maintainability agents and returns portable reports with unreviewed findings and completed receipts. |
| **passed** | test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection0] | 2 | Verifies that legacy, empty, or unknown maintainability selections are rejected in parse_input before execution. |
| **passed** | test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection1] | 3 | Verifies that legacy, empty, or unknown maintainability selections are rejected in parse_input before execution. |
| **passed** | test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection2] | 3 | Verifies that legacy, empty, or unknown maintainability selections are rejected in parse_input before execution. |
| **passed** | test_maintainability_v2_integration::test_pipeline_rejects_legacy_or_empty_selections_before_execution[selection3] | 3 | Verifies that legacy, empty, or unknown maintainability selections are rejected in parse_input before execution. |
| **passed** | test_maintainability_v2_integration::test_v2_child_without_output_remains_visible_in_web_diagnostics | 2 | Verifies that a failed V2 child without output appears in web execution diagnostics with its invocation, agent, and failed status. |

##### pipeline/test_quality_audit_pipeline.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_quality_audit_pipeline::test_pipeline_preserves_partial_audit_and_returns_the_existing_report_and_docx[False] | 715 | Verifies that a partial maintainability audit still returns matching report.json and report.docx artifacts, trace events, and no leaked key. |
| **passed** | test_quality_audit_pipeline::test_pipeline_preserves_partial_audit_and_returns_the_existing_report_and_docx[True] | 745 | Verifies that a partial maintainability audit still returns matching report.json and report.docx artifacts, trace events, and no leaked key. |
| **passed** | test_quality_audit_pipeline::test_security_pipeline_resolves_its_own_stage_and_returns_portable_artifacts | 761 | Verifies that the security pipeline resolves its own stage config and returns completed portable artifacts without leaking the security key. |
| **passed** | test_quality_audit_pipeline::test_joint_pipeline_applies_common_and_security_overrides_to_the_real_toolsets | 796 | Verifies that common defaults and security overrides reach the real maintainability and security toolsets with their effective limits enforced. |
| **passed** | test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[None] | 966 | Verifies that joint maintainability and security audits share snapshot, run ID, budget and report while isolating attribute failures. |
| **passed** | test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[maintainability] | 983 | Verifies that joint maintainability and security audits share snapshot, run ID, budget and report while isolating attribute failures. |
| **passed** | test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[security] | 792 | Verifies that joint maintainability and security audits share snapshot, run ID, budget and report while isolating attribute failures. |
| **passed** | test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[security_timeout] | 985 | Verifies that joint maintainability and security audits share snapshot, run ID, budget and report while isolating attribute failures. |
| **passed** | test_quality_audit_pipeline::test_joint_audit_shares_snapshot_run_and_report_and_isolates_failures[shared_token_limit] | 929 | Verifies that joint maintainability and security audits share snapshot, run ID, budget and report while isolating attribute failures. |
| **passed** | test_quality_audit_pipeline::test_pipeline_reports_the_run_id_before_the_audit_finishes | 678 | Verifies that the pipeline reports the run ID to callbacks while the audit is still running, before completion. |
| **passed** | test_quality_audit_pipeline::test_failed_pipeline_cancels_its_audit_and_leaves_the_service_open | 1188 | Verifies that a timed-out pipeline raises TimeoutError, cancels its audit, and leaves the audit service open. |
| **passed** | test_quality_audit_pipeline::test_direct_audit_rejects_incomplete_agent_models_before_scheduling | 13 | Verifies that a direct audit with incomplete agent model configs returns 422 without scheduling tasks or calling the model factory. |
| **passed** | test_quality_audit_pipeline::test_direct_audit_resolves_distinct_models_and_closes_all_clients | 104 | Verifies that a direct audit resolves distinct per-agent models, completes, and closes every sync and async client once. |
| **passed** | test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes0] | 3 | Verifies that empty, unsupported, or duplicate quality attributes are rejected by parse_input. |
| **passed** | test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes1] | 3 | Verifies that empty, unsupported, or duplicate quality attributes are rejected by parse_input. |
| **passed** | test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes2] | 2 | Verifies that empty, unsupported, or duplicate quality attributes are rejected by parse_input. |
| **passed** | test_quality_audit_pipeline::test_unimplemented_or_duplicate_attributes_are_rejected[attributes3] | 2 | Verifies that empty, unsupported, or duplicate quality attributes are rejected by parse_input. |
| **passed** | test_quality_audit_pipeline::test_changed_revision_is_rejected_before_spending_model_calls | 78 | Verifies that a mismatched commit revision is rejected before the AuditService factory or model calls run. |
| **passed** | test_quality_audit_pipeline::test_git_verification_failure_is_controlled_before_audit_start[failure0-timed out] | 5 | Verifies that git timeout or failure to start is converted to InvalidConfigError before the audit service starts. |
| **passed** | test_quality_audit_pipeline::test_git_verification_failure_is_controlled_before_audit_start[failure1-could not start] | 6 | Verifies that git timeout or failure to start is converted to InvalidConfigError before the audit service starts. |

#### project_analysis (1 archivos · 2 tests)

##### project_analysis/test_graphify_integration.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_graphify_integration::test_extract_python_and_typescript_modules_symbols_and_relationships | 1575 | Verifies that Graphify extraction finds Python and TypeScript modules, classes, functions and contains/inherits/calls relationships without modifying sources. |
| **skipped** | test_graphify_integration::test_extract_real_veraud_repository | 0 | Verifies that Graphify analyzes the pinned real Veraud checkout, finds known call relations, and leaves the repository clean. Error: sin motivo registrado |

#### reporting (1 archivos · 36 tests)

##### reporting/test_audits.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audits::test_http_cancellation_retains_evidence_and_does_not_cancel_sibling | 154 | Verifies that HTTP cancellation returns 202, retains prior evidence, is idempotent, 404s for missing runs, and keeps a sibling audit running. |
| **passed** | test_audits::test_cancellation_before_first_task_turn_prevents_repository_and_model_work | 376 | Verifies that cancelling before the first task turn prevents repository analysis and model factory use, leaving no tasks or cancellations. |
| **passed** | test_audits::test_late_work_stays_cancelling_and_cannot_start_new_stages | 111 | Verifies that late work stopping after cancellation stays cancelling, cannot start new stages, and finishes cancelled with evidence retained. |
| **passed** | test_audits::test_http_starts_without_waiting_and_manager_uses_the_server_blackboard | 92 | Verifies that POST /api/audits returns 202 queued immediately and the manager runs on the server blackboard with matching run and invocation IDs. |
| **passed** | test_audits::test_absolute_audit_deadline_expires_even_while_all_work_is_waiting_for_quota | 227 | Verifies that the absolute wall-time deadline fails an audit waiting for quota, recording the timeout error while retaining evidence. |
| **passed** | test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[partial-partial] | 82 | Verifies that partial, failed, and raised-error outcomes are recorded with sanitized error details and both model clients closed. |
| **passed** | test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[failed-failed] | 72 | Verifies that partial, failed, and raised-error outcomes are recorded with sanitized error details and both model clients closed. |
| **passed** | test_audits::test_terminal_results_and_errors_are_recorded_and_clients_closed[error-failed] | 71 | Verifies that partial, failed, and raised-error outcomes are recorded with sanitized error details and both model clients closed. |
| **passed** | test_audits::test_legacy_scope_is_rejected_before_provider_calls | 15 | Verifies that a legacy unsupported request dimension is rejected with 422 before provider calls or scheduling. |
| **passed** | test_audits::test_shutdown_cancels_running_audits_before_releasing_blackboard | 79 | Verifies that shutdown cancels a running quota-waiting audit before releasing the blackboard-bound audit service. |
| **passed** | test_audits::test_timeout_is_recorded_and_releases_clients | 1021 | Verifies that an audit timeout is recorded as failed with execution_timeout detail and the async model client is closed. |
| **passed** | test_audits::test_audit_stays_running_during_quota_wait_and_resumes_after_timeout_duration | 1308 | Verifies that an audit stays running during a provider quota wait beyond its timeout and completes with waiting cleared after resuming. |
| **passed** | test_audits::test_rejects_invalid_paths_and_configuration_before_scheduling | 31 | Verifies that invalid paths, missing repository, zero timeout, and invalid model config return 422 without scheduling. |
| **passed** | test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides0] | 83 | Verifies that V2 call_limits overrides below V1 hierarchy minimums are accepted with 202 and run to completion. |
| **passed** | test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides1] | 81 | Verifies that V2 call_limits overrides below V1 hierarchy minimums are accepted with 202 and run to completion. |
| **passed** | test_audits::test_v2_accepts_limits_without_v1_full_hierarchy_minimums[overrides2] | 77 | Verifies that V2 call_limits overrides below V1 hierarchy minimums are accepted with 202 and run to completion. |
| **passed** | test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[False-None] | 83 | Verifies that common agent defaults propagate through manager, coordinators and investigators to the repository token budget. |
| **passed** | test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[False-3000000] | 83 | Verifies that common agent defaults propagate through manager, coordinators and investigators to the repository token budget. |
| **passed** | test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[True-None] | 105 | Verifies that common agent defaults propagate through manager, coordinators and investigators to the repository token budget. |
| **passed** | test_audits::test_common_developer_defaults_reach_the_full_hierarchy_and_repository_budget[True-3000000] | 83 | Verifies that common agent defaults propagate through manager, coordinators and investigators to the repository token budget. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults0] | 16 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults1] | 13 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults2] | 12 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults3] | 12 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults4] | 12 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults5] | 12 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults6] | 12 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults7] | 12 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults8] | 14 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_or_unapproved_defaults_do_not_schedule_tasks[defaults9] | 13 | Verifies that invalid or unapproved agent defaults return 422 without scheduling tasks or building a model. |
| **passed** | test_audits::test_invalid_global_token_cap_is_rejected_before_scheduling | 12 | Verifies that a zero global audit token cap is rejected with 422 before scheduling or model creation. |
| **passed** | test_audits::test_partial_defaults_preserve_agent_specific_values | 4 | Verifies that partial audit defaults change only specified fields across nested configs and empty defaults leave configs unchanged. |
| **passed** | test_audits::test_shutdown_cancels_audit_that_has_not_started_yet | 6 | Verifies that shutdown cancels a queued audit that never started, leaving no tasks and never building a model. |
| **passed** | test_audits::test_status_includes_live_records_and_preserves_them_after_completion_or_failure[False] | 189 | Verifies that live status includes own-run evidence, findings and assessments and preserves them after completion or failure. |
| **passed** | test_audits::test_status_includes_live_records_and_preserves_them_after_completion_or_failure[True] | 196 | Verifies that live status includes own-run evidence, findings and assessments and preserves them after completion or failure. |
| **passed** | test_audits::test_shutdown_waits_for_cleanup_of_a_completed_audit | 66 | Verifies that shutdown waits for async client cleanup of an already completed audit before finishing. |

#### verification_suite (1 archivos · 2 tests)

##### verification_suite/test_verification_suite_http.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **failed** | test_verification_suite_http::test_verification_suite_http_lifecycle | 184 | Verifies that the verification-suite HTTP lifecycle creates both generators, persists the summary, and downloads a merged ZIP manifest. Error:  +  where 500 = <Response [500 Internal Server Error]>.status_code |
| **passed** | test_verification_suite_http::test_verification_suite_requires_llm_config_or_explicit_none | 209 | Verifies that verification-suite creation rejects a non-'none' provider string with 422, requiring explicit none. |

