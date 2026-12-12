# Informe de tests unitarios — Veraud

Generado: 2026-12-12T22:10:18.937Z

Ejecución de la suite unitaria `agent-server` desde `tests/units/agent-server/`, con el resultado de cada test.

## Índice

- [Cómo se ejecutaron los tests](#como-se-ejecutaron-los-tests)
- [Resultado de la corrida](#resultado-de-la-corrida)
  - [Captura de la corrida](#captura-de-la-corrida)
- [Detalle de la suite: agent-server](#detalle-de-la-suite-agent-server)
  - [Por categoría](#por-categoria)
  - [Fallos: 40](#fallos-40)
- [Inventario de tests](#inventario-de-tests)
  - [Fuentes de los tests](#fuentes-de-los-tests)
  - [Inventario: agent-server](#inventario-agent-server)
    - [architecture (27 archivos · 510 tests)](#architecture-27-archivos-510-tests)
      - [architecture/test_architecture.py](#architecture-testarchitecture-py)
      - [architecture/test_architecture_boundary_citations.py](#architecture-testarchitectureboundarycitations-py)
      - [architecture/test_architecture_boundary_doc_driven_input.py](#architecture-testarchitectureboundarydocdriveninput-py)
      - [architecture/test_architecture_boundary_doc_driven_investigation.py](#architecture-testarchitectureboundarydocdriveninvestigation-py)
      - [architecture/test_architecture_boundary_doc_driven_planning.py](#architecture-testarchitectureboundarydocdrivenplanning-py)
      - [architecture/test_architecture_boundary_doc_driven_synthesis.py](#architecture-testarchitectureboundarydocdrivensynthesis-py)
      - [architecture/test_architecture_boundary_doc_driven_tokens.py](#architecture-testarchitectureboundarydocdriventokens-py)
      - [architecture/test_architecture_boundary_doc_driven_verification.py](#architecture-testarchitectureboundarydocdrivenverification-py)
      - [architecture/test_architecture_boundary_investigation.py](#architecture-testarchitectureboundaryinvestigation-py)
      - [architecture/test_architecture_boundary_planning.py](#architecture-testarchitectureboundaryplanning-py)
      - [architecture/test_architecture_boundary_reasoning.py](#architecture-testarchitectureboundaryreasoning-py)
      - [architecture/test_architecture_boundary_runner.py](#architecture-testarchitectureboundaryrunner-py)
      - [architecture/test_architecture_boundary_synthesis.py](#architecture-testarchitectureboundarysynthesis-py)
      - [architecture/test_architecture_context_agent.py](#architecture-testarchitecturecontextagent-py)
      - [architecture/test_architecture_context_discovery.py](#architecture-testarchitecturecontextdiscovery-py)
      - [architecture/test_architecture_context_extraction.py](#architecture-testarchitecturecontextextraction-py)
      - [architecture/test_architecture_context_extraction_evaluation.py](#architecture-testarchitecturecontextextractionevaluation-py)
      - [architecture/test_architecture_context_finalization.py](#architecture-testarchitecturecontextfinalization-py)
      - [architecture/test_architecture_context_observability.py](#architecture-testarchitecturecontextobservability-py)
      - [architecture/test_architecture_context_planning.py](#architecture-testarchitecturecontextplanning-py)
      - [architecture/test_architecture_context_retrieval.py](#architecture-testarchitecturecontextretrieval-py)
      - [architecture/test_architecture_context_runner.py](#architecture-testarchitecturecontextrunner-py)
      - [architecture/test_architecture_coverage.py](#architecture-testarchitecturecoverage-py)
      - [architecture/test_architecture_discovery.py](#architecture-testarchitecturediscovery-py)
      - [architecture/test_diagram.py](#architecture-testdiagram-py)
      - [architecture/test_project_architecture_definition.py](#architecture-testprojectarchitecturedefinition-py)
      - [architecture/test_relationship_coverage.py](#architecture-testrelationshipcoverage-py)
    - [agent-server-uncategorized (1 archivos · 19 tests)](#agent-server-uncategorized-1-archivos-19-tests)
      - [(sin archivo)](#sin-archivo)
    - [configuration (14 archivos · 105 tests)](#configuration-14-archivos-105-tests)
      - [configuration/test_agent_catalog.py](#configuration-testagentcatalog-py)
      - [configuration/test_agent_execution_observer.py](#configuration-testagentexecutionobserver-py)
      - [configuration/test_audit_configuration.py](#configuration-testauditconfiguration-py)
      - [configuration/test_chat_model.py](#configuration-testchatmodel-py)
      - [configuration/test_cli.py](#configuration-testcli-py)
      - [configuration/test_functional_audit_configuration.py](#configuration-testfunctionalauditconfiguration-py)
      - [configuration/test_global_provider_quotas.py](#configuration-testglobalproviderquotas-py)
      - [configuration/test_groq_model.py](#configuration-testgroqmodel-py)
      - [configuration/test_model_access.py](#configuration-testmodelaccess-py)
      - [configuration/test_node_verification.py](#configuration-testnodeverification-py)
      - [configuration/test_process.py](#configuration-testprocess-py)
      - [configuration/test_token_budget_policy.py](#configuration-testtokenbudgetpolicy-py)
      - [configuration/test_usage_callbacks.py](#configuration-testusagecallbacks-py)
      - [configuration/test_workspace_root.py](#configuration-testworkspaceroot-py)
    - [http (3 archivos · 25 tests)](#http-3-archivos-25-tests)
      - [http/test_app_lifespan.py](#http-testapplifespan-py)
      - [http/test_openapi_contracts.py](#http-testopenapicontracts-py)
      - [http/test_web.py](#http-testweb-py)
    - [pipeline (37 archivos · 426 tests)](#pipeline-37-archivos-426-tests)
      - [pipeline/test_abstraction_candidate_repair.py](#pipeline-testabstractioncandidaterepair-py)
      - [pipeline/test_abstraction_doc_driven_investigation.py](#pipeline-testabstractiondocdriveninvestigation-py)
      - [pipeline/test_abstraction_doc_driven_investigation_multifindings.py](#pipeline-testabstractiondocdriveninvestigationmultifindings-py)
      - [pipeline/test_abstraction_doc_driven_planning.py](#pipeline-testabstractiondocdrivenplanning-py)
      - [pipeline/test_abstraction_doc_driven_retry.py](#pipeline-testabstractiondocdrivenretry-py)
      - [pipeline/test_abstraction_doc_driven_shell.py](#pipeline-testabstractiondocdrivenshell-py)
      - [pipeline/test_abstraction_documentary.py](#pipeline-testabstractiondocumentary-py)
      - [pipeline/test_abstraction_evidence_sufficiency.py](#pipeline-testabstractionevidencesufficiency-py)
      - [pipeline/test_abstraction_plan_salvage.py](#pipeline-testabstractionplansalvage-py)
      - [pipeline/test_abstraction_planning_affinity.py](#pipeline-testabstractionplanningaffinity-py)
      - [pipeline/test_execution_error_details.py](#pipeline-testexecutionerrordetails-py)
      - [pipeline/test_execution_events.py](#pipeline-testexecutionevents-py)
      - [pipeline/test_execution_failures.py](#pipeline-testexecutionfailures-py)
      - [pipeline/test_functional_adequacy.py](#pipeline-testfunctionaladequacy-py)
      - [pipeline/test_functional_adequacy_characterization.py](#pipeline-testfunctionaladequacycharacterization-py)
      - [pipeline/test_functional_adequacy_document_references.py](#pipeline-testfunctionaladequacydocumentreferences-py)
      - [pipeline/test_functional_adequacy_exploratory.py](#pipeline-testfunctionaladequacyexploratory-py)
      - [pipeline/test_functional_adequacy_integration.py](#pipeline-testfunctionaladequacyintegration-py)
      - [pipeline/test_functional_adequacy_pipeline.py](#pipeline-testfunctionaladequacypipeline-py)
      - [pipeline/test_functional_adequacy_repository_adapter.py](#pipeline-testfunctionaladequacyrepositoryadapter-py)
      - [pipeline/test_generic_pipeline_service.py](#pipeline-testgenericpipelineservice-py)
      - [pipeline/test_investigation_tracing.py](#pipeline-testinvestigationtracing-py)
      - [pipeline/test_maintainability_context_input.py](#pipeline-testmaintainabilitycontextinput-py)
      - [pipeline/test_maintainability_context_propagation.py](#pipeline-testmaintainabilitycontextpropagation-py)
      - [pipeline/test_maintainability_selection.py](#pipeline-testmaintainabilityselection-py)
      - [pipeline/test_maintainability_v2_delegation.py](#pipeline-testmaintainabilityv2delegation-py)
      - [pipeline/test_maintainability_v2_finalization.py](#pipeline-testmaintainabilityv2finalization-py)
      - [pipeline/test_maintainability_v2_plan_audit.py](#pipeline-testmaintainabilityv2planaudit-py)
      - [pipeline/test_maintainability_v2_runner.py](#pipeline-testmaintainabilityv2runner-py)
      - [pipeline/test_maintainability_v2_selection_enforcement.py](#pipeline-testmaintainabilityv2selectionenforcement-py)
      - [pipeline/test_maintainability_versions.py](#pipeline-testmaintainabilityversions-py)
      - [pipeline/test_modularity_v2_execution.py](#pipeline-testmodularityv2execution-py)
      - [pipeline/test_modularity_v2_hierarchy.py](#pipeline-testmodularityv2hierarchy-py)
      - [pipeline/test_modularity_v2_plan_assessment.py](#pipeline-testmodularityv2planassessment-py)
      - [pipeline/test_pipeline_ports.py](#pipeline-testpipelineports-py)
      - [pipeline/test_response_healing.py](#pipeline-testresponsehealing-py)
      - [pipeline/test_reusability_v2_coordinator.py](#pipeline-testreusabilityv2coordinator-py)
    - [project-analysis (11 archivos · 122 tests)](#project-analysis-11-archivos-122-tests)
      - [project_analysis/test_document_indexing.py](#projectanalysis-testdocumentindexing-py)
      - [project_analysis/test_document_indexing_cli.py](#projectanalysis-testdocumentindexingcli-py)
      - [project_analysis/test_graph_extraction.py](#projectanalysis-testgraphextraction-py)
      - [project_analysis/test_graphify.py](#projectanalysis-testgraphify-py)
      - [project_analysis/test_orientation.py](#projectanalysis-testorientation-py)
      - [project_analysis/test_project_analysis_exports.py](#projectanalysis-testprojectanalysisexports-py)
      - [project_analysis/test_project_pipeline.py](#projectanalysis-testprojectpipeline-py)
      - [project_analysis/test_repository_structure.py](#projectanalysis-testrepositorystructure-py)
      - [project_analysis/test_semantic_cases.py](#projectanalysis-testsemanticcases-py)
      - [project_analysis/test_semantic_runner.py](#projectanalysis-testsemanticrunner-py)
      - [project_analysis/test_semantic_validation.py](#projectanalysis-testsemanticvalidation-py)
    - [reporting (9 archivos · 78 tests)](#reporting-9-archivos-78-tests)
      - [reporting/test_audit_diagnostics.py](#reporting-testauditdiagnostics-py)
      - [reporting/test_audit_report.py](#reporting-testauditreport-py)
      - [reporting/test_audit_report_docx.py](#reporting-testauditreportdocx-py)
      - [reporting/test_audit_report_interpretation.py](#reporting-testauditreportinterpretation-py)
      - [reporting/test_audit_snapshot_reports.py](#reporting-testauditsnapshotreports-py)
      - [reporting/test_blackboard_injection.py](#reporting-testblackboardinjection-py)
      - [reporting/test_blackboard_publication.py](#reporting-testblackboardpublication-py)
      - [reporting/test_invocation_reporting.py](#reporting-testinvocationreporting-py)
      - [reporting/test_trace_sink.py](#reporting-testtracesink-py)
    - [repository-runtime (12 archivos · 107 tests)](#repository-runtime-12-archivos-107-tests)
      - [repository_runtime/test_budgeted_model.py](#repositoryruntime-testbudgetedmodel-py)
      - [repository_runtime/test_cancellation.py](#repositoryruntime-testcancellation-py)
      - [repository_runtime/test_investigation_messages.py](#repositoryruntime-testinvestigationmessages-py)
      - [repository_runtime/test_model_runtime.py](#repositoryruntime-testmodelruntime-py)
      - [repository_runtime/test_provenance.py](#repositoryruntime-testprovenance-py)
      - [repository_runtime/test_repository_runner.py](#repositoryruntime-testrepositoryrunner-py)
      - [repository_runtime/test_service.py](#repositoryruntime-testservice-py)
      - [repository_runtime/test_snapshot_cache.py](#repositoryruntime-testsnapshotcache-py)
      - [repository_runtime/test_telemetry.py](#repositoryruntime-testtelemetry-py)
      - [repository_runtime/test_timing.py](#repositoryruntime-testtiming-py)
      - [repository_runtime/test_tools.py](#repositoryruntime-testtools-py)
      - [repository_runtime/test_working_context.py](#repositoryruntime-testworkingcontext-py)
    - [security (5 archivos · 62 tests)](#security-5-archivos-62-tests)
      - [security/test_public_error_security.py](#security-testpublicerrorsecurity-py)
      - [security/test_security_audit.py](#security-testsecurityaudit-py)
      - [security/test_security_scan.py](#security-testsecurityscan-py)
      - [security/test_security_verifier.py](#security-testsecurityverifier-py)
      - [security/test_web_credentials_without_env_key.py](#security-testwebcredentialswithoutenvkey-py)
    - [verification-suite (19 archivos · 190 tests)](#verification-suite-19-archivos-190-tests)
      - [verification_suite/test_finding_resolution.py](#verificationsuite-testfindingresolution-py)
      - [verification_suite/test_finding_resolution_diagnostics.py](#verificationsuite-testfindingresolutiondiagnostics-py)
      - [verification_suite/test_finding_resolution_direct.py](#verificationsuite-testfindingresolutiondirect-py)
      - [verification_suite/test_finding_resolution_evaluation.py](#verificationsuite-testfindingresolutionevaluation-py)
      - [verification_suite/test_finding_resolution_finalize.py](#verificationsuite-testfindingresolutionfinalize-py)
      - [verification_suite/test_finding_resolution_investigation.py](#verificationsuite-testfindingresolutioninvestigation-py)
      - [verification_suite/test_finding_resolution_patch_suite.py](#verificationsuite-testfindingresolutionpatchsuite-py)
      - [verification_suite/test_finding_resolution_recovery.py](#verificationsuite-testfindingresolutionrecovery-py)
      - [verification_suite/test_finding_resolution_runner.py](#verificationsuite-testfindingresolutionrunner-py)
      - [verification_suite/test_finding_resolution_scenarios.py](#verificationsuite-testfindingresolutionscenarios-py)
      - [verification_suite/test_finding_resolution_source_ranges.py](#verificationsuite-testfindingresolutionsourceranges-py)
      - [verification_suite/test_testability_hierarchy_controllability.py](#verificationsuite-testtestabilityhierarchycontrollability-py)
      - [verification_suite/test_testability_hierarchy_isolation.py](#verificationsuite-testtestabilityhierarchyisolation-py)
      - [verification_suite/test_unified_verification_suite.py](#verificationsuite-testunifiedverificationsuite-py)
      - [verification_suite/test_validate_test_isolation.py](#verificationsuite-testvalidatetestisolation-py)
      - [verification_suite/test_verification_classification.py](#verificationsuite-testverificationclassification-py)
      - [verification_suite/test_verification_model_configuration.py](#verificationsuite-testverificationmodelconfiguration-py)
      - [verification_suite/test_verification_suite_recovery.py](#verificationsuite-testverificationsuiterecovery-py)
      - [verification_suite/test_verification_suite_tracing.py](#verificationsuite-testverificationsuitetracing-py)

## Cómo se ejecutaron los tests

La suite se ejecuta con `tests/units/agent-server/run.cmd`, que puede lanzarse desde cualquier carpeta:

`agent-server/run.cmd → runner/bootstrap.ps1 → run-and-report.mjs → run-unit-tests.mjs → agent-server.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.

1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.
2) **Ejecución.** `run-unit-tests.mjs` corre el comando `uv run --directory agent-server python -m pytest ../tests/units/agent-server --junitxml=tests/units/agent-server/agent-server.junit.xml --ignore=../tests/units/agent-server/repository_runtime/test_retry_hints.py -q` desde el directorio de la app, con la salida visible en terminal. El resultado queda en tres archivos: `agent-server.log` (salida), `agent-server.junit.xml` (crudo) y `agent-server.json` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). Antes de sobrescribir, la corrida anterior se archiva en `history/`.
3) **Informe.** `build-report.mjs` lee `agent-server.json` y genera este documento en Markdown y PDF (Chromium).
4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow` sin enfocarla ni minimizarla. Guarda `agent-server-screenshot.png` y su `agent-server-metadata.json` (con el código de salida de la captura), y cierra la ventana.
5) **Verificación y cierre.** Se comprueban enlaces, conteos contra el crudo y limpieza de artefactos. El código de salida del `run.cmd` refleja la orquestación; en esta corrida la suite terminó con código 1.

## Resultado de la corrida

**1644 tests · 1602 passed (97.4 %) · 40 failed · 2 skipped.**

Los fallos se detallan en este informe. Versión imprimible: [unit-tests-report.pdf](./unit-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.

| app | total | passed | failed | skipped | duración (s) | log | json |
| --- | --- | --- | --- | --- | --- | --- | --- |
| agent-server | 1644 | 1602 | 40 | 2 | 434.7 | [agent-server.log](./agent-server.log) | [agent-server.json](./agent-server.json) |

### Captura de la corrida

Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Captura de la corrida en Windows Terminal](./agent-server-screenshot.png)

| app | captura final | metadatos |
| --- | --- | --- |
| agent-server | [agent-server-screenshot.png](./agent-server-screenshot.png) | [agent-server-metadata.json](./agent-server-metadata.json) |

## Detalle de la suite: agent-server

Comando: `uv run --directory agent-server python -m pytest ../tests/units/agent-server --junitxml=tests/units/agent-server/agent-server.junit.xml --ignore=../tests/units/agent-server/repository_runtime/test_retry_hints.py -q`

Captura de consola: [agent-server.log](./agent-server.log) · Resultado crudo: [agent-server.junit.xml](./agent-server.junit.xml)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| agent-server-uncategorized | 19 | 19 | 0 | 0 |
| architecture | 510 | 493 | 15 | 2 |
| configuration | 105 | 100 | 5 | 0 |
| http | 25 | 19 | 6 | 0 |
| pipeline | 426 | 418 | 8 | 0 |
| project-analysis | 122 | 121 | 1 | 0 |
| reporting | 78 | 78 | 0 | 0 |
| repository-runtime | 107 | 107 | 0 | 0 |
| security | 62 | 58 | 4 | 0 |
| verification-suite | 190 | 189 | 1 | 0 |

### Fallos: 40

| test | categoría | duración (ms) | error |
| --- | --- | --- | --- |
| test_architecture_boundary_investigation::test_tool_count_caps_are_disabled_without_disabling_usage_or_other_limits | architecture | 76 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_architecture_boundary_investigation::test_finite_tool_limits_can_be_explicitly_reenabled | architecture | 77 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_architecture_boundary_investigation::test_unlimited_default_is_boundary_only_and_repository_defaults_remain_limited | architecture | 5 | AttributeError: 'BoundaryConfig' object has no attribute 'unlimited_tool_calls' |
| test_architecture_boundary_investigation::test_global_model_budget_marks_remaining_tasks_inconclusive | architecture | 83 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_architecture_boundary_investigation::test_model_and_task_call_caps_are_disabled_including_indirect_graph_step_cap | architecture | 84 | ValueError: The repository budget must permit at least four model calls. |
| test_architecture_boundary_investigation::test_blackboard_publishes_evidence_not_provisional_candidates_as_findings | architecture | 104 | KeyError: 'investigation' |
| test_architecture_boundary_planning::test_local_configuration_defaults_levels_and_parent_compatibility | architecture | 4 |  +  where False = isinstance(BoundaryConfig(provider_request_timeout_seconds=90, max_provider_retries=4, provider_request_interval_seconds=0, provi...tions=15, max_component_probes_per_group_pair=2, max_integration_scan_ |
| test_architecture_boundary_runner::test_doc_driven_loads_canonical_context_into_request[architecture_boundary_doc_driven] | architecture | 10 |   Use -v to get more diff |
| test_architecture_context_extraction::test_extraction_exception_is_logged_and_empty_knowledge_skips_coverage | architecture | 6577 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5D94E7A0>.text |
| test_architecture_context_extraction::test_invalid_citation_does_not_discard_valid_claim_or_prior_knowledge | architecture | 29 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5D94ECF0>.text |
| test_architecture_context_extraction::test_compact_coverage_overflow_is_explicit_and_does_not_truncate | architecture | 17 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5C123850>.text |
| test_architecture_context_extraction::test_cross_section_evidence_ids_are_rejected_and_section_is_failed | architecture | 21 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5C120950>.text |
| test_architecture_context_extraction::test_coverage_exception_is_logged_and_call_has_coverage_stage | architecture | 17 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5C15FC50>.text |
| test_project_architecture_definition.TestHooksAdapter::test_tracks_rows_and_ignores_diagram_node | architecture | 7 |     Failed and 'boom' in (('Error details withheld because their safety could not be verified.'))) |
| test_project_architecture_definition.TestHooksAdapter::test_skipped_stage_closes_its_row_instead_of_hanging | architecture | 5 | AssertionError: assert 'Skipped' in (('Error details withheld because their safety could not be verified.')) |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[calls-4] | configuration | 14 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[context-0] | configuration | 9 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[local_tokens-0] | configuration | 14 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[shared_tokens-0] | configuration | 9 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[unlimited_tokens-1] | configuration | 14 |     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| test_openapi_contracts::test_portal_and_exact_operation_coverage | http | 2382 |   ...Full output truncated (9 lines hidden), use '-vv' to show |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error0-404] | http | 18 |   Use -v to get more diff |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error1-422] | http | 16 |   Use -v to get more diff |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error2-422] | http | 18 |   Use -v to get more diff |
| test_openapi_contracts::test_domain_errors_match_documented_responses[error3-422] | http | 18 |   Use -v to get more diff |
| test_openapi_contracts::test_unknown_agent_schema | http | 16 |   Use -v to get more diff |
| test_execution_failures::test_hierarchy_call_envelopes_reserve_full_initial_wave | pipeline | 91 | AttributeError: 'types.SimpleNamespace' object has no attribute 'investigator_selection' |
| test_maintainability_context_input::test_saved_partial_context_is_forwarded_without_promoting_coverage | pipeline | 7 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_real_catalog_contains_only_documentary_boundary_v2 | pipeline | 90 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_catalogs_bind_real_contracts_and_discovery_does_not_construct_agents | pipeline | 15 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_catalog_override_cannot_reintroduce_legacy_investigators[responsibility] | pipeline | 128 | Failed: DID NOT RAISE ValueError |
| test_modularity_v2_plan_assessment::test_manager_advertises_only_the_actual_documentary_boundary_capabilities | pipeline | 12 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_manager_default_node_state_discovers_modularity | pipeline | 131 |   Use -v to get more diff |
| test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[responsibility] | pipeline | 20 | AssertionError: Unknown selection must fail before loading a provider. |
| test_graph_extraction::test_graph_jobs_report_failure_and_cancel_without_exposing_exception | project-analysis | 11 |  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F0F1889F0>.text |
| test_security_verifier::test_confirmed_vulnerabilities_carry_the_test_code_that_found_them | security | 1933 | KeyError: 'outcome' |
| test_security_verifier::test_secrets_are_confirmed_by_a_black_box_test_without_exposing_the_value | security | 1807 | KeyError: 'test_kind' |
| test_security_verifier::test_seed_reexecutes_only_changed_files_and_resolved_findings_drop_the_code | security | 3464 | KeyError: 'test_kind' |
| test_security_verifier::test_evidence_report_is_read_only_and_documents_the_basis | security | 1947 | assert 'Prueba de integración que confirma la vulnerabilidad' in "Informe de evidencias de seguridad\n\n1. Metodología\nDetección: SAST por reglas (inyección SQL, deserialización inse... 'requests' catalogada\nLínea dete |
| test_finding_resolution_scenarios::test_all_34_patches_and_control_run_independently_and_preserve_oracle | verification-suite | 760 |  +    where {'C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-6iraf77a\\repository'} = set(['C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-6iraf77a\\repository']) |

## Inventario de tests

Fecha: 2026-12-12T22:10:18.850Z

Resultados: `{passed: 1602, failed: 40, skipped: 2, total: 1644}`

Descripciones catalogadas: 1644/1644

Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.

### Fuentes de los tests

- Resultados por test: [agent-server.json](./agent-server.json) — 1644 tests, generado el 2026-12-12T22:10:18.850Z.
- Captura de terminal: [agent-server.log](./agent-server.log)
- Resultado crudo del runner: [agent-server.junit.xml](./agent-server.junit.xml) — 1644 casos.
- Captura real de Windows Terminal: [agent-server-screenshot.png](./agent-server-screenshot.png) · [agent-server-metadata.json](./agent-server-metadata.json)

### Inventario: agent-server

#### architecture (27 archivos · 510 tests)

##### architecture/test_architecture.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture::test_mixed_response_executes_tools_before_accepting_report | 344 | Verifies that a mixed response executes its tool calls before accepting the report, with no execution issues. |
| **passed** | test_architecture::test_empty_response_has_distinct_action_error | 5 | Verifies that an empty model response raises a distinct 'No action returned' ValueError. |
| **passed** | test_architecture::test_langgraph_classifies_multiple_files_and_emits_exact_citations | 297 | Verifies that the LangGraph classifies multiple files with exact line-1 citations, two inspected files, and complete status. |
| **passed** | test_architecture::test_file_shaped_source_aliases_are_resolved_and_audited_without_downgrading | 310 | Verifies that file-shaped source aliases resolve to auditable citations and complete as supported without downgrading. |
| **passed** | test_architecture::test_classification_from_one_file_is_rejected_but_valid_sections_survive | 426 | Verifies that a classification based on one file is rejected as a hypothesis while valid organization sections survive. |
| **passed** | test_architecture::test_fabricated_deviation_does_not_discard_valid_classification | 228 | Verifies that a fabricated deviation is dropped without discarding the valid classification, yielding a partial result. |
| **passed** | test_architecture::test_supported_pattern_requires_path_and_contrast_but_salvages_other_findings[observed_paths] | 401 | Verifies that a supported pattern requires observed paths and contrast, otherwise hypotheses while other findings are salvaged. |
| **passed** | test_architecture::test_supported_pattern_requires_path_and_contrast_but_salvages_other_findings[contrast_question] | 227 | Verifies that a supported pattern requires observed paths and contrast, otherwise hypotheses while other findings are salvaged. |
| **passed** | test_architecture::test_supported_pattern_requires_path_and_contrast_but_salvages_other_findings[contrast_result] | 237 | Verifies that a supported pattern requires observed paths and contrast, otherwise hypotheses while other findings are salvaged. |
| **passed** | test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[single_endpoint] | 176 | Verifies that pattern path and contrast are checked against their own source, downgrading to hypothesis or keeping support. |
| **passed** | test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[unknown_evidence] | 229 | Verifies that pattern path and contrast are checked against their own source, downgrading to hypothesis or keeping support. |
| **passed** | test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[disconnected] | 233 | Verifies that pattern path and contrast are checked against their own source, downgrading to hypothesis or keeping support. |
| **passed** | test_architecture::test_pattern_path_and_contrast_are_checked_against_own_source[repeated_global] | 241 | Verifies that pattern path and contrast are checked against their own source, downgrading to hypothesis or keeping support. |
| **passed** | test_architecture::test_missing_path_can_be_reported_as_explicit_hypothesis | 199 | Verifies that a pattern without a path is reported as an explicit hypothesis with no execution issues. |
| **passed** | test_architecture::test_missing_assessment_gets_final_turn_or_explicit_unresolved_fallback[True] | 308 | Verifies that a missing assessment gets a final turn, or an explicit unresolved hypothesis fallback when it does not answer. |
| **passed** | test_architecture::test_missing_assessment_gets_final_turn_or_explicit_unresolved_fallback[False] | 316 | Verifies that a missing assessment gets a final turn, or an explicit unresolved hypothesis fallback when it does not answer. |
| **passed** | test_architecture::test_provider_failure_during_correction_preserves_valid_sections | 239 | Verifies that a provider failure during correction preserves valid sections and citations as a partial result. |
| **passed** | test_architecture::test_handoff_hash_is_checked_before_any_model_call | 142 | Verifies that a snapshot handoff-hash mismatch raises ValueError before any model call is made. |
| **passed** | test_architecture::test_orientation_citations_cannot_be_used_as_architect_evidence | 222 | Verifies that orientation citations cannot be reused as architect evidence, failing the run with no retrieved evidence. |
| **passed** | test_architecture::test_config_only_does_not_establish_inspected_infrastructure_use | 105 | Verifies that configuration-only evidence raises a ValueError and does not establish inspected infrastructure use. |
| **passed** | test_architecture::test_tool_limit_and_token_stop_are_enforced | 568 | Verifies that tool and model call limits are enforced and a token stop marks the budget exhausted without further prompts. |
| **passed** | test_architecture::test_external_cancellation_propagates | 141 | Verifies that external asyncio cancellation propagates instead of being converted into a result. |
| **passed** | test_architecture::test_soft_architecture_budgets_allow_submission_and_retry_over_estimated_limits | 207 | Verifies that soft budgets allow submission and retry past estimated limits, emitting a budget advisory instead of rejecting. |
| **passed** | test_architecture::test_restricted_tools_block_docs_and_neighbor_source | 278 | Verifies that restricted tools block docs and neighbor source, returning errors and partial status without leaking secrets. |
| **passed** | test_architecture::test_runner_uses_one_snapshot_and_separate_ledgers_and_usage | 714 | Verifies that the runner uses one snapshot hash with separate ledgers and usage, and that --skip-orientation nulls orientation. |
| **passed** | test_architecture::test_runner_relaxed_architecture_defaults_respect_explicit_token_limits | 839 | Verifies that relaxed runner defaults apply unless explicit token and call limits override them. |
| **passed** | test_architecture::test_representation_exposes_navigation_and_omissions_without_docs | 171 | Verifies that the representation exposes navigation candidates, configuration files, and omissions without including docs. |

##### architecture/test_architecture_boundary_citations.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_citations::test_single_investigation_receives_verified_edge_and_both_sources_before_first_decision | 198 | Verifies that a single investigation receives the verified edge and both endpoint sources before its first decision. |
| **passed** | test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[direct-close-json] | 156 | Verifies that the real graph routes direct and tool-mediated structured or JSON decisions while retaining initial evidence. |
| **passed** | test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[direct-close-structured] | 141 | Verifies that the real graph routes direct and tool-mediated structured or JSON decisions while retaining initial evidence. |
| **passed** | test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[tools-then-close-json] | 125 | Verifies that the real graph routes direct and tool-mediated structured or JSON decisions while retaining initial evidence. |
| **passed** | test_architecture_boundary_citations::test_real_graph_routes_structured_decisions_and_retains_initial_evidence[tools-then-close-structured] | 140 | Verifies that the real graph routes direct and tool-mediated structured or JSON decisions while retaining initial evidence. |
| **passed** | test_architecture_boundary_citations::test_multiple_investigations_close_with_one_decision_each | 241 | Verifies that multiple investigations each close with one no_finding decision and per-investigation accounting. |
| **passed** | test_architecture_boundary_citations::test_shared_endpoint_source_is_reused_across_real_planned_boundaries | 132 | Verifies that shared endpoint source is reused across planned boundaries without repeated tool execution. |
| **passed** | test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[components-parts0-uninspected_component] | 116 | Verifies that reference errors return specific small BoundaryCitationRepair patches, not full narratives, preserving justification. |
| **passed** | test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[relationship_ids-relationship:invented-unexamined_relationship] | 116 | Verifies that reference errors return specific small BoundaryCitationRepair patches, not full narratives, preserving justification. |
| **passed** | test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[evidence_ids-retrieval:invented-unknown_or_undelivered_evidence] | 117 | Verifies that reference errors return specific small BoundaryCitationRepair patches, not full narratives, preserving justification. |
| **passed** | test_architecture_boundary_citations::test_reference_errors_return_specific_small_patches_not_full_narratives[symbol_ids-symbol:invented-uninspected_symbol] | 119 | Verifies that reference errors return specific small BoundaryCitationRepair patches, not full narratives, preserving justification. |
| **passed** | test_architecture_boundary_citations::test_invalid_citation_patch_is_not_accepted | 130 | Verifies that an invalid citation patch is rejected, closing inconclusive with evidence but no candidates or findings. |
| **passed** | test_architecture_boundary_citations::test_both_reference_errors_can_be_corrected_in_one_patch_turn | 171 | Verifies that both reference errors can be corrected in one small patch turn, closing as no_finding. |
| **passed** | test_architecture_boundary_citations::test_json_fallback_repairs_citations_with_the_same_strict_checks | 223 | Verifies that the JSON fallback repairs citations under the same strict checks, closing as no_finding. |
| **passed** | test_architecture_boundary_citations::test_real_planned_only_edge_requires_tool_verification_before_citation | 238 | Verifies that a planned-only edge requires tool verification via get_source_excerpt before it can be cited. |
| **passed** | test_architecture_boundary_citations::test_narrower_source_request_reuses_initial_range_and_provenance | 206 | Verifies that a narrower source request reuses the initial range and provenance instead of re-delivering source. |
| **passed** | test_architecture_boundary_citations::test_missing_component_source_cannot_be_repaired_with_metadata_ids | 153 | Verifies that missing component source cannot be repaired with metadata ids and closes inconclusive. |
| **passed** | test_architecture_boundary_citations::test_correct_candidate_keeps_strict_source_and_dependency_provenance[False] | 127 | Verifies that a correct candidate keeps strict source and dependency provenance, with or without a repair turn. |
| **passed** | test_architecture_boundary_citations::test_correct_candidate_keeps_strict_source_and_dependency_provenance[True] | 160 | Verifies that a correct candidate keeps strict source and dependency provenance, with or without a repair turn. |
| **passed** | test_architecture_boundary_citations::test_inconclusive_closes_without_inventing_a_boundary | 141 | Verifies that an inconclusive decision closes with no candidates and without inventing a boundary. |

##### architecture/test_architecture_boundary_doc_driven_input.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[objective-External task] | 52 | Verifies that external prompt channels such as objective, prompt, and follow_up are rejected, never silently ignored. |
| **passed** | test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[architectural_context-External instructions] | 48 | Verifies that external prompt channels such as objective, prompt, and follow_up are rejected, never silently ignored. |
| **passed** | test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[prompt-External prompt] | 51 | Verifies that external prompt channels such as objective, prompt, and follow_up are rejected, never silently ignored. |
| **passed** | test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[criteria-value3] | 48 | Verifies that external prompt channels such as objective, prompt, and follow_up are rejected, never silently ignored. |
| **passed** | test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[follow_up-value4] | 47 | Verifies that external prompt channels such as objective, prompt, and follow_up are rejected, never silently ignored. |
| **passed** | test_architecture_boundary_doc_driven_input::test_external_prompt_channels_are_rejected_not_silently_ignored[follow_up_diagnostics-value5] | 40 | Verifies that external prompt channels such as objective, prompt, and follow_up are rejected, never silently ignored. |
| **passed** | test_architecture_boundary_doc_driven_input::test_agent_rejects_even_a_common_typed_prompt_envelope_before_execution | 7 | Verifies that even a common typed prompt envelope is rejected with ValidationError before execution. |
| **passed** | test_architecture_boundary_doc_driven_input::test_only_internal_prompts_and_read_only_internal_objective_are_used | 3 | Verifies that only internal prompts and the read-only internal objective are used, with no external prompt fields exposed. |

##### architecture/test_architecture_boundary_doc_driven_investigation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_code_first_without_documentation_is_unchanged | 404 | Verifies that code-first investigation without documentation is unchanged and sends no documentary context. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_enriched_structural_cycle_uses_the_same_claim_assessment_path | 407 | Verifies that an enriched structural cycle assesses claims through the same path, yielding a contradicted assessment. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_normal_synthesis_and_finalize_still_accept_extended_candidates | 404 | Verifies that synthesis and finalize still accept extended candidates and round-trip without leaking legacy validation fields. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[supported] | 412 | Verifies that each parametrized claim outcome is recorded individually with provisional candidates and no findings yet. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[contradicted] | 402 | Verifies that each parametrized claim outcome is recorded individually with provisional candidates and no findings yet. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[not_applicable] | 401 | Verifies that each parametrized claim outcome is recorded individually with provisional candidates and no findings yet. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_individual_outcome_and_provisional_candidate[inconclusive] | 413 | Verifies that each parametrized claim outcome is recorded individually with provisional candidates and no findings yet. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_multiple_claims_are_independent_and_no_catalog_leak | 674 | Verifies that multiple claims are assessed independently and unassigned catalog claims do not leak into the projection. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_documented_boundary_without_planned_relationships_loads_source | 693 | Verifies that a documented boundary without planned relationships loads source via relationships then excerpts and closes. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_global_claim_remains_local_even_when_a_portion_is_supported | 922 | Verifies that a supported portion of a global claim stays local and does not establish whole-claim compliance. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_bounded_projection_omits_whole_claim_not_literal_quotes | 269 | Verifies that bounded projection omits the whole claim as unavailable while preserving the literal evidence quote in the plan. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_prompt_distinguishes_permissions_mixed_claims_and_global_coverage | 3 | Verifies that the prompt distinguishes allowed permissions, mixed claims, and prohibits generalizing local to global coverage. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[unknown_claim] | 408 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[duplicate] | 469 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[claim_as_evidence] | 426 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[invented_evidence] | 409 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[unexamined_relationship] | 413 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[invented_symbol] | 421 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[no_source] | 446 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_invalid_assessments_and_technical_references_fail_closed[missing_candidate_claim] | 435 | Verifies that invalid assessments and invented or duplicate technical references fail closed as inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_catalog_integrity_failure_is_explicit[missing] | 427 | Verifies that catalog integrity failures make the claim assessment inconclusive with an explicit limitation. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_catalog_integrity_failure_is_explicit[bad_section] | 444 | Verifies that catalog integrity failures make the claim assessment inconclusive with an explicit limitation. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_catalog_integrity_failure_is_explicit[bad_identity] | 398 | Verifies that catalog integrity failures make the claim assessment inconclusive with an explicit limitation. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_missing_assessment_is_pending_not_implicit_no_finding | 469 | Verifies that a missing claim assessment stays pending and inconclusive, never an implicit no_finding. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_missing_code_never_supports_documentary_compatibility | 338 | Verifies that missing code makes documentation compatibility inconclusive with zero tool calls. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_contradicted_directed_edge_requires_both_source_endpoints | 545 | Verifies that a contradicted directed-edge assessment requires both source endpoints, otherwise closing inconclusive. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_documentary_uncertainty_cannot_become_supported_by_source_alone | 500 | Verifies that documentary uncertainty cannot become supported from source evidence alone. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_existing_repair_can_patch_assessment_citations_without_rewriting_status | 469 | Verifies that repair can patch assessment citations in one turn without rewriting the supported status. |
| **passed** | test_architecture_boundary_doc_driven_investigation::test_runner_reaches_investigate_but_not_synthesis_and_retains_claims | 435 | Verifies that the runner stops after investigate, retains claim assessments, and never reaches synthesis. |

##### architecture/test_architecture_boundary_doc_driven_planning.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_doc_driven_planning::test_without_documentation_preserves_structural_menu | 80 | Verifies that without documentation the structural menu is preserved unchanged with not_provided context status. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_normative_claim_has_separate_identity_and_original_provenance | 76 | Verifies that a normative claim gets a separate document_claim_ identity preserving original provenance and relationships. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_groups_same_boundary_without_losing_multiple_evidence_references | 76 | Verifies that claims for the same boundary group into one task without losing evidence references. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_same_files_different_obligations_are_not_deduplicated | 85 | Verifies that same-file tasks with different obligations are not deduplicated into one. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_document_paths_never_map_to_code_and_unresolved_owners_stay_pending | 73 | Verifies that document paths never map to code scope and unresolved owners stay unmapped and pending. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_related_uncertainty_is_not_a_normative_task[unknown] | 76 | Verifies that related uncertainty kinds are diagnosed as uncertain and never become normative tasks. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_related_uncertainty_is_not_a_normative_task[ambiguity] | 76 | Verifies that related uncertainty kinds are diagnosed as uncertain and never become normative tasks. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_related_uncertainty_is_not_a_normative_task[discrepancy] | 74 | Verifies that related uncertainty kinds are diagnosed as uncertain and never become normative tasks. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_incompatible_context_does_not_disable_structural_planning[repository_id] | 74 | Verifies that incompatible repository or commit context marks claims incompatible but keeps structural planning. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_incompatible_context_does_not_disable_structural_planning[commit] | 84 | Verifies that incompatible repository or commit context marks claims incompatible but keeps structural planning. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_claim_and_opportunity_ids_are_stable_under_input_reordering | 79 | Verifies that claim and opportunity ids and documentary records stay stable when inputs are reordered. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_identity_does_not_depend_on_evidence_or_subject_reference_order | 78 | Verifies that claim identity is unchanged when evidence or subject reference order changes. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_one_broad_claim_can_seed_independently_owned_scopes | 74 | Verifies that one broad claim can seed two independently owned scopes sharing the same claim id. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_distinct_symbol_boundaries_sharing_files_are_not_merged | 80 | Verifies that distinct symbol boundaries sharing files remain two separate documented tasks. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_explicit_cross_project_interaction_keeps_both_owners | 76 | Verifies that an explicit cross-project interaction becomes one inter_application task keeping both project owners. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_validation_errors_only_block_affected_documentary_claims | 78 | Verifies that validation errors block only the affected claims while unaffected claims still produce tasks. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item0] | 80 | Verifies that non-boundary or uncertain assertions are diagnosed as uncertain or not applicable, creating no task. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item1] | 73 | Verifies that non-boundary or uncertain assertions are diagnosed as uncertain or not applicable, creating no task. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item2] | 76 | Verifies that non-boundary or uncertain assertions are diagnosed as uncertain or not applicable, creating no task. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_non_boundary_or_uncertain_assertions_are_diagnosed[item3] | 73 | Verifies that non-boundary or uncertain assertions are diagnosed as uncertain or not applicable, creating no task. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_combined_model_menu_preserves_original_claims_and_planning_coverage | 90 | Verifies that the combined model menu preserves original claims with cycle and documented-boundary opportunities and coverage. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_documentary_selection_is_grounded_and_never_forced[False] | 94 | Verifies that documentary selection is grounded in the catalog claim and that abstention selects nothing. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_documentary_selection_is_grounded_and_never_forced[True] | 98 | Verifies that documentary selection is grounded in the catalog claim and that abstention selects nothing. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_menu_and_context_limits_leave_claims_recoverable | 118 | Verifies that menu and context limits omit claims from the model context but leave them recoverable in the plan. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_runner_graph_stops_after_planning | 90 | Verifies that the runner graph stops after planning with a plan, no investigation results, and no findings. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_cycle_reuses_applicable_rule_without_a_duplicate_documentary_probe | 78 | Verifies that a cycle linked to an applicable rule creates no duplicate documentary probe and is not left pending. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_cycle_with_unrelated_direction_rule_does_not_acquire_claims | 78 | Verifies that a cycle whose rule only constrains unrelated direction acquires no document claims. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_cycle_respects_explicit_documentary_exceptions | 82 | Verifies that cycles respect explicit documentary exceptions and acquire no claims for excluded paths. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_large_rule_is_partitioned_with_explicit_partial_selection | 101 | Verifies that a large rule is partitioned into bounded scopes with explicit partial selection and pending portions. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_unique_documented_path_suffix_is_corroborated_not_invented | 76 | Verifies that a unique documented path suffix is corroborated to its real source scope, not invented. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_multiple_possible_source_roots_remain_ambiguous | 73 | Verifies that multiple possible source roots stay ambiguous and unmapped instead of guessing a scope. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_unspecified_modality_uses_actual_architectural_language[app.api allowed imports are app.store interfaces.-applicable] | 74 | Verifies that unspecified-modality claims are applicable only with actual architectural language, otherwise not applicable. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_unspecified_modality_uses_actual_architectural_language[app.api has an import example involving app.store.-not_applicable] | 75 | Verifies that unspecified-modality claims are applicable only with actual architectural language, otherwise not applicable. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_unspecified_modality_uses_actual_architectural_language[app.api displays an order total.-not_applicable] | 79 | Verifies that unspecified-modality claims are applicable only with actual architectural language, otherwise not applicable. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_one_claim_can_enrich_independent_cycles_without_double_counting | 82 | Verifies that one claim enriches two independent cycles while counting the selection only once. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_non_applicable_claims_are_not_pending_obligations | 75 | Verifies that non-applicable claims are diagnosed separately and excluded from pending obligations. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_documented_layer_labels_require_real_documentary_ownership | 72 | Verifies that documented layer labels create a task only when documentary ownership is corroborated. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_directed_applicability_does_not_reverse_a_two_owner_title | 75 | Verifies that directed applicability follows the stated direction and does not reverse a two-owner title. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_large_documentary_attachment_does_not_evict_its_structural_cycle | 117 | Verifies that a large documentary attachment does not evict its structural cycle from the plan. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_multiple_cycle_obligations_keep_each_original_reference | 77 | Verifies that a cycle keeps each original claim reference and section evidence for multiple obligations. |
| **passed** | test_architecture_boundary_doc_driven_planning::test_documented_group_resolution_is_order_independent | 79 | Verifies that documented group resolution and claim records are identical regardless of group ordering. |

##### architecture/test_architecture_boundary_doc_driven_synthesis.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_single_assessment_preserves_original_provenance_scope_and_limits | 5 | Verifies that a single assessment preserves original provenance, scope paths, quote, and stays partial. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_supported_and_contradicted_disjoint_scopes_are_not_a_logical_conflict | 4 | Verifies that supported and contradicted claims on disjoint scopes coexist without a logical conflict. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_opposed_outcomes_on_same_scope_remain_separate_and_require_review[anchors0-same_technical_anchors] | 5 | Verifies that opposed supported and contradicted outcomes on one scope stay separate and flagged for review. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_opposed_outcomes_on_same_scope_remain_separate_and_require_review[anchors1-overlapping_or_unknown] | 5 | Verifies that opposed supported and contradicted outcomes on one scope stay separate and flagged for review. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_disjoint_source_ranges_on_same_file_are_not_the_same_interaction | 4 | Verifies that disjoint source ranges on one file compare as different scopes, not the same interaction. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_not_applicable_is_local_and_inconclusive_keeps_its_missing_information | 7 | Verifies that not_applicable stays local and inconclusive retains its missing-information limitations. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_selected_but_never_assessed_or_delivered_stays_pending | 5 | Verifies that a selected claim never assessed or delivered stays selected-not-evaluated and pending. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_synthetic_budget_placeholder_does_not_count_as_effective[host_pending] | 5 | Verifies that host_pending or unknown budget placeholders are not effective and stay selected-not-evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_synthetic_budget_placeholder_does_not_count_as_effective[unknown] | 6 | Verifies that host_pending or unknown budget placeholders are not effective and stay selected-not-evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_empty_exception_list_is_not_evidence_of_no_exceptions | 4 | Verifies that an empty examined-exceptions list does not establish absence of exceptions. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[missing_claim-claim_missing_from_catalog] | 5 | Verifies that inconsistent claim or evidence references are retained with integrity issues but not counted as evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[doc_as_code-documentary_id_used_as_technical_evidence] | 6 | Verifies that inconsistent claim or evidence references are retained with integrity issues but not counted as evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[unknown_evidence-unknown_technical_evidence] | 5 | Verifies that inconsistent claim or evidence references are retained with integrity issues but not counted as evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[wrong_task-claim_not_associated_with_investigation] | 7 | Verifies that inconsistent claim or evidence references are retained with integrity issues but not counted as evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[bad_source-unverified_technical_provenance] | 6 | Verifies that inconsistent claim or evidence references are retained with integrity issues but not counted as evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[bad_scope-assessment_scope_without_source] | 5 | Verifies that inconsistent claim or evidence references are retained with integrity issues but not counted as evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_inconsistent_references_are_retained_but_not_counted[bad_document-invalid_documentary_provenance] | 6 | Verifies that inconsistent claim or evidence references are retained with integrity issues but not counted as evaluated. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_duplicate_input_is_deduplicated_but_different_assessments_are_not_overwritten | 6 | Verifies that duplicate assessments deduplicate while different assessments are kept with integrity issues. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_new_delivery_receipts_and_legacy_unknown_are_not_confused | 5 | Verifies that new delivery receipts count as evaluated while legacy unknown delivery stays delivery-unknown. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_deterministic_under_result_order_changes_and_no_input_mutation | 10 | Verifies that claim consolidation is deterministic under result and evidence reordering. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_no_documentation_has_no_claims_and_no_global_compliance | 5 | Verifies that without documentation there are no claims, no evaluated ids, and no global compliance. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_round_trip_keeps_documentary_catalog_and_original_conclusions | 9 | Verifies that results round-trip through JSON keeping the documentary catalog and original conclusions. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_candidate_documentary_ids_are_identity_sets_without_changing_original_fields | 5 | Verifies that merged candidate documentary ids form an identity set without changing original fields. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_candidate_collisions_preserve_differences_and_stable_ids[changes0] | 6 | Verifies that candidate collisions differing in confidence, severity, or claims preserve differences and stable ids. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_candidate_collisions_preserve_differences_and_stable_ids[changes1] | 6 | Verifies that candidate collisions differing in confidence, severity, or claims preserve differences and stable ids. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_candidate_collisions_preserve_differences_and_stable_ids[changes2] | 6 | Verifies that candidate collisions differing in confidence, severity, or claims preserve differences and stable ids. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_runner_default_reaches_synthesis_and_finalize_without_extra_model_calls | 491 | Verifies that the default runner reaches synthesis and finalize with delivered claims and zero extra model calls. |
| **passed** | test_architecture_boundary_doc_driven_synthesis::test_actual_host_fallback_is_not_misreported_as_evaluated | 253 | Verifies that host_pending fallback assessments are reported as selected-not-evaluated, never as evaluated. |

##### architecture/test_architecture_boundary_doc_driven_tokens.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_doc_driven_tokens::test_global_switch_disables_task_and_parent_caps_but_accounts_usage | 397 | Verifies that the global switch disables task and parent caps while accounting usage and keeping output limits. |
| **passed** | test_architecture_boundary_doc_driven_tokens::test_global_enabled_policy_enforces_cumulative_limits | 292 | Verifies that the global enabled policy enforces cumulative token limits and exposes no local unlimited switch. |
| **passed** | test_architecture_boundary_doc_driven_tokens::test_reenabled_per_task_limit_remains_effective | 511 | Verifies that a re-enabled per-task token limit remains effective and records the limitation. |
| **passed** | test_architecture_boundary_doc_driven_tokens::test_global_enabled_policy_retains_input_limit | 304 | Verifies that the global enabled policy retains the per-call input limit, closing inconclusive over it. |
| **passed** | test_architecture_boundary_doc_driven_tokens::test_runner_rejects_local_budget_switch | 9 | Verifies that the runner rejects a local unlimited-budget switch with ValueError. |

##### architecture/test_architecture_boundary_doc_driven_verification.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_doc_driven_verification::test_prohibited_import_directive_matches_imported_specifier_and_route[app/orders-route.ts] | 514 | Verifies that a prohibited-import directive matches the imported specifier, route scope, and claim ids. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_prohibited_import_directive_matches_imported_specifier_and_route[app/accounting-periods-route.ts] | 519 | Verifies that a prohibited-import directive matches the imported specifier, route scope, and claim ids. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_non_verifiable_candidate_surfaces_limitation_and_no_directive | 336 | Verifies that a non-verifiable candidate surfaces verification limitations and carries no directive. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_claim_without_enforceable_specifier_or_source_blocks_directive | 329 | Verifies that a claim without an enforceable specifier or source produces no finding directive. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_directive_lists_only_explicitly_prohibited_specifiers | 371 | Verifies that directives list only explicitly prohibited specifiers, with limitations when none are verifiable. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_diagnostic_incorrect_verifier_is_not_allowed | 5 | Verifies that an incorrect verifier basis is rejected, keeping only explicit-document-claim directives. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_verification_references_components_strictly | 6 | Verifies that verification components are strictly validated, rejecting out-of-scope component references. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_blackboard_and_report_preserve_verification_and_provenance | 505 | Verifies that blackboard and report preserve verification directives, document claim ids, and provenance. |
| **passed** | test_architecture_boundary_doc_driven_verification::test_no_verification_survives_old_shape_blackboard | 494 | Verifies that no verification field survives an old-shape blackboard record. |

##### architecture/test_architecture_boundary_investigation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_investigation::test_graph_iterates_multiple_queries_and_tasks_in_sequence | 147 | Verifies that the graph iterates multiple queries and tasks in sequence with tools and investigate edges. |
| **passed** | test_architecture_boundary_investigation::test_finding_candidate_requires_real_source_symbols_and_returned_relationships | 124 | Verifies that a finding candidate requires real source symbols and returned relationships matching the snapshot. |
| **passed** | test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[evidence] | 146 | Verifies that invented evidence, symbol, relationship, or component references fail closed without losing other tasks. |
| **passed** | test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[symbol] | 143 | Verifies that invented evidence, symbol, relationship, or component references fail closed without losing other tasks. |
| **passed** | test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[relationship] | 143 | Verifies that invented evidence, symbol, relationship, or component references fail closed without losing other tasks. |
| **passed** | test_architecture_boundary_investigation::test_invented_references_fail_closed_without_losing_other_tasks[component] | 140 | Verifies that invented evidence, symbol, relationship, or component references fail closed without losing other tasks. |
| **passed** | test_architecture_boundary_investigation::test_metadata_alone_cannot_be_no_finding | 110 | Verifies that metadata alone cannot support a no_finding close. |
| **passed** | test_architecture_boundary_investigation::test_inconclusive_is_valid_without_fabricated_evidence | 104 | Verifies that inconclusive closes validly without evidence, candidates, or tool calls. |
| **passed** | test_architecture_boundary_investigation::test_duplicate_queries_are_reused_and_stall_is_bounded | 130 | Verifies that duplicate queries reuse the cache and a stalled investigation terminates inconclusive with a progress limitation. |
| **passed** | test_architecture_boundary_investigation::test_query_cache_is_reused_between_investigations | 136 | Verifies that the query cache is reused between investigations, sharing evidence ids with one tool call. |
| **passed** | test_architecture_boundary_investigation::test_task_limits_preserve_fairness_and_terminate[limits0] | 129 | Verifies that per-task call and tool limits terminate every task inconclusive while preserving fairness. |
| **passed** | test_architecture_boundary_investigation::test_task_limits_preserve_fairness_and_terminate[limits1] | 156 | Verifies that per-task call and tool limits terminate every task inconclusive while preserving fairness. |
| **failed** | test_architecture_boundary_investigation::test_tool_count_caps_are_disabled_without_disabling_usage_or_other_limits | 76 | Verifies that tool count caps can be disabled while usage accounting and other limits remain enforced. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **failed** | test_architecture_boundary_investigation::test_finite_tool_limits_can_be_explicitly_reenabled | 77 | Verifies that finite tool limits can be explicitly re-enabled and stop the investigation with a tool-limit limitation. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **failed** | test_architecture_boundary_investigation::test_unlimited_default_is_boundary_only_and_repository_defaults_remain_limited | 5 | Verifies that unlimited defaults apply only to boundary config while generic investigation defaults stay limited. Error: AttributeError: 'BoundaryConfig' object has no attribute 'unlimited_tool_calls' |
| **failed** | test_architecture_boundary_investigation::test_global_model_budget_marks_remaining_tasks_inconclusive | 83 | Verifies that exhausting the global model budget marks remaining investigations inconclusive. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **failed** | test_architecture_boundary_investigation::test_model_and_task_call_caps_are_disabled_including_indirect_graph_step_cap | 84 | Verifies that model and per-task call caps are disabled, including the indirect graph step cap. Error: ValueError: The repository budget must permit at least four model calls. |
| **passed** | test_architecture_boundary_investigation::test_tools_errors_are_visible_and_do_not_prevent_next_task | 130 | Verifies that tool errors are visible in context and limitations and do not prevent the next task. |
| **passed** | test_architecture_boundary_investigation::test_scope_expansion_requires_reason_and_documentation_is_unavailable | 109 | Verifies that scope expansion requires a reason and documentation stays unavailable, closing inconclusive. |
| **passed** | test_architecture_boundary_investigation::test_documentation_and_nonproduction_cannot_be_read_by_default[docs/rules.py] | 108 | Verifies that documentation and nonproduction paths cannot be read by default, closing inconclusive with no tool calls. |
| **passed** | test_architecture_boundary_investigation::test_documentation_and_nonproduction_cannot_be_read_by_default[fixtures/fake.py] | 104 | Verifies that documentation and nonproduction paths cannot be read by default, closing inconclusive with no tool calls. |
| **passed** | test_architecture_boundary_investigation::test_documentation_and_nonproduction_cannot_be_read_by_default[README.md] | 119 | Verifies that documentation and nonproduction paths cannot be read by default, closing inconclusive with no tool calls. |
| **passed** | test_architecture_boundary_investigation::test_source_metadata_filters_nonproduction_rows | 116 | Verifies that source metadata filters out nonproduction rows such as forbidden fixture symbols. |
| **passed** | test_architecture_boundary_investigation::test_per_task_token_admission_does_not_consume_calls_for_later_tasks | 116 | Verifies that per-task token admission failure does not consume model calls needed by later tasks. |
| **passed** | test_architecture_boundary_investigation::test_explicit_fixture_target_is_preserved_during_investigation | 111 | Verifies that an explicitly targeted fixture path is preserved and read during investigation. |
| **passed** | test_architecture_boundary_investigation::test_schema_corrections_cannot_escape_per_task_call_limit | 119 | Verifies that schema corrections cannot escape the per-task call limit, keeping one call per investigation. |
| **passed** | test_architecture_boundary_investigation::test_tool_exception_is_sanitized_and_retained_as_a_limitation | 111 | Verifies that a tool exception is sanitized, retained as a limitation, and leaks no secret into the cache. |
| **passed** | test_architecture_boundary_investigation::test_native_structured_provider_uses_same_tool_cycle | 112 | Verifies that a native structured provider uses the same tool cycle and closes no_finding. |
| **passed** | test_architecture_boundary_investigation::test_planning_tool_result_is_reused_without_executing_same_query_again | 121 | Verifies that planning tool results are reused so the same query is not executed again during investigation. |
| **passed** | test_architecture_boundary_investigation::test_commit_mismatch_cannot_be_closed_as_no_finding | 181 | Verifies that a commit mismatch closes inconclusive with unverified evidence, never as no_finding. |
| **passed** | test_architecture_boundary_investigation::test_one_slow_task_times_out_without_restarting_completed_or_blocking_later_tasks | 171 | Verifies that one slow task times out inconclusive without restarting completed work or blocking later tasks. |
| **failed** | test_architecture_boundary_investigation::test_blackboard_publishes_evidence_not_provisional_candidates_as_findings | 104 | Verifies that the blackboard publishes investigation evidence and results, not provisional candidates as findings. Error: KeyError: 'investigation' |

##### architecture/test_architecture_boundary_planning.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_planning::test_three_internal_applications_and_both_code_backed_integrations | 181 | Verifies that planning selects three internal applications and both code-backed integrations in twelve tasks. |
| **passed** | test_architecture_boundary_planning::test_model_bias_is_reported_without_adding_unselected_applications | 344 | Verifies that model selection bias is reported without adding unselected applications to the plan. |
| **passed** | test_architecture_boundary_planning::test_model_can_abstain_or_select_fewer_than_twelve_tasks[0] | 105 | Verifies that the model can abstain or select fewer than twelve tasks without padding the plan. |
| **passed** | test_architecture_boundary_planning::test_model_can_abstain_or_select_fewer_than_twelve_tasks[1] | 101 | Verifies that the model can abstain or select fewer than twelve tasks without padding the plan. |
| **passed** | test_architecture_boundary_planning::test_model_can_abstain_or_select_fewer_than_twelve_tasks[3] | 108 | Verifies that the model can abstain or select fewer than twelve tasks without padding the plan. |
| **passed** | test_architecture_boundary_planning::test_balancing_preserves_diversity_only_within_selected_projects | 101 | Verifies that balancing preserves project diversity only within selected projects and returns nothing without preference. |
| **passed** | test_architecture_boundary_planning::test_small_menu_and_context_preserve_real_internal_application_diversity | 327 | Verifies that a small menu preserves real internal application diversity with one selection per project. |
| **passed** | test_architecture_boundary_planning::test_dependencies_without_boundary_support_do_not_force_application_quotas | 271 | Verifies that dependencies without boundary support do not force application quotas or frontend tasks. |
| **passed** | test_architecture_boundary_planning::test_repeated_component_interactions_keep_their_independent_references | 114 | Verifies that repeated component interactions keep independent relationship references in one task. |
| **passed** | test_architecture_boundary_planning::test_weak_api_label_does_not_suppress_better_indexed_boundary_evidence | 88 | Verifies that a weak API label does not suppress better indexed encapsulation boundary evidence. |
| **passed** | test_architecture_boundary_planning::test_configurable_plan_size_and_compact_context[6] | 155 | Verifies that plan size is configurable with a compact model context under the metadata item limit. |
| **passed** | test_architecture_boundary_planning::test_configurable_plan_size_and_compact_context[10] | 153 | Verifies that plan size is configurable with a compact model context under the metadata item limit. |
| **passed** | test_architecture_boundary_planning::test_configurable_plan_size_and_compact_context[15] | 151 | Verifies that plan size is configurable with a compact model context under the metadata item limit. |
| **passed** | test_architecture_boundary_planning::test_no_padding_for_ordinary_imports_or_empty_applications | 88 | Verifies that ordinary imports and empty applications are not padded into investigations. |
| **passed** | test_architecture_boundary_planning::test_unknown_destinations_do_not_invent_inter_application_edges[http://foreign.invalid/api/orders] | 173 | Verifies that unknown destinations produce ambiguous links and no invented inter-application edges. |
| **passed** | test_architecture_boundary_planning::test_unknown_destinations_do_not_invent_inter_application_edges[/api/orders] | 178 | Verifies that unknown destinations produce ambiguous links and no invented inter-application edges. |
| **passed** | test_architecture_boundary_planning::test_unknown_destinations_do_not_invent_inter_application_edges[DYNAMIC_URL] | 172 | Verifies that unknown destinations produce ambiguous links and no invented inter-application edges. |
| **passed** | test_architecture_boundary_planning::test_unconnected_applications_are_not_connected_by_common_imports | 94 | Verifies that unconnected applications stay internal and are not linked by common imports. |
| **passed** | test_architecture_boundary_planning::test_literal_client_factories_resolve_bases_with_binding_provenance | 178 | Verifies that literal client factories resolve base URLs with binding provenance and target projects. |
| **passed** | test_architecture_boundary_planning::test_comments_strings_and_shadowed_network_names_do_not_create_clients | 101 | Verifies that comments, strings, and shadowed network names do not create client integrations or investigations. |
| **passed** | test_architecture_boundary_planning::test_conflicting_listener_bindings_remain_ambiguous | 199 | Verifies that conflicting listener bindings remain ambiguous with no target project assigned. |
| **passed** | test_architecture_boundary_planning::test_dynamic_http_method_is_not_invented_as_get | 171 | Verifies that a dynamic HTTP method is left unknown with no invented GET or target project. |
| **passed** | test_architecture_boundary_planning::test_multiple_entrypoints_for_one_integration_boundary_are_one_investigation | 184 | Verifies that multiple entrypoints for one integration boundary merge into one investigation. |
| **passed** | test_architecture_boundary_planning::test_distinct_boundaries_sharing_an_application_are_not_deduplicated | 189 | Verifies that distinct boundaries sharing one application produce two separate investigations. |
| **passed** | test_architecture_boundary_planning::test_explicit_test_and_fixture_scopes_are_honored[frontend/fixtures] | 170 | Verifies that explicit test and fixture scopes are honored in planned investigations. |
| **passed** | test_architecture_boundary_planning::test_explicit_test_and_fixture_scopes_are_honored[backend/ai-providers.integration.test.ts] | 179 | Verifies that explicit test and fixture scopes are honored in planned investigations. |
| **passed** | test_architecture_boundary_planning::test_exclusive_boundary_scope_and_inferred_interfaces_are_not_automatically_preferred | 180 | Verifies that corroborated candidates rank ahead of inferred ones and no quality vocabulary is invented. |
| **passed** | test_architecture_boundary_planning::test_type_only_cycle_is_not_a_runtime_cycle | 103 | Verifies that a type-only cycle becomes a low-priority inferred task, not a runtime cycle. |
| **passed** | test_architecture_boundary_planning::test_cycle_and_minority_direction_of_same_boundary_are_deduplicated | 96 | Verifies that a cycle and its minority direction for one boundary deduplicate into a single cycle investigation. |
| **passed** | test_architecture_boundary_planning::test_scan_budget_disable_and_incomplete_index_are_reported | 186 | Verifies that scan budget limits, omitted files, and incomplete-index limitations are reported. |
| **passed** | test_architecture_boundary_planning::test_optional_structural_queries_are_bounded_and_cached_in_context | 91 | Verifies that optional structural queries are bounded, cached in context, and flagged when redundant. |
| **passed** | test_architecture_boundary_planning::test_invalid_selection_and_model_calls_fail_closed | 86 | Verifies that invalid model selection fails closed with model_or_schema_error and an empty plan. |
| **passed** | test_architecture_boundary_planning::test_token_admission_is_preserved | 90 | Verifies that token admission stops planning before any model call when the budget is exhausted. |
| **passed** | test_architecture_boundary_planning::test_planning_timeout_does_not_become_success | 86 | Verifies that a planning timeout terminates as time_limit with no model calls and no plan. |
| **failed** | test_architecture_boundary_planning::test_local_configuration_defaults_levels_and_parent_compatibility | 4 | Verifies that local boundary configuration defaults to 12 planned investigations and stays parent-compatible. Error:  +  where False = isinstance(BoundaryConfig(provider_request_timeout_seconds=90, max_provider_retries=4, provider_request_interval_seconds=0, provi...tions=15, max_component_probes_per_group_pair=2, max_integration_scan_files=60, max_integr |
| **passed** | test_architecture_boundary_planning::test_same_candidates_reordered_are_not_reported_as_replacements | 100 | Verifies that reordered identical candidates are not reported as selection replacements. |
| **passed** | test_architecture_boundary_planning::test_graph_connects_synthesis_and_finalization_and_runner_preserves_json_contract | 105 | Verifies that the graph connects synthesis and finalize and the runner preserves the JSON output contract. |

##### architecture/test_architecture_boundary_reasoning.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_reasoning::test_bidirectional_components_can_be_legitimate_or_contradict_an_inferred_interface[False] | 121 | Verifies that bidirectional components are legitimate without private access or finding candidates with it. |
| **passed** | test_architecture_boundary_reasoning::test_bidirectional_components_can_be_legitimate_or_contradict_an_inferred_interface[True] | 125 | Verifies that bidirectional components are legitimate without private access or finding candidates with it. |
| **passed** | test_architecture_boundary_reasoning::test_additional_source_is_requested_when_initial_windows_do_not_show_the_contract | 148 | Verifies that additional source is requested when initial windows do not show the contract, closing no_finding. |
| **passed** | test_architecture_boundary_reasoning::test_missing_implementation_and_boundary_evidence_can_close_inconclusive | 120 | Verifies that missing implementation and boundary evidence closes inconclusive with limitations and no candidates. |
| **passed** | test_architecture_boundary_reasoning::test_investigation_prompt_requires_inference_and_positive_scoped_legitimacy_without_named_patterns_as_proof | 4 | Verifies that the investigation prompt requires inference and positive scoped legitimacy, not named patterns as proof. |

##### architecture/test_architecture_boundary_runner.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_runner::test_runner_uses_the_corresponding_agent_package[architecture_boundary] | 5 | Verifies that the runner imports its agent, schemas, and config from the corresponding agent package. |
| **passed** | test_architecture_boundary_runner::test_runner_uses_the_corresponding_agent_package[architecture_boundary_doc_driven] | 5 | Verifies that the runner imports its agent, schemas, and config from the corresponding agent package. |
| **skipped** | test_architecture_boundary_runner::test_doc_driven_loads_canonical_context_into_request[architecture_boundary] | 6 | Verifies that the doc-driven runner loads canonical context into the audit request documented_architecture. Error: sin motivo registrado |
| **failed** | test_architecture_boundary_runner::test_doc_driven_loads_canonical_context_into_request[architecture_boundary_doc_driven] | 10 | Verifies that the doc-driven runner loads canonical context into the audit request documented_architecture. Error:   Use -v to get more diff |
| **skipped** | test_architecture_boundary_runner::test_doc_driven_without_context_does_not_load_a_default_file[architecture_boundary] | 5 | Verifies that without context the doc-driven runner leaves documented_architecture as None and loads no default file. Error: sin motivo registrado |
| **passed** | test_architecture_boundary_runner::test_doc_driven_without_context_does_not_load_a_default_file[architecture_boundary_doc_driven] | 8 | Verifies that without context the doc-driven runner leaves documented_architecture as None and loads no default file. |
| **passed** | test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary-readable] | 75 | Verifies that the output file retains the complete result in UTF-8 for both readable and JSON modes. |
| **passed** | test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary-json] | 75 | Verifies that the output file retains the complete result in UTF-8 for both readable and JSON modes. |
| **passed** | test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary_doc_driven-readable] | 73 | Verifies that the output file retains the complete result in UTF-8 for both readable and JSON modes. |
| **passed** | test_architecture_boundary_runner::test_output_file_retains_complete_result_in_utf8[architecture_boundary_doc_driven-json] | 78 | Verifies that the output file retains the complete result in UTF-8 for both readable and JSON modes. |

##### architecture/test_architecture_boundary_synthesis.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_boundary_synthesis::test_exact_duplicates_combine_evidence_and_origins_without_mutating_conclusions | 4 | Verifies that exact duplicate candidates combine evidence and origins without mutating original conclusions. |
| **passed** | test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference0] | 4 | Verifies that candidates differing in boundary, dependency, criterion, severity, or justification are not merged despite shared paths. |
| **passed** | test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference1] | 5 | Verifies that candidates differing in boundary, dependency, criterion, severity, or justification are not merged despite shared paths. |
| **passed** | test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference2] | 6 | Verifies that candidates differing in boundary, dependency, criterion, severity, or justification are not merged despite shared paths. |
| **passed** | test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference3] | 4 | Verifies that candidates differing in boundary, dependency, criterion, severity, or justification are not merged despite shared paths. |
| **passed** | test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference4] | 6 | Verifies that candidates differing in boundary, dependency, criterion, severity, or justification are not merged despite shared paths. |
| **passed** | test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference5] | 4 | Verifies that candidates differing in boundary, dependency, criterion, severity, or justification are not merged despite shared paths. |
| **passed** | test_architecture_boundary_synthesis::test_shared_paths_and_local_ids_do_not_merge_different_claims[difference6] | 4 | Verifies that candidates differing in boundary, dependency, criterion, severity, or justification are not merged despite shared paths. |
| **passed** | test_architecture_boundary_synthesis::test_generated_ids_do_not_collide_with_existing_model_ids | 5 | Verifies that generated candidate ids do not collide with existing model ids. |
| **passed** | test_architecture_boundary_synthesis::test_finalize_retains_original_results_ledger_and_provisional_candidate_fields | 90 | Verifies that finalize retains original results, ledger, and provisional candidate fields with insufficient_evidence status. |
| **passed** | test_architecture_boundary_synthesis::test_real_graph_without_findings_preserves_conclusions_and_phase_accounting[no_finding] | 112 | Verifies that the real graph without findings preserves conclusions and per-phase accounting. |
| **passed** | test_architecture_boundary_synthesis::test_real_graph_without_findings_preserves_conclusions_and_phase_accounting[inconclusive] | 111 | Verifies that the real graph without findings preserves conclusions and per-phase accounting. |
| **passed** | test_architecture_boundary_synthesis::test_abstention_still_reaches_synthesis_and_finalize_without_extra_calls | 97 | Verifies that abstention still reaches synthesis and finalize with no extra model calls and no findings. |

##### architecture/test_architecture_context_agent.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_agent::test_direct_endpoint_completes_exploration_and_retains_documentary_gaps | 444 | Verifies that the direct endpoint completes exploration retaining documentary gaps, commit, and exact quotes. |
| **passed** | test_architecture_context_agent::test_direct_input_rejects_narrative_overrides_and_invalid_commit | 262 | Verifies that direct input rejects narrative overrides and invalid commits with 422 responses. |
| **passed** | test_architecture_context_agent::test_complete_documentary_coverage_remains_native | 403 | Verifies that complete documentary coverage returns 200, complete status, seven knowledge items, and no pending categories. |
| **passed** | test_architecture_context_agent::test_empty_documentation_is_partial_without_model_calls | 433 | Verifies that empty documentation returns partial status with no knowledge and all seven categories pending. |

##### architecture/test_architecture_context_discovery.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_discovery::test_langgraph_discovery_reads_only_metadata_and_returns_sorted_catalog | 391 | Verifies that LangGraph discovery reads only metadata and returns a sorted catalog without leaking source content. |
| **passed** | test_architecture_context_discovery::test_discovery_fetches_all_pages_without_expanding_planner_context | 727 | Verifies that discovery fetches all pages sorted by path without expanding the planner retrieval context. |
| **passed** | test_architecture_context_discovery::test_discovery_isolates_repositories_and_commits | 852 | Verifies that discovery isolates repositories and commits, erroring with an empty catalog on mismatch. |
| **passed** | test_architecture_context_discovery::test_empty_index_is_valid_but_still_checks_identity | 245 | Verifies that an empty index is a valid ready result but identity mismatches still error. |
| **passed** | test_architecture_context_discovery::test_unknown_index_is_not_an_empty_success | 380 | Verifies that an unknown index errors explicitly instead of reporting an empty success. |
| **passed** | test_architecture_context_discovery::test_failed_page_clears_stale_and_partial_catalog[error0] | 394 | Verifies that a failed discovery page clears stale and partial catalogs into an explicit error state. |
| **passed** | test_architecture_context_discovery::test_failed_page_clears_stale_and_partial_catalog[error1] | 385 | Verifies that a failed discovery page clears stale and partial catalogs into an explicit error state. |
| **passed** | test_architecture_context_discovery::test_inconsistent_page_identity_is_rejected | 397 | Verifies that inconsistent page identity is rejected with an error status and empty documents. |

##### architecture/test_architecture_context_extraction.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_extraction::test_empty_section_is_processed_and_coverage_is_assessed_once | 13 | Verifies that an empty section is processed with no knowledge and coverage not run. |
| **passed** | test_architecture_context_extraction::test_adr_navigation_metadata_is_processed_without_inventing_claims | 5 | Verifies that ADR navigation metadata is processed as completed without inventing claims or coverage. |
| **passed** | test_architecture_context_extraction::test_adr_prose_below_metadata_still_requires_extraction | 4 | Verifies that ADR prose below metadata still requires extraction and is not metadata-only. |
| **passed** | test_architecture_context_extraction::test_rejected_section_is_retried_once_with_original_evidence | 20 | Verifies that a rejected section is retried once with the original evidence payload. |
| **passed** | test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates0-plan_retrieval] | 4 | Verifies that extraction routing continues only with pending needs and no failure status. |
| **passed** | test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates1-__end__] | 4 | Verifies that extraction routing continues only with pending needs and no failure status. |
| **passed** | test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates2-__end__] | 4 | Verifies that extraction routing continues only with pending needs and no failure status. |
| **passed** | test_architecture_context_extraction::test_extraction_route_continues_only_with_pending_needs_and_no_failure[updates3-__end__] | 4 | Verifies that extraction routing continues only with pending needs and no failure status. |
| **passed** | test_architecture_context_extraction::test_diversity_continuation_respects_iteration_limit_and_information_gain | 4 | Verifies that diversity continuation respects the iteration limit and stops without information gain. |
| **passed** | test_architecture_context_extraction::test_workflow_explores_unread_sources_after_complete_coverage | 17 | Verifies that the workflow explores unread sources after complete coverage with diversity enabled. |
| **failed** | test_architecture_context_extraction::test_extraction_exception_is_logged_and_empty_knowledge_skips_coverage | 6577 | Verifies that an extraction exception is logged and empty knowledge skips coverage entirely. Error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5D94E7A0>.text |
| **failed** | test_architecture_context_extraction::test_invalid_citation_does_not_discard_valid_claim_or_prior_knowledge | 29 | Verifies that an invalid citation does not discard the valid claim or prior knowledge, leaving the section partial. Error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5D94ECF0>.text |
| **passed** | test_architecture_context_extraction::test_malformed_category_does_not_discard_other_category_assessments | 22 | Verifies that a malformed category assessment fails coverage without discarding other categories. |
| **passed** | test_architecture_context_extraction::test_partial_section_recovers_without_losing_accepted_claims | 25 | Verifies that a partial section recovers on retry without losing already accepted claims. |
| **passed** | test_architecture_context_extraction::test_dense_detail_review_is_additive_and_budgeted_across_rounds[0] | 33 | Verifies that dense detail review is additive and budgeted once across rounds without duplicating claims. |
| **passed** | test_architecture_context_extraction::test_dense_detail_review_is_additive_and_budgeted_across_rounds[1] | 27 | Verifies that dense detail review is additive and budgeted once across rounds without duplicating claims. |
| **passed** | test_architecture_context_extraction::test_omitted_section_is_retried_alone_once_without_reprocessing_accepted_peer[True] | 29 | Verifies that an omitted section is retried alone once without reprocessing its accepted peer section. |
| **passed** | test_architecture_context_extraction::test_omitted_section_is_retried_alone_once_without_reprocessing_accepted_peer[False] | 22 | Verifies that an omitted section is retried alone once without reprocessing its accepted peer section. |
| **passed** | test_architecture_context_extraction::test_relationship_support_excludes_unprocessed_evidence_and_keeps_categories | 3 | Verifies that relationship support excludes unprocessed evidence while keeping categories intact. |
| **passed** | test_architecture_context_extraction::test_relationship_source_compaction_preserves_catalog_ranges_and_statuses | 4 | Verifies that relationship source compaction preserves catalog ranges, documents, and statuses. |
| **passed** | test_architecture_context_extraction::test_relationship_context_does_not_change_other_assessments_or_force_coverage | 9 | Verifies that relationship context does not change other assessments or force coverage. |
| **passed** | test_architecture_context_extraction::test_original_line_ranges_reconstruct_markdown_table_and_mermaid_verbatim | 24 | Verifies that original line ranges reconstruct Markdown table and Mermaid content verbatim. |
| **passed** | test_architecture_context_extraction::test_absolute_line_payload_and_literal_reconstruction[A paragraph describes the gateway.\r\nAnother paragraph.\r\n] | 4 | Verifies that absolute line payloads reconstruct paragraph, table, and Mermaid content literally or reject it. |
| **passed** | test_architecture_context_extraction::test_absolute_line_payload_and_literal_reconstruction[\| Operation \| Result \|\n\|---\|---\|\n\| route \| response \|\n] | 16 | Verifies that absolute line payloads reconstruct paragraph, table, and Mermaid content literally or reject it. |
| **passed** | test_architecture_context_extraction::test_absolute_line_payload_and_literal_reconstruction[```mermaid\ngraph TD\n  A-->B\n```] | 14 | Verifies that absolute line payloads reconstruct paragraph, table, and Mermaid content literally or reject it. |
| **passed** | test_architecture_context_extraction::test_empty_or_heading_only_evidence_is_rejected[   \n\t\n] | 5 | Verifies that empty or heading-only evidence is rejected with errors and no accepted claims. |
| **passed** | test_architecture_context_extraction::test_empty_or_heading_only_evidence_is_rejected[## Gateway\n] | 4 | Verifies that empty or heading-only evidence is rejected with errors and no accepted claims. |
| **passed** | test_architecture_context_extraction::test_empty_or_heading_only_evidence_is_rejected[Gateway\n=======\n] | 5 | Verifies that empty or heading-only evidence is rejected with errors and no accepted claims. |
| **passed** | test_architecture_context_extraction::test_coverage_receives_full_catalog_and_pending_sources_not_just_generic_claims | 29 | Verifies that coverage receives the full catalog and pending sources, not just generic claims. |
| **passed** | test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[aims to keep modules independent-unspecified] | 16 | Verifies that the extraction prompt separates goals and behavior from normative rules without strengthening language. |
| **passed** | test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[requests are routed through the gateway-unspecified] | 19 | Verifies that the extraction prompt separates goals and behavior from normative rules without strengthening language. |
| **passed** | test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[HTTP is not implemented-unspecified] | 19 | Verifies that the extraction prompt separates goals and behavior from normative rules without strengthening language. |
| **passed** | test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[the server does not expose HTTP-unspecified] | 25 | Verifies that the extraction prompt separates goals and behavior from normative rules without strengthening language. |
| **passed** | test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[all clients MUST authenticate-required] | 19 | Verifies that the extraction prompt separates goals and behavior from normative rules without strengthening language. |
| **passed** | test_architecture_context_extraction::test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior[clients MUST NOT bypass authentication-prohibited] | 18 | Verifies that the extraction prompt separates goals and behavior from normative rules without strengthening language. |
| **passed** | test_architecture_context_extraction::test_normative_prompt_separates_permissions_and_prohibitions_without_rewriting_evidence | 17 | Verifies that the normative prompt separates allowed and prohibited claims without rewriting evidence quotes. |
| **passed** | test_architecture_context_extraction::test_compact_coverage_across_rounds_preserves_all_claims_and_large_evidence | 66 | Verifies that compact coverage across rounds preserves all 122 claims and large evidence verbatim. |
| **failed** | test_architecture_context_extraction::test_compact_coverage_overflow_is_explicit_and_does_not_truncate | 17 | Verifies that compact coverage overflow fails explicitly with no claims truncated or omitted. Error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5C123850>.text |
| **failed** | test_architecture_context_extraction::test_cross_section_evidence_ids_are_rejected_and_section_is_failed | 21 | Verifies that cross-section evidence ids are rejected and the section is marked failed. Error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5C120950>.text |
| **passed** | test_architecture_context_extraction::test_extraction_batches_twelve_sections_without_truncating | 39 | Verifies that extraction batches sections without truncating and marks every section completed. |
| **passed** | test_architecture_context_extraction::test_quote_accepts_original_lines_not_model_reformatted_text | 16 | Verifies that quotes accept original lines only, not model-reformatted text. |
| **passed** | test_architecture_context_extraction::test_model_none_preserves_accumulated_knowledge_and_categories | 8 | Verifies that with no model, accumulated knowledge and covered categories are preserved unchanged. |
| **failed** | test_architecture_context_extraction::test_coverage_exception_is_logged_and_call_has_coverage_stage | 17 | Verifies that a coverage exception is logged, stages are recorded, and prior knowledge is preserved. Error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F5C15FC50>.text |
| **passed** | test_architecture_context_extraction::test_category_coverage_splits_large_corpus_without_dropping_claims | 15 | Verifies that category coverage splits a large corpus across all seven categories without dropping claims. |
| **passed** | test_architecture_context_extraction::test_category_coverage_rejects_response_for_different_category | 9 | Verifies that a coverage response for a different category fails without discarding prior knowledge. |
| **passed** | test_architecture_context_extraction::test_architecture_context_stops_after_one_round_with_budgets_disabled | 6 | Verifies that architecture context stops after one round when budgets are disabled. |

##### architecture/test_architecture_context_extraction_evaluation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_extraction_evaluation::test_score_separates_information_from_classification_and_does_not_double_count | 6 | Verifies that scoring separates information from classification and flags semantic review without double counting. |
| **passed** | test_architecture_context_extraction_evaluation::test_keywords_without_correct_evidence_do_not_count[False] | 4 | Verifies that keyword matches without correct evidence do not count as candidate matches. |
| **passed** | test_architecture_context_extraction_evaluation::test_keywords_without_correct_evidence_do_not_count[True] | 6 | Verifies that keyword matches without correct evidence do not count as candidate matches. |
| **passed** | test_architecture_context_extraction_evaluation::test_missing_retrieval_is_not_reported_as_extraction_failure | 4 | Verifies that missing retrieval is scored as not_retrieved, not as an extraction failure. |
| **passed** | test_architecture_context_extraction_evaluation::test_changed_source_is_rejected_before_evaluation | 6 | Verifies that a changed source sample is rejected with a mismatch before evaluation runs. |
| **passed** | test_architecture_context_extraction_evaluation::test_cli_does_not_construct_models_without_explicit_real_flag | 10 | Verifies that the evaluation CLI does not construct models without the explicit real flag. |

##### architecture/test_architecture_context_finalization.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_finalization::test_final_node_preserves_valid_knowledge_and_confirms_seven_categories | 30 | Verifies that the final node preserves valid knowledge, consulted documents, and confirms all seven categories. |
| **passed** | test_architecture_context_finalization::test_partial_coverage_retains_only_individually_confirmed_categories[False] | 5 | Verifies that partial coverage retains only individually confirmed categories in a failed-assessment result. |
| **passed** | test_architecture_context_finalization::test_partial_coverage_retains_only_individually_confirmed_categories[True] | 5 | Verifies that partial coverage retains only individually confirmed categories in a failed-assessment result. |
| **passed** | test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[quote] | 5 | Verifies that an invalid claim is dropped without discarding valid claims or repairing evidence. |
| **passed** | test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[range] | 5 | Verifies that an invalid claim is dropped without discarding valid claims or repairing evidence. |
| **passed** | test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[section] | 4 | Verifies that an invalid claim is dropped without discarding valid claims or repairing evidence. |
| **passed** | test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[ids] | 5 | Verifies that an invalid claim is dropped without discarding valid claims or repairing evidence. |
| **passed** | test_architecture_context_finalization::test_invalid_claim_does_not_discard_valid_claims_or_repair_evidence[blank] | 5 | Verifies that an invalid claim is dropped without discarding valid claims or repairing evidence. |
| **passed** | test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[repository_id-foreign] | 6 | Verifies that section provenance must match index repository, commit, hash, path, and line ranges. |
| **passed** | test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[commit-other] | 4 | Verifies that section provenance must match index repository, commit, hash, path, and line ranges. |
| **passed** | test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[index_id-other] | 5 | Verifies that section provenance must match index repository, commit, hash, path, and line ranges. |
| **passed** | test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[content_hash-other] | 5 | Verifies that section provenance must match index repository, commit, hash, path, and line ranges. |
| **passed** | test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[path-invented.md] | 4 | Verifies that section provenance must match index repository, commit, hash, path, and line ranges. |
| **passed** | test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[line_count-6] | 6 | Verifies that section provenance must match index repository, commit, hash, path, and line ranges. |
| **passed** | test_architecture_context_finalization::test_section_provenance_must_match_index_document_and_text[end_line-5] | 5 | Verifies that section provenance must match index repository, commit, hash, path, and line ranges. |
| **passed** | test_architecture_context_finalization::test_invalid_issue_references_are_reported_without_removing_valid_claims[section] | 5 | Verifies that invalid issue references are reported while valid claims and knowledge are retained. |
| **passed** | test_architecture_context_finalization::test_invalid_issue_references_are_reported_without_removing_valid_claims[document] | 6 | Verifies that invalid issue references are reported while valid claims and knowledge are retained. |
| **passed** | test_architecture_context_finalization::test_early_termination_keeps_valid_knowledge_but_never_reports_complete | 5 | Verifies that early termination keeps valid knowledge as partial, never complete, with all categories pending. |
| **passed** | test_architecture_context_finalization::test_discovery_failure_has_a_failed_final_result_without_invented_sources | 4 | Verifies that a discovery failure yields a failed final result with no invented sources or knowledge. |
| **passed** | test_architecture_context_finalization::test_result_contract_rejects_complete_with_failed_assessment | 7 | Verifies that the result contract rejects complete status when the coverage assessment failed. |
| **passed** | test_architecture_context_finalization::test_category_rationale_survives_canonical_export_and_legacy_artifacts | 5 | Verifies that category rationale survives canonical export and legacy artifacts without inventing coverage. |
| **passed** | test_architecture_context_finalization::test_duplicate_section_ids_are_not_silently_resolved | 5 | Verifies that duplicate section ids fail finalization instead of being silently resolved. |
| **passed** | test_architecture_context_finalization::test_catalog_document_must_belong_to_the_trusted_index[repository_id] | 5 | Verifies that catalog documents must belong to the trusted index by repository, commit, and index id. |
| **passed** | test_architecture_context_finalization::test_catalog_document_must_belong_to_the_trusted_index[commit] | 5 | Verifies that catalog documents must belong to the trusted index by repository, commit, and index id. |
| **passed** | test_architecture_context_finalization::test_catalog_document_must_belong_to_the_trusted_index[index_id] | 5 | Verifies that catalog documents must belong to the trusted index by repository, commit, and index id. |
| **passed** | test_architecture_context_finalization::test_foreign_section_does_not_discard_other_valid_documentary_knowledge | 7 | Verifies that a foreign section fails only itself while other valid documentary knowledge is retained. |

##### architecture/test_architecture_context_observability.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_observability::test_heading_only_claim_emits_rejected_event | 16 | Verifies that a heading-only claim emits a rejected event with the heading_only error code. |
| **passed** | test_architecture_context_observability::test_coverage_not_run_emits_event_when_payload_exceeds_limit | 18 | Verifies that coverage-not-run emits an event with the exhaustion code when the payload exceeds the limit. |
| **passed** | test_architecture_context_observability::test_claim_rejection_reaches_execution_buffer_and_trace_sink | 17 | Verifies that claim rejection events reach both the execution buffer and the trace sink. |
| **passed** | test_architecture_context_observability::test_finalization_emits_status_once | 6 | Verifies that finalization emits its status event exactly once with the complete execution status. |

##### architecture/test_architecture_context_planning.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_planning::test_langgraph_planner_returns_only_structured_plan_and_accounts_usage | 10 | Verifies that the LangGraph planner returns only a structured plan, accounts usage, and hides internal fields. |
| **passed** | test_architecture_context_planning::test_diversity_mode_can_enrich_covered_categories_without_changing_coverage | 10 | Verifies that diversity mode enriches covered categories without changing coverage or mutating state. |
| **passed** | test_architecture_context_planning::test_planner_receives_actual_coverage_gaps_and_preserves_lexical_queries | 8 | Verifies that the planner receives actual coverage gaps and preserves lexical queries verbatim. |
| **passed** | test_architecture_context_planning::test_later_invalid_plan_gets_one_validated_correction | 16 | Verifies that a later invalid plan gets exactly one validated correction turn with safe guidance. |
| **passed** | test_architecture_context_planning::test_contextual_plan_errors_have_safe_codes_and_correction_remains_bounded[task0-retrieval_unknown_path] | 14 | Verifies that contextual plan errors carry safe codes without leaking paths and correction stays bounded to one call. |
| **passed** | test_architecture_context_planning::test_contextual_plan_errors_have_safe_codes_and_correction_remains_bounded[task1-retrieval_repeated_operation] | 15 | Verifies that contextual plan errors carry safe codes without leaking paths and correction stays bounded to one call. |
| **passed** | test_architecture_context_planning::test_contextual_plan_errors_have_safe_codes_and_correction_remains_bounded[task2-retrieval_nonpending_category] | 16 | Verifies that contextual plan errors carry safe codes without leaking paths and correction stays bounded to one call. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks0] | 10 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks1] | 11 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks2] | 8 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks3] | 11 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks4] | 13 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks5] | 15 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks6] | 11 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks7] | 9 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_invalid_plans_are_rejected_without_llm_correction_calls[tasks8] | 11 | Verifies that invalid plans are rejected with ValidationError and no LLM correction calls. |
| **passed** | test_architecture_context_planning::test_prior_retrieval_and_pending_needs_are_used_without_extracting | 20 | Verifies that prior retrieval and pending needs feed planning without extracting or repeating queries. |
| **passed** | test_architecture_context_planning::test_previous_plan_is_not_repeated | 11 | Verifies that repeating a previous retrieval plan is rejected as a repeated retrieval. |
| **passed** | test_architecture_context_planning::test_empty_catalog_or_no_pending_needs_skips_model[change0] | 5 | Verifies that an empty catalog or no pending needs skips the model with an empty plan. |
| **passed** | test_architecture_context_planning::test_empty_catalog_or_no_pending_needs_skips_model[change1] | 8 | Verifies that an empty catalog or no pending needs skips the model with an empty plan. |
| **passed** | test_architecture_context_planning::test_discovery_failure_is_not_treated_as_empty_catalog | 6 | Verifies that a discovery failure raises unavailable instead of being treated as an empty catalog. |
| **passed** | test_architecture_context_planning::test_shared_call_budget_applies_across_iterations | 27 | Verifies that the shared call budget applies across planning iterations and then returns an empty plan. |
| **passed** | test_architecture_context_planning::test_architecture_context_cannot_opt_out_of_global_call_budget | 7 | Verifies that architecture context cannot opt out of the global model call budget. |
| **passed** | test_architecture_context_planning::test_shared_token_budget_blocks_provider | 10 | Verifies that an exhausted shared token budget blocks the provider with a specific error. |
| **passed** | test_architecture_context_planning::test_later_round_budget_stop_preserves_accumulated_state | 7 | Verifies that a later-round budget stop returns an empty plan and preserves accumulated state. |
| **passed** | test_architecture_context_planning::test_global_disabled_budgets_allow_later_planning_past_ledger_limit | 10 | Verifies that globally disabled budgets allow later planning past the local ledger limit. |
| **passed** | test_architecture_context_planning::test_large_catalog_is_compact_and_still_prioritizes_architecture_paths | 30 | Verifies that a large catalog is compacted within context limits while prioritizing architecture paths. |
| **passed** | test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[architectural_style-architecture.md] | 8 | Verifies that catalog priority tracks pending categories, putting the pending category path first. |
| **passed** | test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[components-components.md] | 9 | Verifies that catalog priority tracks pending categories, putting the pending category path first. |
| **passed** | test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[responsibilities-responsibilities.md] | 9 | Verifies that catalog priority tracks pending categories, putting the pending category path first. |
| **passed** | test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[relationships-relationships.md] | 10 | Verifies that catalog priority tracks pending categories, putting the pending category path first. |
| **passed** | test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[constraints-constraints.md] | 12 | Verifies that catalog priority tracks pending categories, putting the pending category path first. |
| **passed** | test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[interfaces_and_contracts-contracts.md] | 12 | Verifies that catalog priority tracks pending categories, putting the pending category path first. |
| **passed** | test_architecture_context_planning::test_catalog_priority_tracks_pending_categories[architectural_decisions-decisions.md] | 8 | Verifies that catalog priority tracks pending categories, putting the pending category path first. |
| **passed** | test_architecture_context_planning::test_planned_and_executed_tasks_are_not_conflated_with_recovered_sections | 9 | Verifies that planned-not-executed and executed tasks are kept distinct from recovered sections. |
| **passed** | test_architecture_context_planning::test_prompt_history_is_bounded_but_duplicate_validation_uses_full_history | 24 | Verifies that prompt history is bounded while duplicate validation still uses the full history. |
| **passed** | test_architecture_context_planning::test_planning_context_ignores_claim_volume_but_keeps_open_reference_and_task | 31 | Verifies that planning context ignores claim volume but keeps open references and the current task. |
| **passed** | test_architecture_context_planning::test_planner_consumes_retrieval_outcomes_without_confusing_limits_with_execution | 15 | Verifies that the planner consumes retrieval outcomes without mistaking limits for execution or repeats. |

##### architecture/test_architecture_context_retrieval.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_retrieval::test_graph_reads_all_original_sections_with_provenance_and_no_git | 515 | Verifies that the graph reads all original sections with headings and provenance and without mutating state. |
| **passed** | test_architecture_context_retrieval::test_search_and_read_share_fragments_without_duplicate_results | 491 | Verifies that search and read share fragments without duplicate retained results. |
| **passed** | test_architecture_context_retrieval::test_empty_search_and_empty_document_are_valid_distinct_outcomes | 437 | Verifies that empty search and empty document are valid, distinct ok and no_results outcomes. |
| **passed** | test_architecture_context_retrieval::test_error_does_not_become_no_results_and_later_tasks_continue | 431 | Verifies that a read error stays an error, not no_results, and later tasks still succeed. |
| **passed** | test_architecture_context_retrieval::test_unknown_index_and_invalid_path_are_explicit_errors | 588 | Verifies that unknown index and invalid path are explicit errors with no tool calls or sections. |
| **passed** | test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits0-budget0] | 545 | Verifies that retrieval limits report as limited with an error, never as empty searches. |
| **passed** | test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits1-budget1] | 430 | Verifies that retrieval limits report as limited with an error, never as empty searches. |
| **passed** | test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits2-budget2] | 441 | Verifies that retrieval limits report as limited with an error, never as empty searches. |
| **passed** | test_architecture_context_retrieval::test_retrieval_limits_are_not_misreported_as_empty_searches[limits3-budget3] | 436 | Verifies that retrieval limits report as limited with an error, never as empty searches. |
| **passed** | test_architecture_context_retrieval::test_call_budget_persists_and_unexecuted_tasks_are_identified | 525 | Verifies that call budget persists across rounds and unexecuted tasks are identified as limited. |
| **passed** | test_architecture_context_retrieval::test_expired_deadline_prevents_source_calls | 719 | Verifies that an expired deadline prevents source calls and marks the task limited. |
| **passed** | test_architecture_context_retrieval::test_commit_isolation_and_stale_catalog_rejection | 926 | Verifies that commit isolation rejects stale catalogs and tags new results with the current commit. |
| **passed** | test_architecture_context_retrieval::test_foreign_repository_results_and_stale_sections_are_rejected | 847 | Verifies that foreign-repository results and stale sections are rejected as errors. |
| **passed** | test_architecture_context_retrieval::test_document_service_pages_and_rejects_unknown_exact_paths | 513 | Verifies that the document service pages full content and rejects unknown exact paths. |
| **passed** | test_architecture_context_retrieval::test_failed_later_read_page_preserves_only_valid_partial_results | 507 | Verifies that a failed later read page preserves only the valid partial results already retrieved. |
| **passed** | test_architecture_context_retrieval::test_identical_text_at_different_paths_preserves_both_origins | 710 | Verifies that identical text at different paths preserves both origins as distinct sections. |

##### architecture/test_architecture_context_runner.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_context_runner::test_usage_rollup_separates_retry_attempts_reported_and_estimated_tokens | 6 | Verifies that usage rollup separates retries, reported, accounted, estimated, and unknown-usage tokens. |
| **passed** | test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-False] | 540 | Verifies that metadata export writes document paths and index commit without reading JSON content. |
| **passed** | test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-True] | 401 | Verifies that metadata export writes document paths and index commit without reading JSON content. |
| **passed** | test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-file-False] | 454 | Verifies that metadata export writes document paths and index commit without reading JSON content. |
| **passed** | test_architecture_context_runner::test_runner_exports_metadata_state_without_reading_json[--output-file-True] | 378 | Verifies that metadata export writes document paths and index commit without reading JSON content. |
| **passed** | test_architecture_context_runner::test_node_error_returns_failure | 310 | Verifies that a node error returns failure code 1 with the inaccessible-index message. |
| **passed** | test_architecture_context_runner::test_output_and_database_validation_precedes_writes | 68 | Verifies that output and database validation run before any writes and preserve existing files. |
| **passed** | test_architecture_context_runner::test_direct_script_execution | 2396 | Verifies that direct script execution succeeds and prints discovery status with zero documents. |
| **passed** | test_architecture_context_runner::test_stdout_prints_full_report_without_json_file | 343 | Verifies that stdout prints the full report without creating any JSON file. |
| **passed** | test_architecture_context_runner::test_stdout_and_output_are_mutually_exclusive | 58 | Verifies that stdout and output options are mutually exclusive and write no file. |
| **passed** | test_architecture_context_runner::test_runner_executes_planner_and_exports_plan | 363 | Verifies that the runner executes the planner, exports the plan, and records node-started events. |
| **passed** | test_architecture_context_runner::test_runner_stops_after_one_round_without_followup_planning | 381 | Verifies that the runner stops after one round without follow-up planning and completes coverage. |
| **passed** | test_architecture_context_runner::test_runner_continues_for_pending_interfaces_and_accumulates_two_rounds[False] | 60491 | Verifies that the runner continues for pending interfaces and accumulates two complete rounds. |
| **passed** | test_architecture_context_runner::test_runner_continues_for_pending_interfaces_and_accumulates_two_rounds[True] | 60447 | Verifies that the runner continues for pending interfaces and accumulates two complete rounds. |
| **passed** | test_architecture_context_runner::test_default_export_is_canonical_final_result[--stdout] | 310 | Verifies that the default export is the canonical final result via stdout, output, or output-file destinations. |
| **passed** | test_architecture_context_runner::test_default_export_is_canonical_final_result[--output] | 301 | Verifies that the default export is the canonical final result via stdout, output, or output-file destinations. |
| **passed** | test_architecture_context_runner::test_default_export_is_canonical_final_result[--output-file] | 318 | Verifies that the default export is the canonical final result via stdout, output, or output-file destinations. |
| **passed** | test_architecture_context_runner::test_later_planner_failure_finalizes_and_exports_previous_valid_knowledge | 473 | Verifies that a later planner failure finalizes and exports previous valid knowledge without provider leak. |
| **passed** | test_architecture_context_runner::test_discovery_only_does_not_create_model | 530 | Verifies that discovery-only mode creates no model and prints zero discovery calls in usage. |
| **passed** | test_architecture_context_runner::test_stdout_no_trace_keeps_json_clean_and_prints_usage_summary | 485 | Verifies that stdout with --no-trace keeps JSON clean while printing the usage summary to stderr. |
| **passed** | test_architecture_context_runner::test_runner_prints_partial_usage_after_provider_failure | 426 | Verifies that the runner prints partial usage after a provider failure without leaking its payload. |
| **passed** | test_architecture_context_runner::test_empty_catalog_needs_no_credentials_and_has_empty_plan | 298 | Verifies that an empty catalog needs no credentials and exports an empty retrieval plan. |
| **passed** | test_architecture_context_runner::test_provider_failure_closes_client_and_returns_failure | 402 | Verifies that a provider failure closes the client, returns failure, and traces causes without leaking secrets. |
| **passed** | test_architecture_context_runner::test_no_trace_disables_operational_and_exception_traces[False] | 574 | Verifies that --no-trace disables operational and exception traces while keeping the failure message. |
| **passed** | test_architecture_context_runner::test_no_trace_disables_operational_and_exception_traces[True] | 510 | Verifies that --no-trace disables operational and exception traces while keeping the failure message. |
| **passed** | test_architecture_context_runner::test_runner_respects_global_finite_budget_and_preserves_failed_attempt_accounting | 454 | Verifies that the runner respects the global finite budget and preserves failed-attempt accounting. |
| **passed** | test_architecture_context_runner::test_output_override_reaches_both_model_settings_and_execution_limits | 484 | Verifies that the output-token override reaches both model settings and execution limits. |
| **passed** | test_architecture_context_runner::test_duplicate_planning_json_is_diagnosed_without_payload_leak | 464 | Verifies that duplicate-key planning JSON is diagnosed as invalid_json without leaking payload content. |
| **passed** | test_architecture_context_runner::test_runner_verifies_commit_and_keeps_selected_subdirectory | 501 | Verifies that the runner verifies the commit and keeps only the selected subdirectory documents. |

##### architecture/test_architecture_coverage.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[True-True] | 617 | Verifies that the frontend is investigated or explicitly left pending with explained coverage and no corrections. |
| **passed** | test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[True-False] | 473 | Verifies that the frontend is investigated or explicitly left pending with explained coverage and no corrections. |
| **passed** | test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[False-True] | 633 | Verifies that the frontend is investigated or explicitly left pending with explained coverage and no corrections. |
| **passed** | test_architecture_coverage::test_frontend_is_investigated_or_explicitly_left_pending[False-False] | 513 | Verifies that the frontend is investigated or explicitly left pending with explained coverage and no corrections. |

##### architecture/test_architecture_discovery.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_architecture_discovery::test_connected_candidates_require_adapter_implementation_not_only_import | 102 | Verifies that connected candidates require a real adapter implementation, not only an import. |
| **passed** | test_architecture_discovery::test_primary_connected_source_set_survives_context_fitting | 5 | Verifies that the primary connected source set survives context fitting without reduction. |
| **passed** | test_architecture_discovery::test_file_shaped_citation_alias_requires_one_inspected_source_range[0] | 98 | Verifies that a file-shaped citation alias resolves only with exactly one inspected source range. |
| **passed** | test_architecture_discovery::test_file_shaped_citation_alias_requires_one_inspected_source_range[1] | 101 | Verifies that a file-shaped citation alias resolves only with exactly one inspected source range. |
| **passed** | test_architecture_discovery::test_file_shaped_citation_alias_requires_one_inspected_source_range[2] | 150 | Verifies that a file-shaped citation alias resolves only with exactly one inspected source range. |
| **passed** | test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[False-False] | 189 | Verifies that a local pattern supports converging dependency links as hypothesis or supported without a fake runtime chain. |
| **passed** | test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[False-True] | 128 | Verifies that a local pattern supports converging dependency links as hypothesis or supported without a fake runtime chain. |
| **passed** | test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[True-False] | 109 | Verifies that a local pattern supports converging dependency links as hypothesis or supported without a fake runtime chain. |
| **passed** | test_architecture_discovery::test_local_pattern_supports_converging_dependency_links_without_fake_runtime_chain[True-True] | 98 | Verifies that a local pattern supports converging dependency links as hypothesis or supported without a fake runtime chain. |
| **passed** | test_architecture_discovery::test_endpoint_citations_do_not_establish_an_unresolved_or_reversed_connection | 104 | Verifies that endpoint citations alone do not establish an unresolved or reversed connection. |

##### architecture/test_diagram.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_diagram::test_multiple_views_and_deviations_are_traceable_and_reviewable | 93 | Verifies that multiple views and deviations are traceable, hash-linked, and reviewable. |
| **passed** | test_diagram::test_deviation_annotations_reject_unavailable_references[/deviations/99-node_ids0] | 115 | Verifies that deviation annotations referencing unavailable nodes or deviations are rejected. |
| **passed** | test_diagram::test_deviation_annotations_reject_unavailable_references[/deviations/0-node_ids1] | 100 | Verifies that deviation annotations referencing unavailable nodes or deviations are rejected. |
| **passed** | test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-existing organization] | 95 | Verifies that invalid diagram structure, nodes, and direction references are rejected. |
| **passed** | test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-existing nodes] | 87 | Verifies that invalid diagram structure, nodes, and direction references are rejected. |
| **passed** | test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-direction] | 85 | Verifies that invalid diagram structure, nodes, and direction references are rejected. |
| **passed** | test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-connection description] | 91 | Verifies that invalid diagram structure, nodes, and direction references are rejected. |
| **passed** | test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-existing group] | 80 | Verifies that invalid diagram structure, nodes, and direction references are rejected. |
| **passed** | test_diagram::test_invalid_structure_and_direction_rejected[<lambda>-unique\|Duplicate] | 78 | Verifies that invalid diagram structure, nodes, and direction references are rejected. |
| **passed** | test_diagram::test_diagram_inherits_evidence_and_new_types_are_reviewed | 92 | Verifies that the diagram inherits evidence from the report and new types become review targets. |
| **passed** | test_diagram::test_semantic_labels_require_linked_claim_and_interpretation_reviews | 153 | Verifies that semantic diagram labels require linked claim and interpretation reviews to be supported. |
| **passed** | test_diagram::test_hypothesis_uses_dashed_edges_without_upgrading_certainty | 110 | Verifies that hypotheses render with dashed edges without upgrading certainty in the Mermaid output. |
| **passed** | test_diagram::test_node_fill_and_border_represent_independent_judgments[supported-#15803d] | 84 | Verifies that node fill and border encode independent semantic judgments with parametrized colors. |
| **passed** | test_diagram::test_node_fill_and_border_represent_independent_judgments[overstated-#c2410c] | 86 | Verifies that node fill and border encode independent semantic judgments with parametrized colors. |
| **passed** | test_diagram::test_node_fill_and_border_represent_independent_judgments[contradicted-#b91c1c] | 95 | Verifies that node fill and border encode independent semantic judgments with parametrized colors. |
| **passed** | test_diagram::test_node_fill_and_border_represent_independent_judgments[insufficient_evidence-#64748b] | 93 | Verifies that node fill and border encode independent semantic judgments with parametrized colors. |
| **passed** | test_diagram::test_labels_cannot_inject_mermaid_nodes_html_or_directives | 86 | Verifies that labels cannot inject Mermaid nodes, HTML, or directives into rendered output. |
| **passed** | test_diagram::test_invalid_diagram_is_omitted_without_losing_valid_report | 86 | Verifies that an invalid diagram is omitted with an uncertainty while the valid report is kept. |
| **passed** | test_diagram::test_nested_dependency_and_runtime_references_are_resolved | 112 | Verifies that nested dependency and runtime references resolve to existing connections in Mermaid. |
| **passed** | test_diagram::test_cli_prints_diagram_and_keeps_json_machine_readable | 125 | Verifies that the CLI prints the Mermaid diagram while keeping JSON output machine-readable. |
| **passed** | test_diagram::test_architect_retains_diagram_without_an_extra_model_call | 152 | Verifies that the architect retains the original diagram without an extra model call. |
| **passed** | test_diagram::test_main_investigation_has_no_diagram_contract_or_automatic_selection | 142 | Verifies that the main investigation has no diagram contract field and no automatic diagram selection. |
| **passed** | test_diagram::test_changed_projection_is_not_exempt_from_semantic_scope_review | 87 | Verifies that a changed diagram projection is not exempt from semantic scope review. |
| **passed** | test_diagram::test_compact_composition_preserves_model_selection_and_native_output_limit | 135 | Verifies that compact composition preserves the model-selected nodes and the native output limit. |
| **passed** | test_diagram::test_composition_failure_preserves_report_and_guarantees_fallback_views[direction] | 117 | Verifies that composition failure preserves the report and guarantees fallback views. |
| **passed** | test_diagram::test_composition_failure_preserves_report_and_guarantees_fallback_views[provider] | 108 | Verifies that composition failure preserves the report and guarantees fallback views. |
| **passed** | test_diagram::test_composition_external_cancellation_propagates | 115 | Verifies that external cancellation during diagram composition propagates as CancelledError. |
| **passed** | test_diagram::test_missing_views_are_corrected_once_by_model | 127 | Verifies that missing diagram views are corrected once by the model with required-views guidance. |
| **passed** | test_diagram::test_fallback_adds_flow_only_for_explicit_supported_calls | 86 | Verifies that the fallback adds a flow view only for explicit supported calls. |
| **passed** | test_diagram::test_empty_connection_report_has_explicit_dependency_and_flow_limits | 81 | Verifies that an empty-connection report has explicit dependency and runtime-flow limitations. |
| **passed** | test_diagram::test_pipeline_composes_original_and_revised_views_before_their_reviews | 183 | Verifies that the pipeline composes original and revised views before their respective reviews. |
| **passed** | test_diagram::test_pipeline_selects_revised_diagram_with_matching_review_only | 137 | Verifies that the pipeline selects the revised diagram only when its review matches. |
| **passed** | test_diagram::test_runner_checkpoints_before_503_and_resumes_without_investigation | 755 | Verifies that the runner checkpoints before a 503 and resumes from the checkpoint without re-investigating. |
| **passed** | test_diagram::test_runner_routes_configured_diagram_model_only_to_composition | 335 | Verifies that the configured diagram model is routed only to composition, keeping other stages default. |

##### architecture/test_project_architecture_definition.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_project_architecture_definition.TestInput::test_defaults_mirror_cli_investigation | 5 | Verifies that definition defaults mirror CLI investigation limits, calls, and feature flags. |
| **passed** | test_project_architecture_definition.TestInput::test_invalid_input_is_422 | 8 | Verifies that invalid pipeline input raises InvalidConfigError as a 422. |
| **passed** | test_project_architecture_definition.TestRegistry::test_project_architecture_registered_with_three_stages | 5 | Verifies that project-architecture is registered with orientation, architecture, and semantic-validation stages. |
| **passed** | test_project_architecture_definition.TestRegistry::test_list_pipelines_sorted | 7 | Verifies that listed pipelines are returned sorted by name. |
| **passed** | test_project_architecture_definition.TestResolveModelSettings::test_explicit_config_passes_through | 18 | Verifies that explicit provider, model, temperature, key, and timeout configuration passes through. |
| **passed** | test_project_architecture_definition.TestResolveModelSettings::test_missing_name_is_422 | 6 | Verifies that a missing model name is rejected as a 422 requiring model.name. |
| **passed** | test_project_architecture_definition.TestResolveModelSettings::test_explicit_config_works_without_development_defaults | 9 | Verifies that explicit configuration works without development defaults. |
| **passed** | test_project_architecture_definition.TestResolveModelSettings::test_missing_development_defaults_still_reject_incomplete_config | 5 | Verifies that incomplete config is still rejected without development defaults. |
| **passed** | test_project_architecture_definition.TestWorkspaceGuard::test_root_outside_workspace_is_422 | 9 | Verifies that a root outside the shared workspace is rejected as a 422. |
| **passed** | test_project_architecture_definition.TestBuildProjectAgents::test_builds_three_agents_over_real_snapshot | 111 | Verifies that the definition builds orientation, architecture, and semantic-validation agents over a real snapshot. |
| **passed** | test_project_architecture_definition.TestBuildProjectAgents::test_closes_earlier_model_when_a_later_stage_fails | 84 | Verifies that earlier models are closed when a later stage setup fails. |
| **failed** | test_project_architecture_definition.TestHooksAdapter::test_tracks_rows_and_ignores_diagram_node | 7 | Verifies that execution rows are tracked in order and the diagram node is ignored. Error:     Failed and 'boom' in (('Error details withheld because their safety could not be verified.'))) |
| **failed** | test_project_architecture_definition.TestHooksAdapter::test_skipped_stage_closes_its_row_instead_of_hanging | 5 | Verifies that a skipped stage closes its execution row as failed instead of hanging. Error: AssertionError: assert 'Skipped' in (('Error details withheld because their safety could not be verified.')) |

##### architecture/test_relationship_coverage.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_relationship_coverage::test_one_supported_connection_does_not_cover_other_module_boundaries | 91 | Verifies that one supported connection does not cover other module boundaries still pending. |
| **passed** | test_relationship_coverage::test_explicit_unresolved_boundaries_close_as_uncertainty_without_invented_edges | 92 | Verifies that explicitly unresolved boundaries close as uncertainty without invented edges. |
| **passed** | test_relationship_coverage::test_supported_missing_edge_resolves_coverage_and_false_isolation_is_rejected | 95 | Verifies that a supported missing edge resolves coverage while false isolation is rejected. |
| **passed** | test_relationship_coverage::test_omitted_investigations_become_review_targets_and_cannot_be_approved | 99 | Verifies that omitted investigations become review targets with pending paths and cannot be approved. |
| **passed** | test_relationship_coverage::test_receipts_cannot_claim_uninspected_files | 98 | Verifies that receipts cannot claim files that were never inspected. |
| **passed** | test_relationship_coverage::test_agent_forces_endpoint_recovery_and_then_resolves_connections | 310 | Verifies that forced endpoint recovery retrieves endpoint evidence and resolves all connections complete. |
| **passed** | test_relationship_coverage::test_agent_cannot_close_by_repeating_unresolved_and_records_budget_stop | 711 | Verifies that the agent cannot close by repeating unresolved relationships and records a budget-exhausted stop. |
| **passed** | test_relationship_coverage::test_failed_endpoint_is_explained_without_repeating_unavailable_reads | 306 | Verifies that a failed endpoint is explained as source-unavailable without repeating unavailable reads. |

#### agent-server-uncategorized (1 archivos · 19 tests)

##### (sin archivo)

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_routing_continues_after_a_limited_retrieval | 6 | Verifies that routing continues to plan another retrieval round after a limited retrieval when pending categories remain. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_routing_stops_when_a_round_adds_nothing | 6 | Verifies that routing ends with reason no_progress when a retrieval round adds no new sections or assertions. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_compact_sources_bounds_unretrieved_catalog | 7 | Verifies that compact sources bound the serialized catalog within the allowance while keeping referenced sections and counting omitted paths. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_unchanged_coverage_is_reused_without_model_calls | 28 | Verifies that a second extraction reuses all unchanged coverage assessments without any model calls. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_oversized_coverage_context_degrades_instead_of_aborting | 39 | Verifies that an oversized coverage catalog degrades gracefully and still completes all seven coverage assessments. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_truncated_extraction_batch_is_split_not_failed | 26 | Verifies that a batch truncated by the output token limit is split into smaller batches instead of failing extraction. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_schema_text_is_omitted_when_the_provider_enforces_it | 10 | Verifies that the schema text is omitted when the provider enforces structured output natively and included for custom models. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_invalid_plan_keeps_its_individually_valid_tasks | 20 | Verifies that an invalid retrieval task is dropped while its individually valid tasks are kept and reported back to the model. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_double_invalid_plan_falls_back_to_a_catalog_read | 15 | Verifies that after two invalid plans, retrieval falls back to reading the first catalog document instead of stopping. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_no_fallback_marks_planning_stopped_without_aborting | 15 | Verifies that when no catalog fallback remains, planning is marked stopped with an empty plan instead of aborting. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_claim_cap_is_off_by_default | 4 | Verifies that the architecture context config has no claim cap by default and a 32000 output token allowance. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_batch_size_follows_the_output_allowance | 9 | Verifies that sections per extraction batch grow with the output token allowance (6 at 4000, 12 at 32000). |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_no_progress_route_refreshes_stale_pending_rationale | 5 | Verifies that a no-progress round routes to refresh coverage when the pending rationale was reused, and ends otherwise. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_empty_plan_refreshes_stale_pending_rationale_before_closing | 8 | Verifies that an empty retrieval plan refreshes reused pending rationale before closing, unless planning already stopped. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_refresh_reassesses_only_reused_pending_categories | 23 | Verifies that coverage refresh reassesses only the reused pending categories and completes their assessments. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_failed_coverage_keeps_previous_valid_assessments | 30 | Verifies that a failed coverage reassessment keeps the previous valid assessments and covered categories. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_issue_with_unknown_document_reference_is_sanitized_not_rejected | 6 | Verifies that an issue referencing an unknown document is sanitized to known references instead of rejecting finalization. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_claim_selection_is_stratified_by_document | 6 | Verifies that claim selection under a cap picks claims stratified across documents instead of only the first document. |
| **passed** | tests.units.agent-server.architecture.test_architecture_context_v2::test_claim_cap_bounds_coverage_view_but_keeps_retained_knowledge | 34 | Verifies that the claim cap bounds only the coverage-assessment view while all extracted knowledge is retained. |

#### configuration (14 archivos · 105 tests)

##### configuration/test_agent_catalog.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_agent_catalog::test_missing_optional_development_agent_config_returns_no_defaults | 4 | Verifies that a missing optional development agent config returns no defaults. |
| **passed** | test_agent_catalog::test_agent_source_tree_contains_only_quality_implementations | 7 | Verifies that the agent source tree contains only the expected quality implementation packages. |
| **passed** | test_agent_catalog::test_catalog_covers_existing_configuration_and_real_hierarchy_without_changing_direct_execution | 72 | Verifies that the catalog covers existing configurations and the real hierarchy without changing direct execution. |
| **passed** | test_agent_catalog::test_backend_can_resolve_all_attribute_selections_into_valid_model_maps_and_callback_keys | 43 | Verifies that the backend can resolve all attribute selections into valid model maps and callback keys. |
| **passed** | test_agent_catalog::test_verification_suite_has_model_discovery_without_registering_generators | 40 | Verifies that the verification suite is discoverable for models without registering its generators as agents. |
| **passed** | test_agent_catalog::test_quality_contexts_are_explicit_for_hierarchies_shared_reports_and_non_audit_workflows | 88 | Verifies that quality contexts are explicit for hierarchies, shared reports and non-audit workflows. |
| **passed** | test_agent_catalog::test_all_details_resolve_public_settings_and_contracts_without_credentials_or_internal_config | 1660 | Verifies that all agent details resolve public settings and contracts without credentials or internal config. |
| **passed** | test_agent_catalog::test_maintainability_output_defaults_are_published_without_developer_controls | 870 | Verifies that maintainability output token defaults are published without exposing developer controls. |
| **passed** | test_agent_catalog::test_new_direct_registration_is_discovered_from_the_injected_registry | 169 | Verifies that a new direct registration is discovered from the injected registry in the catalog and schemas. |

##### configuration/test_agent_execution_observer.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_agent_execution_observer::test_same_observer_captures_and_reports_without_duplicating_lifecycle | 6 | Verifies that the same observer captures and reports without duplicating lifecycle events or losing pending ones. |
| **passed** | test_agent_execution_observer::test_disabled_observer_suppresses_inherited_capture_without_losing_parent | 6 | Verifies that a disabled observer suppresses inherited capture without losing the parent event. |
| **passed** | test_agent_execution_observer::test_legacy_paths_are_same_modules_not_duplicate_services | 6 | Verifies that legacy import paths alias the same modules instead of duplicate services. |

##### configuration/test_audit_configuration.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audit_configuration::test_drawer_schema_and_validation_use_runtime_contracts[maintainability-call_limits] | 62 | Verifies that the drawer schema and validation use the runtime contracts and resolved limits for each attribute. |
| **passed** | test_audit_configuration::test_drawer_schema_and_validation_use_runtime_contracts[security-security_config] | 38 | Verifies that the drawer schema and validation use the runtime contracts and resolved limits for each attribute. |
| **passed** | test_audit_configuration::test_drawer_schema_and_validation_use_runtime_contracts[functional_adequacy-functional_config] | 35 | Verifies that the drawer schema and validation use the runtime contracts and resolved limits for each attribute. |
| **passed** | test_audit_configuration::test_category_settings_cannot_expose_another_category_or_credentials | 20 | Verifies that category settings cannot expose another category's settings or credentials. |
| **passed** | test_audit_configuration::test_drawer_rejects_output_reservations_that_cannot_fit_provider_tpm[maintainability] | 31 | Verifies that the drawer rejects output reservations that cannot fit the provider tokens-per-minute limit. |
| **passed** | test_audit_configuration::test_drawer_rejects_output_reservations_that_cannot_fit_provider_tpm[security] | 29 | Verifies that the drawer rejects output reservations that cannot fit the provider tokens-per-minute limit. |
| **passed** | test_audit_configuration::test_drawer_rejects_output_reservations_that_cannot_fit_provider_tpm[functional_adequacy] | 27 | Verifies that the drawer rejects output reservations that cannot fit the provider tokens-per-minute limit. |

##### configuration/test_chat_model.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[gemini-google_genai-None] | 6 | Verifies that the native chat model uses existing providers with the correct native names and no SDK retries. |
| **passed** | test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[google-google_genai-None] | 6 | Verifies that the native chat model uses existing providers with the correct native names and no SDK retries. |
| **passed** | test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[openrouter-openai-https://openrouter.ai/api/v1] | 7 | Verifies that the native chat model uses existing providers with the correct native names and no SDK retries. |
| **passed** | test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[groq-openai-https://api.groq.com/openai/v1] | 4 | Verifies that the native chat model uses existing providers with the correct native names and no SDK retries. |
| **passed** | test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[openai-openai-None] | 6 | Verifies that the native chat model uses existing providers with the correct native names and no SDK retries. |
| **passed** | test_chat_model::test_native_chat_model_uses_existing_providers_without_sdk_retries[anthropic-anthropic-None] | 6 | Verifies that the native chat model uses existing providers with the correct native names and no SDK retries. |
| **passed** | test_chat_model::test_native_client_cleanup_deduplicates_aliases | 5 | Verifies that native client cleanup deduplicates aliased sync and async clients, closing each once. |
| **passed** | test_chat_model::test_native_limits_use_real_provider_fields_without_call_time_max_tokens[gemini-gemini-2.5-flash-max_output_tokens] | 226 | Verifies that native limits use real provider fields, apply timeout on the prepared model, and pass no call-time max tokens. |
| **passed** | test_chat_model::test_native_limits_use_real_provider_fields_without_call_time_max_tokens[openai-gpt-4o-mini-max_tokens] | 478 | Verifies that native limits use real provider fields, apply timeout on the prepared model, and pass no call-time max tokens. |

##### configuration/test_cli.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_cli::test_dev_limits_reload_to_source_and_configuration | 7 | Verifies that dev mode reloads from source and configuration directories on the configured port. |
| **passed** | test_cli::test_dev_settings_do_not_require_llm_api_key | 5 | Verifies that dev settings default to an empty LLM API key instead of requiring one. |
| **passed** | test_cli::test_dev_runs_with_real_settings_without_a_model_key | 6 | Verifies that dev runs with real settings and its configured port without requiring a model API key. |

##### configuration/test_functional_audit_configuration.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_audit_configuration::test_functional_controls_derive_constraints_and_preserve_partial_quotas | 11 | Verifies that functional controls derive constraints from the owning config and preserve partial quotas. |
| **passed** | test_functional_audit_configuration::test_functional_configuration_endpoint_validates_transversal_controls | 34 | Verifies that the functional configuration endpoint validates transversal controls and rejects invalid values. |
| **passed** | test_functional_audit_configuration::test_transversal_configuration_reaches_model_gateway_and_attribute_deadline | 142 | Verifies that transversal configuration reaches the model gateway and the attribute deadline without widening caps. |
| **failed** | test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[calls-4] | 14 | Verifies that configured budgets block real provider calls according to call, context and token limits. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **failed** | test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[context-0] | 9 | Verifies that configured budgets block real provider calls according to call, context and token limits. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **failed** | test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[local_tokens-0] | 14 | Verifies that configured budgets block real provider calls according to call, context and token limits. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **failed** | test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[shared_tokens-0] | 9 | Verifies that configured budgets block real provider calls according to call, context and token limits. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **failed** | test_functional_audit_configuration::test_configured_budgets_block_real_provider_calls[unlimited_tokens-1] | 14 | Verifies that configured budgets block real provider calls according to call, context and token limits. Error:     For further information visit https://errors.pydantic.dev/2.14/v/extra_forbidden |
| **passed** | test_functional_audit_configuration::test_explicit_functional_deadline_stops_both_modes_without_changing_their_selection[requirements0] | 276 | Verifies that an explicit functional deadline stops both modes without changing their selection. |
| **passed** | test_functional_audit_configuration::test_explicit_functional_deadline_stops_both_modes_without_changing_their_selection[requirements1] | 270 | Verifies that an explicit functional deadline stops both modes without changing their selection. |
| **passed** | test_functional_audit_configuration::test_provider_timeout_and_retry_overrides_bound_actual_attempts[timeout-1-1] | 275 | Verifies that provider timeout and retry overrides bound the actual provider attempt count. |
| **passed** | test_functional_audit_configuration::test_provider_timeout_and_retry_overrides_bound_actual_attempts[transient-0-1] | 131 | Verifies that provider timeout and retry overrides bound the actual provider attempt count. |
| **passed** | test_functional_audit_configuration::test_provider_timeout_and_retry_overrides_bound_actual_attempts[transient-1-2] | 117 | Verifies that provider timeout and retry overrides bound the actual provider attempt count. |
| **passed** | test_functional_audit_configuration::test_null_functional_patch_preserves_transport_timeout_and_exploratory_mode | 108 | Verifies that a null functional patch preserves the transport timeout and exploratory mode. |

##### configuration/test_global_provider_quotas.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_global_provider_quotas::test_concurrent_groups_and_another_process_share_one_rpm_window | 669 | Verifies that concurrent groups and another process share one global RPM window. |
| **passed** | test_global_provider_quotas::test_aggregate_tpm_settlement_expiry_and_old_receipts | 46 | Verifies that aggregate TPM settlement, window expiry and old receipts behave correctly. |
| **passed** | test_global_provider_quotas::test_same_model_uses_strictest_active_policy_and_other_models_are_independent | 33 | Verifies that the same model uses the strictest active policy while other models remain independent. |
| **passed** | test_global_provider_quotas::test_waiting_global_call_is_cancellable_without_a_request_reservation | 26 | Verifies that a waiting global call can be cancelled without creating a request reservation. |
| **passed** | test_global_provider_quotas::test_native_groups_direct_generation_and_probes_share_admission | 74 | Verifies that native groups, direct generation and probes share the same global admission scope. |
| **passed** | test_global_provider_quotas::test_access_probe_waits_for_the_same_global_window_before_contacting_provider | 1116 | Verifies that an access probe waits for the same global window before contacting the provider. |
| **passed** | test_global_provider_quotas::test_failed_and_cancelled_submitted_attempts_keep_global_reservations | 26 | Verifies that failed and cancelled submitted attempts keep their global quota reservations. |

##### configuration/test_groq_model.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_groq_model::test_groq_client_settings_and_async_generation | 20 | Verifies that Groq client settings are passed correctly and async generation delegates to the client. |
| **passed** | test_groq_model::test_switch_to_groq_requires_explicit_model | 5 | Verifies that switching to Groq requires an explicit model name. |
| **passed** | test_groq_model::test_request_overrides_reach_groq_client | 10 | Verifies that request overrides for model, key and timeout reach the Groq client. |
| **passed** | test_groq_model::test_yaml_groq_defaults_and_server_key | 11 | Verifies that YAML Groq defaults and the server key are used when no request override is given. |
| **passed** | test_groq_model::test_unknown_provider_still_rejected | 5 | Verifies that an unknown model provider is still rejected. |

##### configuration/test_model_access.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_model_access::test_access_probe_uses_explicit_model_and_key_and_sanitizes_failures | 22 | Verifies that the access probe uses the explicit model and key and sanitizes failures. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[400-422-rejected the verification request] | 17 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[401-403-rejected the credential] | 17 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[403-403-rejected the credential] | 17 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[404-404-Model not found] | 18 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[429-429-rate limit or quota] | 22 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[500-503-temporarily unavailable] | 16 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[503-503-temporarily unavailable] | 14 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_preserves_failure_category_without_provider_payload[504-504-timed out] | 24 | Verifies that the access probe preserves the failure category without leaking the provider payload. |
| **passed** | test_model_access::test_access_probe_classifies_sdk_and_deadline_timeouts[error0] | 27 | Verifies that the access probe classifies SDK and deadline timeouts as 504 without leaking the key. |
| **passed** | test_model_access::test_access_probe_classifies_sdk_and_deadline_timeouts[error1] | 35 | Verifies that the access probe classifies SDK and deadline timeouts as 504 without leaking the key. |
| **passed** | test_model_access::test_openai_and_openrouter_use_their_own_endpoints | 7 | Verifies that OpenAI and OpenRouter use their own endpoints with the configured parameters. |
| **passed** | test_model_access::test_google_applies_generation_parameters | 30 | Verifies that Google applies the generation parameters to the Gemini client configuration. |
| **passed** | test_model_access::test_anthropic_applies_saved_model_and_credentials | 10 | Verifies that Anthropic applies the saved model, credentials and generation parameters. |
| **passed** | test_model_access::test_backend_overrides_are_used_in_agent_construction | 21 | Verifies that backend model overrides are used when constructing the agent. |

##### configuration/test_node_verification.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_node_verification::test_detect_languages_and_fences | 9 | Verifies that languages are detected from extensions and fenced code is extracted. |
| **passed** | test_node_verification::test_writer_confines_node_tests | 9 | Verifies that the writer confines Node tests to the tests directory and rejects escapes. |
| **passed** | test_node_verification::test_install_uses_lock_ignore_scripts_and_clean_env | 13 | Verifies that installation uses the lockfile with ignore-scripts and a clean environment without secrets. |
| **passed** | test_node_verification::test_node_runner_pass_red_import_and_mixed_failures | 953 | Verifies that the Node runner classifies pass, violation and technical failures including import errors. |
| **passed** | test_node_verification::test_portable_node_execution_does_not_install_into_checkout | 454 | Verifies that portable Node execution does not install into or modify the original checkout. |
| **passed** | test_node_verification::test_plan_has_target_source_even_if_layout_truncated | 135 | Verifies that the plan layout includes the target package file even when the layout is truncated. |

##### configuration/test_process.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_process::test_unsupported_subprocess_transport_runs_without_blocking_loop | 399 | Verifies that an unsupported subprocess transport runs without blocking the event loop. |
| **passed** | test_process::test_cancel_during_fallback_spawn_reaps_owned_process | 272 | Verifies that cancelling during fallback spawn reaps the owned process. |

##### configuration/test_token_budget_policy.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_token_budget_policy::test_disabled_switch_keeps_usage_and_estimates_across_scopes | 18 | Verifies that the disabled switch keeps usage and estimates accounting across scopes. |
| **passed** | test_token_budget_policy::test_one_switch_controls_calls_tokens_context_and_dispatch[False] | 19 | Verifies that one switch controls model calls, tokens, context and coordinator dispatch. |
| **passed** | test_token_budget_policy::test_one_switch_controls_calls_tokens_context_and_dispatch[True] | 19 | Verifies that one switch controls model calls, tokens, context and coordinator dispatch. |
| **passed** | test_token_budget_policy::test_active_wall_and_outer_timeouts_follow_global_switch[False] | 46 | Verifies that active wall and outer timeouts follow the global budgets switch. |
| **passed** | test_token_budget_policy::test_active_wall_and_outer_timeouts_follow_global_switch[True] | 22 | Verifies that active wall and outer timeouts follow the global budgets switch. |
| **passed** | test_token_budget_policy::test_disabled_deadline_still_propagates_explicit_cancellation | 16 | Verifies that a disabled deadline still propagates explicit cancellation and cleanup. |
| **passed** | test_token_budget_policy::test_global_default_is_finite_and_switch_is_strict | 12 | Verifies that the global budget default is enabled and the switch strictly requires a boolean. |
| **passed** | test_token_budget_policy::test_per_agent_overrides_are_not_supported | 13 | Verifies that per-agent budget overrides are not supported and are rejected. |
| **passed** | test_token_budget_policy::test_repository_read_caps_follow_switch_without_disabling_access_policy[False] | 362 | Verifies that repository read caps follow the switch without disabling the access policy. |
| **passed** | test_token_budget_policy::test_repository_read_caps_follow_switch_without_disabling_access_policy[True] | 242 | Verifies that repository read caps follow the switch without disabling the access policy. |
| **passed** | test_token_budget_policy::test_runner_cannot_override_global_switch | 6 | Verifies that the runner cannot override the global budgets switch from its own config. |
| **passed** | test_token_budget_policy::test_disabled_budgets_do_not_disable_provider_quotas_or_pacing | 21 | Verifies that disabled budgets do not disable provider quotas or request pacing. |

##### configuration/test_usage_callbacks.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_usage_callbacks::test_callback_client_sends_cumulative_camel_case_usage | 9 | Verifies that the callback client sends cumulative usage in camelCase to the backend endpoints. |
| **passed** | test_usage_callbacks::test_single_agent_reports_live_usage_and_final_counts[False] | 7 | Verifies that a single agent reports live usage progress and final counts on success and failure. |
| **passed** | test_usage_callbacks::test_single_agent_reports_live_usage_and_final_counts[True] | 8 | Verifies that a single agent reports live usage progress and final counts on success and failure. |
| **passed** | test_usage_callbacks::test_failed_direct_result_reports_incident_without_changing_delivery_semantics | 7 | Verifies that a failed direct result reports an incident without changing delivery semantics. |
| **passed** | test_usage_callbacks::test_direct_execution_closes_the_model_client_after_completion | 10 | Verifies that direct execution closes the model client after completion. |
| **passed** | test_usage_callbacks::test_missing_usage_is_estimated_and_callback_failure_does_not_fail_generation | 6 | Verifies that missing usage is estimated and callback failure does not fail generation. |
| **passed** | test_usage_callbacks::test_gateway_usage_is_attributed_per_stage_including_architecture_revisions | 11 | Verifies that gateway usage is attributed per stage, including architecture revisions. |
| **passed** | test_usage_callbacks::test_retry_usage_keeps_unknown_attempts_separate_from_reported_counts | 8 | Verifies that retry usage keeps unknown attempts separate from reported token counts. |
| **passed** | test_usage_callbacks::test_real_project_pipeline_reports_each_stage_and_closes_validation_last | 539 | Verifies that the real project pipeline reports each stage and closes semantic validation last. |

##### configuration/test_workspace_root.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_workspace_root::test_default_is_the_repo_workspace | 8 | Verifies that the default workspace root is the repository workspace directory. |
| **passed** | test_workspace_root::test_env_override_relocates_the_root | 17 | Verifies that the WORKSPACE_ROOT environment override relocates the workspace root. |
| **passed** | test_workspace_root::test_blank_override_keeps_the_default | 6 | Verifies that a blank workspace override keeps the default workspace root. |
| **passed** | test_workspace_root::test_find_repo_root_by_marker | 7 | Verifies that find_repo_root returns None without a marker and the marked ancestor otherwise. |

#### http (3 archivos · 25 tests)

##### http/test_app_lifespan.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_app_lifespan::test_blackboard_is_shared_during_lifespan_and_recreated_on_restart | 24 | Verifies that the blackboard is shared during lifespan and recreated on restart. |

##### http/test_openapi_contracts.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **failed** | test_openapi_contracts::test_portal_and_exact_operation_coverage | 2382 | Verifies that the OpenAPI portal and spec exactly cover all registered operations with metadata and unique IDs. Error:   ...Full output truncated (9 lines hidden), use '-vv' to show |
| **passed** | test_openapi_contracts::test_run_examples_match_registered_agent_inputs | 18 | Verifies that documented run examples match registered agent inputs and allowed providers. |
| **passed** | test_openapi_contracts::test_pipeline_contract_preserves_stage_configuration_and_nested_results | 24 | Verifies that the pipeline contract preserves stage configuration and nested results, with 404 for unknown pipelines. |
| **passed** | test_openapi_contracts::test_status_and_list_responses | 32 | Verifies that status and agent list responses return the expected payloads. |
| **passed** | test_openapi_contracts::test_agent_schema_response_matches_pydantic_models[dummy] | 30 | Verifies that the agent schema response matches the Pydantic input and output models. |
| **passed** | test_openapi_contracts::test_execution_serialization_preserves_output[dummy-result0] | 25 | Verifies that execution serialization preserves agent output, including nested and nullable data. |
| **passed** | test_openapi_contracts::test_execution_serialization_preserves_output[dummy-result1] | 23 | Verifies that execution serialization preserves agent output, including nested and nullable data. |
| **passed** | test_openapi_contracts::test_request_validation_422[body0] | 21 | Verifies that invalid run requests return 422 validation errors without executing the agent. |
| **passed** | test_openapi_contracts::test_request_validation_422[body1] | 22 | Verifies that invalid run requests return 422 validation errors without executing the agent. |
| **passed** | test_openapi_contracts::test_request_validation_422[body2] | 21 | Verifies that invalid run requests return 422 validation errors without executing the agent. |
| **passed** | test_openapi_contracts::test_request_validation_422[body3] | 21 | Verifies that invalid run requests return 422 validation errors without executing the agent. |
| **passed** | test_openapi_contracts::test_request_validation_422[body4] | 24 | Verifies that invalid run requests return 422 validation errors without executing the agent. |
| **failed** | test_openapi_contracts::test_domain_errors_match_documented_responses[error0-404] | 18 | Verifies that domain errors map to their documented HTTP statuses and detail messages. Error:   Use -v to get more diff |
| **failed** | test_openapi_contracts::test_domain_errors_match_documented_responses[error1-422] | 16 | Verifies that domain errors map to their documented HTTP statuses and detail messages. Error:   Use -v to get more diff |
| **failed** | test_openapi_contracts::test_domain_errors_match_documented_responses[error2-422] | 18 | Verifies that domain errors map to their documented HTTP statuses and detail messages. Error:   Use -v to get more diff |
| **failed** | test_openapi_contracts::test_domain_errors_match_documented_responses[error3-422] | 18 | Verifies that domain errors map to their documented HTTP statuses and detail messages. Error:   Use -v to get more diff |
| **passed** | test_openapi_contracts::test_domain_errors_match_documented_responses[error4-504] | 22 | Verifies that domain errors map to their documented HTTP statuses and detail messages. |
| **failed** | test_openapi_contracts::test_unknown_agent_schema | 16 | Verifies that requesting the schema of an unknown agent returns 404. Error:   Use -v to get more diff |
| **passed** | test_openapi_contracts::test_defaults_and_nullable_overrides | 18 | Verifies that omitted and explicitly nullable overrides resolve to the same defaults. |
| **passed** | test_openapi_contracts::test_documented_response_examples_validate | 21 | Verifies that every documented response example validates against its OpenAPI schema. |
| **passed** | test_openapi_contracts::test_service_resolves_defaults_and_zero_overrides | 14 | Verifies that the service resolves defaults while preserving explicit zero overrides and rejecting invalid config. |
| **passed** | test_openapi_contracts::test_service_rejects_invalid_agent_input_before_execution | 15 | Verifies that the service rejects invalid agent input before execution. |

##### http/test_web.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_web::test_blackboard_page_and_stylesheet | 30 | Verifies that the blackboard page renders with its stylesheet and script assets. |
| **passed** | test_web::test_run_id_is_preserved_and_escaped_in_the_lookup_form | 16 | Verifies that the run_id is preserved and HTML-escaped in the blackboard lookup form. |

#### pipeline (37 archivos · 426 tests)

##### pipeline/test_abstraction_candidate_repair.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_candidate_repair::test_close_with_log_failures_is_repaired_not_rejected | 109 | Verifies that a close with log failures is repaired: uncited components dropped, bare supported downgraded, contradicted auto-linked. |

##### pipeline/test_abstraction_doc_driven_investigation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_doc_driven_investigation::test_unexamined_references_are_dropped_with_limitations | 111 | Verifies that unexamined relationship and symbol references are dropped with explicit limitations. |
| **passed** | test_abstraction_doc_driven_investigation::test_delivered_ranges_are_reported_and_continuation_possible | 177 | Verifies that delivered ranges are reported per file and uninspected primary ranges allow continuation. |
| **passed** | test_abstraction_doc_driven_investigation::test_coverage_gap_is_scoped_to_the_question | 105 | Verifies that the coverage gap is scoped to the question with no remaining gap in context. |
| **passed** | test_abstraction_doc_driven_investigation::test_uninspected_components_fail_validation_and_are_retried | 265 | Verifies that uninspected components fail validation and the conclusion is retried until valid. |
| **passed** | test_abstraction_doc_driven_investigation::test_claim_assessment_evidence_is_unioned_with_the_conclusion | 166 | Verifies that claim assessment evidence is unioned into the no_finding conclusion evidence ids. |
| **passed** | test_abstraction_doc_driven_investigation::test_identical_tool_requests_are_reused_without_reexecuting | 247 | Verifies that identical tool requests are reused from cache without re-executing them. |
| **passed** | test_abstraction_doc_driven_investigation::test_notification_evidence_kinds_remain_distinct | 151 | Verifies that notification evidence kinds remain distinct in the reported limitations. |

##### pipeline/test_abstraction_doc_driven_investigation_multifindings.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_doc_driven_investigation_multifindings::test_finding_candidate_allows_multiple_findings_per_investigation | 286 | Verifies that one investigation can produce two finding candidates with distinct ids. |
| **passed** | test_abstraction_doc_driven_investigation_multifindings::test_synthesis_finalize_produces_provisional_findings | 172 | Verifies that synthesis and finalize produce provisional insufficient_evidence findings from multiple candidates. |

##### pipeline/test_abstraction_doc_driven_planning.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_doc_driven_planning::test_normalize_knowledge_assigns_positional_ids_and_preserves_documentary_fields | 12 | Verifies that normalize_knowledge assigns positional ids while preserving documentary fields. |
| **passed** | test_abstraction_doc_driven_planning::test_normalize_knowledge_accepts_the_typed_architecture_context | 16 | Verifies that normalize_knowledge accepts the typed architecture context and assigns claim-0. |
| **passed** | test_abstraction_doc_driven_planning::test_normalize_knowledge_returns_empty_for_missing_or_empty_documented_context | 9 | Verifies that normalize_knowledge returns empty for missing or empty documented context. |
| **passed** | test_abstraction_doc_driven_planning::test_normalize_knowledge_degrades_without_a_documentary_index_id | 9 | Verifies that normalize_knowledge degrades gracefully without a documentary index id. |
| **passed** | test_abstraction_doc_driven_planning::test_normalize_knowledge_validates_claims_before_assigning_ids | 6 | Verifies that normalize_knowledge validates claims before assigning ids, raising ValueError on invalid input. |
| **passed** | test_abstraction_doc_driven_planning::test_interfaces_and_protocols_are_discovered | 8 | Verifies that interfaces and protocols are discovered as abstraction candidates while regular classes are not. |
| **passed** | test_abstraction_doc_driven_planning::test_documented_helper_create_api_handler_is_discovered | 6 | Verifies that the documented helper createApiHandler is discovered with explicit purpose and claim link. |
| **passed** | test_abstraction_doc_driven_planning::test_subject_matching_normalizes_case_spacing_and_punctuation | 10 | Verifies that subject matching normalizes case, spacing, and punctuation. |
| **passed** | test_abstraction_doc_driven_planning::test_subject_matching_accepts_exact_qualified_name_reference | 7 | Verifies that subject matching accepts an exact qualified-name claim reference. |
| **passed** | test_abstraction_doc_driven_planning::test_data_contract_retrocompatibility_is_preserved_not_turned_into_interchangeability | 9 | Verifies that data-contract retrocompatibility is preserved as backward compatibility, not interchangeability. |
| **passed** | test_abstraction_doc_driven_planning::test_llm_provider_is_documented_with_decisions_and_contracts | 10 | Verifies that LlmProvider is documented as a high-priority protocol with decision and contract claims. |
| **passed** | test_abstraction_doc_driven_planning::test_irrelevant_claims_are_excluded_from_candidate_selection | 13 | Verifies that irrelevant claims are excluded from candidate selection and the plan catalog. |
| **passed** | test_abstraction_doc_driven_planning::test_component_claim_does_not_misattribute_responsibilities_to_abstractions | 9 | Verifies that a component claim attributes purpose only to its component, not to result abstractions. |
| **passed** | test_abstraction_doc_driven_planning::test_related_references_without_a_single_owner_are_ambiguous | 7 | Verifies that related references without a single owner stay ambiguous with no claim assigned. |
| **passed** | test_abstraction_doc_driven_planning::test_ambiguous_correspondence_does_not_invent_a_component | 8 | Verifies that ambiguous claim-to-component correspondence invents no component and records ambiguity. |
| **passed** | test_abstraction_doc_driven_planning::test_structural_candidate_without_documentation_gets_no_invented_purpose | 8 | Verifies that a structural candidate without documentation gets no invented purpose and unknown basis. |
| **passed** | test_abstraction_doc_driven_planning::test_max_investigations_is_respected | 8 | Verifies that the maximum number of planned investigations is respected. |
| **passed** | test_abstraction_doc_driven_planning::test_plan_contains_documentary_traceability_for_selected_candidates | 9 | Verifies that the plan contains documentary traceability linking selected candidates to claim evidence and sections. |
| **passed** | test_abstraction_doc_driven_planning::test_empty_plan_is_valid | 21 | Verifies that an empty abstraction plan is valid with an explicit empty-plan limitation. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_rejects_unknown_or_duplicate_candidate_ids | 24 | Verifies that unknown or duplicate candidate ids are rejected in selection validation. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_rejects_questions_without_primary_component | 24 | Verifies that questions without a primary component are rejected as invalid questions. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_rejects_too_many_candidates | 22 | Verifies that selecting too many candidates is rejected as a size-limit violation. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_accepts_obligation_requirements | 23 | Verifies that selection validation accepts well-formed obligation requirements per candidate. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_rejects_obligation_requirements_for_unknown_candidates | 18 | Verifies that obligation requirements for unknown candidates are rejected. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_rejects_malformed_obligation_requirements | 17 | Verifies that empty or oversized obligation requirement lists are rejected as invalid. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_deduplicates_obligation_requirements | 21 | Verifies that duplicate obligation requirements are deduplicated per candidate. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_requires_obligations_for_every_selected_candidate | 18 | Verifies that every selected candidate requires obligation requirements. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_bounds_obligation_requirement_length | 15 | Verifies that obligation requirements exceeding the length bound are rejected as invalid. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_rejects_bundled_claims_or_components | 10 | Verifies that bundled claims or components in one requirement are rejected as compound. |
| **passed** | test_abstraction_doc_driven_planning::test_selection_validation_requires_an_obligation_anchor | 8 | Verifies that obligation requirements must include an anchor tied to the candidate. |

##### pipeline/test_abstraction_doc_driven_retry.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_doc_driven_retry::test_transient_503_is_not_ignored_and_attempt_budget_is_respected | 153 | Verifies that a transient 503 is retried within the attempt budget and never silently ignored. |

##### pipeline/test_abstraction_doc_driven_shell.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_doc_driven_shell::test_abstraction_shell_is_registered_with_reusability_and_uses_32k_output | 21 | Verifies that the abstraction shell registers with reusability, four prompt nodes, and 32k output tokens. |
| **passed** | test_abstraction_doc_driven_shell::test_execution_shell_compiles_expected_graph_and_initializes_snapshot | 191 | Verifies that the execution shell compiles the expected graph and initializes the snapshot hash. |
| **passed** | test_abstraction_doc_driven_shell::test_plan_investigation_selects_and_traces_candidates_without_findings | 438 | Verifies that planning selects and traces candidates with claim links and hypotheses but no findings. |
| **passed** | test_abstraction_doc_driven_shell::test_plan_investigation_empty_menu_never_calls_the_model | 352 | Verifies that an empty planning menu never calls the model and routes to end. |
| **passed** | test_abstraction_doc_driven_shell::test_agent_run_stops_honestly_without_model_calls | 358 | Verifies that agent run stops honestly with an empty plan and no model calls when nothing is selectable. |
| **passed** | test_abstraction_doc_driven_shell::test_plan_investigation_records_missing_documented_architecture_honestly | 348 | Verifies that missing documented architecture is recorded honestly and routes to end. |
| **passed** | test_abstraction_doc_driven_shell::test_shell_selection_may_abstain_from_weak_candidates | 391 | Verifies that shell selection may abstain from weak candidates, recording the abstention and ending. |
| **passed** | test_abstraction_doc_driven_shell::test_plan_investigation_traces_menu_and_selection_to_stderr | 235 | Verifies that planning traces the menu and selection, including candidate ids, to stderr. |
| **passed** | test_abstraction_doc_driven_shell::test_plan_investigation_prompt_requires_guarantees_and_rejects_functional_questions | 23 | Verifies that the planning prompt requires architectural guarantees and rejects functional or mere-declaration questions. |
| **passed** | test_abstraction_doc_driven_shell::test_agent_run_drives_investigation_loop_with_tools | 322 | Verifies that agent run drives the investigation loop with tools and closes inconclusive offline. |

##### pipeline/test_abstraction_documentary.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_documentary::test_matching_canonical_context_delivers_claims | 8 | Verifies that matching canonical context delivers claims with their section paths. |
| **passed** | test_abstraction_documentary::test_divergent_canonical_context_marks_claim_unavailable | 6 | Verifies that divergent canonical context marks the claim unavailable with a provenance disagreement. |
| **passed** | test_abstraction_documentary::test_missing_consulted_document_marks_claim_unavailable | 5 | Verifies that a missing consulted document marks the claim unavailable. |
| **passed** | test_abstraction_documentary::test_unavailable_claim_flows_to_host_pending_and_visible_coverage | 7 | Verifies that an unavailable claim flows to host_pending inconclusive and visible selected-not-evaluated coverage. |
| **passed** | test_abstraction_documentary::test_supported_claim_is_evaluated_with_source_and_scope | 7 | Verifies that a supported claim is evaluated with source examined and locally supported coverage. |
| **passed** | test_abstraction_documentary::test_result_rejects_consolidated_claim_absent_from_plan_catalog | 7 | Verifies that results reject consolidated claims absent from the plan catalog. |
| **passed** | test_abstraction_documentary::test_finding_candidate_requires_contradicted_claim_linked_to_candidate | 6 | Verifies that a finding candidate requires a contradicted claim linked to the candidate. |
| **passed** | test_abstraction_documentary::test_consolidated_origins_keep_documentary_references | 5 | Verifies that consolidated origins keep documentary claim and evidence references. |
| **passed** | test_abstraction_documentary::test_consolidated_candidates_do_not_merge_colliding_ids_with_different_content | 41 | Verifies that consolidated candidates with colliding ids but different content are not merged. |
| **passed** | test_abstraction_documentary::test_consolidated_candidates_merge_equivalent_content_with_disjoint_evidence | 19 | Verifies that equivalent candidates merge combining disjoint evidence from both origins. |
| **passed** | test_abstraction_documentary::test_close_records_delivery_and_host_pending_assessment | 27 | Verifies that close records claim delivery as delivered with a host_pending assessment. |

##### pipeline/test_abstraction_evidence_sufficiency.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_evidence_sufficiency::test_reads_without_requirement_resolution_cannot_close | 374 | Verifies that reads without requirement resolution cannot close the investigation. |
| **passed** | test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[missing] | 140 | Verifies that missing, duplicate, pending, metadata, fabricated, or wrong-scope requirement support is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[duplicate] | 128 | Verifies that missing, duplicate, pending, metadata, fabricated, or wrong-scope requirement support is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[pending] | 171 | Verifies that missing, duplicate, pending, metadata, fabricated, or wrong-scope requirement support is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[metadata] | 134 | Verifies that missing, duplicate, pending, metadata, fabricated, or wrong-scope requirement support is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[fabricated] | 152 | Verifies that missing, duplicate, pending, metadata, fabricated, or wrong-scope requirement support is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_insufficient_or_invalid_requirement_support_is_rejected[wrong_scope] | 103 | Verifies that missing, duplicate, pending, metadata, fabricated, or wrong-scope requirement support is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_inconclusive_retains_partial_requirement_assessment | 145 | Verifies that an inconclusive close retains its partial requirement assessment. |
| **passed** | test_abstraction_evidence_sufficiency::test_unresolved_documentary_claim_blocks_no_finding | 138 | Verifies that an unresolved documentary claim blocks a no_finding close. |
| **passed** | test_abstraction_evidence_sufficiency::test_documentary_exclusion_does_not_require_code_or_resolve_requirements | 111 | Verifies that documentary exclusion does not require code evidence or resolved requirements. |
| **passed** | test_abstraction_evidence_sufficiency::test_substitution_requirement_citing_only_primary_is_rejected | 141 | Verifies that a substitution requirement citing only the primary component is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_substitution_requirement_citing_related_component_is_accepted | 117 | Verifies that a substitution requirement citing a related implementer or consumer component is accepted. |
| **passed** | test_abstraction_evidence_sufficiency::test_no_finding_with_guarantee_question_citing_only_primary_is_rejected | 109 | Verifies that a guarantee-question no_finding citing only the primary component is rejected. |
| **passed** | test_abstraction_evidence_sufficiency::test_no_finding_with_guarantee_question_citing_related_component_is_accepted | 173 | Verifies that a guarantee-question no_finding citing a related component is accepted. |
| **passed** | test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[fabricated] | 117 | Verifies that documentary exclusion still validates supplied evidence against fabrication, metadata, scope, and rationale defects. |
| **passed** | test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[metadata] | 126 | Verifies that documentary exclusion still validates supplied evidence against fabrication, metadata, scope, and rationale defects. |
| **passed** | test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[wrong_scope] | 110 | Verifies that documentary exclusion still validates supplied evidence against fabrication, metadata, scope, and rationale defects. |
| **passed** | test_abstraction_evidence_sufficiency::test_documentary_exclusion_still_validates_supplied_evidence[blank_rationale] | 109 | Verifies that documentary exclusion still validates supplied evidence against fabrication, metadata, scope, and rationale defects. |
| **passed** | test_abstraction_evidence_sufficiency::test_rejected_premature_closure_can_retrieve_and_resolve_without_reset | 131 | Verifies that a rejected premature closure can retrieve and resolve evidence without resetting the investigation. |

##### pipeline/test_abstraction_plan_salvage.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_plan_salvage::test_salvage_keeps_conforming_candidates_after_retries | 105 | Verifies that salvage keeps conforming candidates after retries, dropping only the unanchored requirement. |
| **passed** | test_abstraction_plan_salvage::test_last_attempt_obligation_failure_is_salvaged | 105 | Verifies that a last-attempt obligation failure salvages conforming candidates instead of discarding the whole plan. |

##### pipeline/test_abstraction_planning_affinity.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_abstraction_planning_affinity::test_affinity_anchors_capability_claim_to_selected_component | 6 | Verifies that affinity anchors a capability claim to the selected component as applicable. |
| **passed** | test_abstraction_planning_affinity::test_affinity_anchors_strong_module_match | 6 | Verifies that affinity anchors a claim on a strong module match. |
| **passed** | test_abstraction_planning_affinity::test_affinity_anchors_directory_segment_only_match | 5 | Verifies that affinity anchors a claim on a directory-segment-only match. |
| **passed** | test_abstraction_planning_affinity::test_capability_affinity_respects_per_candidate_cap | 6 | Verifies that capability affinity respects the per-candidate cap, dropping extras explicitly. |
| **passed** | test_abstraction_planning_affinity::test_affinity_does_not_invent_an_owner_for_unrelated_words | 6 | Verifies that affinity invents no owner for unrelated words. |
| **passed** | test_abstraction_planning_affinity::test_unanchored_explicit_claim_is_visible_in_limitations | 6 | Verifies that an unanchored explicit claim stays visible in documentation diagnostics limitations. |

##### pipeline/test_execution_error_details.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_execution_error_details::test_nested_exception_keeps_original_child_identity_time_and_safe_message[failure0] | 7 | Verifies that nested exceptions keep child identity, time, and type with a safe non-secret message. |
| **passed** | test_execution_error_details::test_nested_exception_keeps_original_child_identity_time_and_safe_message[failure1] | 6 | Verifies that nested exceptions keep child identity, time, and type with a safe non-secret message. |
| **passed** | test_execution_error_details::test_handled_child_failure_propagates_without_relabelling_the_parent | 6 | Verifies that a handled child failure propagates its safe message without relabelling the parent. |
| **passed** | test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[failed] | 7 | Verifies that only failed and timeout statuses carry error_detail, distinguishing other outcomes. |
| **passed** | test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[timeout] | 6 | Verifies that only failed and timeout statuses carry error_detail, distinguishing other outcomes. |
| **passed** | test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[partial] | 6 | Verifies that only failed and timeout statuses carry error_detail, distinguishing other outcomes. |
| **passed** | test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[cancelled] | 6 | Verifies that only failed and timeout statuses carry error_detail, distinguishing other outcomes. |
| **passed** | test_execution_error_details::test_result_without_exception_and_cancellation_are_distinguished[completed] | 7 | Verifies that only failed and timeout statuses carry error_detail, distinguishing other outcomes. |
| **passed** | test_execution_error_details::test_cancellation_exception_never_creates_an_incident | 6 | Verifies that cancellation never creates an error incident or error_detail in receipts. |
| **passed** | test_execution_error_details::test_callback_serialization_and_legacy_contracts | 8 | Verifies that callback serialization keeps errorDetail and legacy error_detail contracts compatible. |
| **passed** | test_execution_error_details::test_concurrent_audits_capture_handled_exceptions_without_a_callback_sink | 7 | Verifies that concurrent audits capture handled exceptions per identity without a callback sink. |

##### pipeline/test_execution_events.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_execution_events::test_graph_nodes_native_model_tools_and_repeated_phases_have_correlated_events | 26 | Verifies that graph nodes, native model, tools, and repeated phases emit correlated sequenced events. |
| **passed** | test_execution_events::test_nested_invocations_and_concurrent_audits_do_not_mix_identities | 10 | Verifies that nested invocations and concurrent audits do not mix invocation identities. |
| **passed** | test_execution_events::test_cancelled_and_failed_actions_close_without_exception_text | 7 | Verifies that cancelled and failed actions close with their status and no exception text leaked. |
| **passed** | test_execution_events::test_ambiguous_delivery_retries_identical_events_only_during_process_lifetime | 6 | Verifies that ambiguous delivery retries identical events only during the process lifetime, without secrets. |
| **passed** | test_execution_events::test_gateway_records_each_provider_attempt_and_retry_without_payloads | 8 | Verifies that the gateway records each provider attempt and retry without payloads or secrets. |
| **passed** | test_execution_events::test_buffer_sequences_are_atomic_across_threads | 8 | Verifies that buffer sequences are atomic and gapless across threads. |
| **passed** | test_execution_events::test_repeated_identical_phase_entries_are_not_lost | 7 | Verifies that repeated identical phase entries are preserved as separate events. |
| **passed** | test_execution_events::test_legacy_components_and_external_lifecycle_callbacks_keep_audit_correlation | 7 | Verifies that legacy components and external lifecycle callbacks keep audit and parent correlation. |
| **passed** | test_execution_events::test_synchronous_work_cannot_turn_an_expired_deadline_into_success | 6 | Verifies that synchronous work cannot turn an expired deadline into success. |
| **passed** | test_execution_events::test_direct_blackboard_publications_are_recorded_once_without_record_content | 6 | Verifies that direct blackboard publications are recorded once without record content. |
| **passed** | test_execution_events::test_delivery_buffer_is_bounded_and_never_writes_files | 5 | Verifies that the delivery buffer is bounded, raises BufferError when full, and never writes files. |
| **passed** | test_execution_events::test_unassociated_runs_are_not_retained | 6 | Verifies that events for unassociated runs are not retained in the buffer. |

##### pipeline/test_execution_failures.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **failed** | test_execution_failures::test_hierarchy_call_envelopes_reserve_full_initial_wave | 91 | Verifies that hierarchy call envelopes reserve the full initial wave of coordinator calls. Error: AttributeError: 'types.SimpleNamespace' object has no attribute 'investigator_selection' |
| **passed** | test_execution_failures::test_child_reservation_failure_explains_available_and_required | 9 | Verifies that child reservation failure explains available versus required calls with budget-exhausted termination. |
| **passed** | test_execution_failures::test_validation_failures_publish_host_cause_without_arbitrary_exception_values | 7 | Verifies that validation failures publish a safe host cause and code without arbitrary exception values. |

##### pipeline/test_functional_adequacy.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_adequacy::test_exploration_never_loads_semantic_retrieval_or_calls_a_model | 26 | Verifies that exploratory mode never loads semantic retrieval or calls a model and reports no score. |
| **passed** | test_functional_adequacy::test_missing_semantic_retrieval_returns_the_branch_controlled_result | 29 | Verifies that missing semantic retrieval returns the branch-controlled insufficient-evidence result with limitations. |
| **passed** | test_functional_adequacy::test_rejects_duplicate_requirement_ids | 7 | Verifies that duplicate requirement ids are rejected with ValueError. |
| **passed** | test_functional_adequacy::test_sbert_retrieves_expected_fragments | 26940 | Verifies that SBERT retrieves the expected fragments for each requirement. |
| **passed** | test_functional_adequacy::test_full_execution_and_coverage | 100 | Verifies that full execution scores 33.33 across cumple, no_cumple, and evidencia_insuficiente with two recommendations. |
| **passed** | test_functional_adequacy::test_invalid_llm_response | 87 | Verifies that an invalid LLM response yields evidencia_insuficiente with a zero score. |
| **passed** | test_functional_adequacy::test_no_code_skips_sbert_and_llm | 54 | Verifies that with no code, SBERT and LLM are skipped, scoring zero with empty evidence. |
| **passed** | test_functional_adequacy::test_llm_provider_failure | 89 | Verifies that an LLM provider failure yields evidencia_insuficiente, zero fulfilled, and zero score. |
| **passed** | test_functional_adequacy::test_explicit_route_symbol_is_retrieved | 33 | Verifies that an explicit route symbol match is retrieved and not lost to semantic ranking. |

##### pipeline/test_functional_adequacy_characterization.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[exploratory] | 36 | Verifies that full agent output hashes match the pre-merge branch characterization cases. |
| **passed** | test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[empty] | 52 | Verifies that full agent output hashes match the pre-merge branch characterization cases. |
| **passed** | test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[requirements] | 45 | Verifies that full agent output hashes match the pre-merge branch characterization cases. |
| **passed** | test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[missing_dependency] | 53 | Verifies that full agent output hashes match the pre-merge branch characterization cases. |
| **passed** | test_functional_adequacy_characterization::test_full_agent_output_matches_pre_merge_branch[invalid_llm] | 41 | Verifies that full agent output hashes match the pre-merge branch characterization cases. |

##### pipeline/test_functional_adequacy_document_references.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_adequacy_document_references::test_document_reference_found_in_markdown_heading | 8 | Verifies that a document reference is found in a Markdown heading with its title and line range. |
| **passed** | test_functional_adequacy_document_references::test_missing_requirement_identifier_leaves_references_empty | 9 | Verifies that a missing requirement identifier leaves finding references empty. |
| **passed** | test_functional_adequacy_document_references::test_repository_without_documents_leaves_references_empty | 6 | Verifies that a repository without documents yields no document references. |
| **passed** | test_functional_adequacy_document_references::test_duplicated_identifier_across_documents_keeps_all_references | 9 | Verifies that a duplicated identifier across documents keeps all references in order. |
| **passed** | test_functional_adequacy_document_references::test_document_reference_lines_match_document_content | 6 | Verifies that document reference line ranges and titles match the actual document content. |
| **passed** | test_functional_adequacy_document_references::test_finding_without_requirement_identifiers_has_no_references | 9 | Verifies that findings without requirement identifiers carry no document references. |
| **passed** | test_functional_adequacy_document_references::test_exploratory_findings_carry_document_references_and_keep_evidence | 125 | Verifies that exploratory findings carry document references while keeping code evidence. |
| **passed** | test_functional_adequacy_document_references::test_endpoint_inherits_document_references_through_implemented_calls | 6 | Verifies that endpoints inherit document references through implemented calls. |
| **passed** | test_functional_adequacy_document_references::test_document_reference_kinds_are_classified | 6 | Verifies that document references are classified as definition, mapping, and mention kinds. |
| **passed** | test_functional_adequacy_document_references::test_findings_are_sorted_definition_first | 6 | Verifies that finding document references are sorted definition first, then mapping and mention. |

##### pipeline/test_functional_adequacy_exploratory.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_adequacy_exploratory::test_repository_without_requirements_runs_exploratory_mode | 99 | Verifies that a repository without requirements runs exploratory mode with no applicable score. |
| **passed** | test_functional_adequacy_exploratory::test_exploratory_result_contains_no_recommendations | 93 | Verifies that exploratory results contain findings but no recommendations. |
| **passed** | test_functional_adequacy_exploratory::test_repository_with_requirements_keeps_requirements_mode | 168 | Verifies that a repository with requirements keeps requirements mode and cumple fulfillment. |
| **passed** | test_functional_adequacy_exploratory::test_repository_without_compatible_source_produces_structured_result | 117 | Verifies that a repository without compatible source produces an empty structured exploratory result. |
| **passed** | test_functional_adequacy_exploratory::test_repository_without_detectable_entrypoints_uses_symbols | 113 | Verifies that a repository without detectable entrypoints falls back to symbol capabilities. |
| **passed** | test_functional_adequacy_exploratory::test_exploratory_evidence_has_valid_paths_and_lines | 92 | Verifies that exploratory evidence has valid existing paths and in-range line numbers. |
| **passed** | test_functional_adequacy_exploratory::test_repository_analysis_failure_is_reported_in_result | 38 | Verifies that repository analysis failure is reported in exploratory limitations with an empty result. |
| **passed** | test_functional_adequacy_exploratory::test_analysis_failure_is_reported_in_requirements_mode | 40 | Verifies that a repository analysis failure is reported in requirements-mode limitations. |
| **passed** | test_functional_adequacy_exploratory::test_model_failure_in_requirements_mode_keeps_structured_result | 339 | Verifies that model failure in requirements mode keeps a structured insufficient-evidence result. |
| **passed** | test_functional_adequacy_exploratory::test_exploratory_result_is_reproducible | 334 | Verifies that exploratory results are reproducible with identical dumps across runs. |
| **passed** | test_functional_adequacy_exploratory::test_cli_accepts_repository_without_input_json | 87 | Verifies that the CLI accepts a repository without input JSON and builds pipeline inputs. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[pass] | 6 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[pass  # TODO] | 7 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[...] | 6 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[raise NotImplementedError] | 6 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[raise NotImplementedError("pending")] | 7 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[throw new Error("not implemented")] | 5 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[def pending():\n    pass] | 8 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[def documented():\n    """Pendiente de implementar."""] | 6 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_incomplete_implementations[def commented():\n    # TODO implementar\n    # FIXME pendiente] | 5 | Verifies that stub detection flags pass, ellipsis, TODO, and not-implemented implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return check_password(username, password)] | 9 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return bypass_checks(user)] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return passphrase] | 7 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return score >= 60] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return compass.bearing()] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return "please pass"] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return sum(...values)] | 5 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return a + b  # TODO tune] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[return data.get("password")] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[todo_list.append(1)] | 8 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[TODO_LIST = []] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_ignores_legitimate_identifiers[throw new Error("Invalid input")] | 6 | Verifies that stub detection ignores legitimate identifiers containing pass-like substrings. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[def calculate(): return 10] | 7 | Verifies that stub detection keeps legitimate single-line implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[async def fetch_data(): return await get_data()] | 5 | Verifies that stub detection keeps legitimate single-line implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[function calculate() { return 10; }] | 6 | Verifies that stub detection keeps legitimate single-line implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[async function fetch_data() { return await getData(); }] | 7 | Verifies that stub detection keeps legitimate single-line implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_keeps_single_line_implementations[export function calculate() { return 10; }] | 5 | Verifies that stub detection keeps legitimate single-line implementations. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[def pending(): pass] | 7 | Verifies that stub detection flags single-line stub definitions in Python and JavaScript. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[def pending(): ...] | 5 | Verifies that stub detection flags single-line stub definitions in Python and JavaScript. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[def pending(): raise NotImplementedError] | 5 | Verifies that stub detection flags single-line stub definitions in Python and JavaScript. |
| **passed** | test_functional_adequacy_exploratory::test_looks_like_stub_detects_single_line_stubs[function pending() { throw new Error("not implemented"); }] | 7 | Verifies that stub detection flags single-line stub definitions in Python and JavaScript. |
| **passed** | test_functional_adequacy_exploratory::test_real_password_implementation_is_not_stub_and_is_confirmed | 5 | Verifies that a real password implementation is not a stub and remains confirmed. |
| **passed** | test_functional_adequacy_exploratory::test_endpoint_delegating_to_incomplete_method_is_not_confirmed[raise NotImplementedError("pendiente")] | 95 | Verifies that an endpoint delegating to an incomplete method is probable, not confirmed. |
| **passed** | test_functional_adequacy_exploratory::test_endpoint_delegating_to_incomplete_method_is_not_confirmed[pass] | 95 | Verifies that an endpoint delegating to an incomplete method is probable, not confirmed. |
| **passed** | test_functional_adequacy_exploratory::test_endpoint_delegating_to_incomplete_method_is_not_confirmed[...] | 113 | Verifies that an endpoint delegating to an incomplete method is probable, not confirmed. |
| **passed** | test_functional_adequacy_exploratory::test_endpoint_propagates_to_private_incomplete_method | 97 | Verifies that an endpoint propagates to a private incomplete method with call-site evidence. |
| **passed** | test_functional_adequacy_exploratory::test_missing_method_does_not_resolve_to_unrelated_skeleton | 98 | Verifies that a missing method does not resolve to an unrelated skeleton method. |
| **passed** | test_functional_adequacy_exploratory::test_import_without_real_call_does_not_confirm_or_propagate | 142 | Verifies that an import without a real call neither confirms nor propagates invocations. |
| **passed** | test_functional_adequacy_exploratory::test_imported_function_call_resolves_to_source_module | 150 | Verifies that an imported function call resolves to its source module file. |
| **passed** | test_functional_adequacy_exploratory::test_import_alias_resolves_to_original_imported_name | 121 | Verifies that an import alias resolves calls to the original imported name. |
| **passed** | test_functional_adequacy_exploratory::test_local_function_shadows_imported_function | 116 | Verifies that a local function shadows an imported function of the same name. |
| **passed** | test_functional_adequacy_exploratory::test_parameter_shadows_imported_function | 164 | Verifies that a parameter shadows an imported function, leaving calls unresolved. |
| **passed** | test_functional_adequacy_exploratory::test_local_variable_shadows_imported_function | 130 | Verifies that a local variable shadows an imported function, leaving calls unresolved. |
| **passed** | test_functional_adequacy_exploratory::test_local_import_does_not_leak_to_other_functions | 113 | Verifies that a local import does not leak into other functions. |
| **passed** | test_functional_adequacy_exploratory::test_homonymous_functions_resolve_by_imported_module | 105 | Verifies that homonymous functions resolve by their imported module, not by name alone. |
| **passed** | test_functional_adequacy_exploratory::test_module_level_function_shadows_imported_function | 107 | Verifies that a module-level function shadows an imported function of the same name. |
| **passed** | test_functional_adequacy_exploratory::test_endpoint_delegating_to_implemented_method_remains_confirmed | 96 | Verifies that an endpoint delegating to an implemented method remains confirmed. |
| **passed** | test_functional_adequacy_exploratory::test_ambiguous_call_is_not_propagated | 97 | Verifies that an ambiguous call is not propagated as an invocation relationship. |
| **passed** | test_functional_adequacy_exploratory::test_endpoint_propagates_through_implemented_intermediate_method | 95 | Verifies that an endpoint propagates through an implemented intermediate method with evidence. |
| **passed** | test_functional_adequacy_exploratory::test_endpoint_propagates_through_multiple_levels_with_full_evidence | 99 | Verifies that an endpoint propagates through multiple levels with the full call chain as evidence. |
| **passed** | test_functional_adequacy_exploratory::test_cycle_in_resolved_calls_does_not_block_propagation | 114 | Verifies that cycles in resolved calls do not block propagation or justification chains. |
| **passed** | test_functional_adequacy_exploratory::test_call_uses_type_before_later_reassignment | 158 | Verifies that a call uses its original type before a later reassignment changes it. |
| **passed** | test_functional_adequacy_exploratory::test_call_uses_other_type_before_later_reassignment | 110 | Verifies that a call uses the type held before a later reassignment. |
| **passed** | test_functional_adequacy_exploratory::test_conditional_types_leave_call_unresolved | 109 | Verifies that conditional conflicting types leave the call unresolved with no invocation. |
| **passed** | test_functional_adequacy_exploratory::test_conditional_branches_with_same_type_keep_resolution | 106 | Verifies that conditional branches assigning the same type keep call resolution. |
| **passed** | test_functional_adequacy_exploratory::test_unrelated_incomplete_method_does_not_propagate | 107 | Verifies that an unrelated incomplete method does not propagate into endpoint findings. |

##### pipeline/test_functional_adequacy_integration.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_adequacy_integration::test_functional_adequacy_runs_through_execution_service | 84 | Verifies that functional adequacy runs through the execution service with its input and output schemas. |
| **passed** | test_functional_adequacy_integration::test_functional_adequacy_accepts_missing_requirements | 80 | Verifies that functional adequacy accepts missing requirements with zero totals and empty results. |

##### pipeline/test_functional_adequacy_pipeline.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_adequacy_pipeline::test_pipeline_runs_exploratory_without_building_a_model | 42 | Verifies that the pipeline runs exploratory mode with capabilities and no model built. |
| **passed** | test_functional_adequacy_pipeline::test_pipeline_requirements_mode_uses_main_executor_contract_and_blackboard | 13 | Verifies that requirements mode uses the main executor contract with config and blackboard injection. |

##### pipeline/test_functional_adequacy_repository_adapter.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_functional_adequacy_repository_adapter::test_builds_traceable_fragments | 11 | Verifies that the adapter builds traceable fragments with file, line range, and exact code. |
| **passed** | test_functional_adequacy_repository_adapter::test_excludes_unsupported_and_unprocessed_files | 10 | Verifies that the adapter excludes unsupported and unprocessed files from fragments. |
| **passed** | test_functional_adequacy_repository_adapter::test_splits_fragments_into_line_ranges | 10 | Verifies that fragments split into bounded line ranges per file. |
| **passed** | test_functional_adequacy_repository_adapter::test_respects_fragment_limit | 25 | Verifies that fragment building respects the maximum fragment limit. |
| **passed** | test_functional_adequacy_repository_adapter::test_prepare_repository_input_preserves_requirements | 10 | Verifies that prepare_repository_input preserves requirements while building fragments and context. |

##### pipeline/test_generic_pipeline_service.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_generic_pipeline_service::test_pipeline_injects_one_blackboard_into_all_stage_agents | 10 | Verifies that one blackboard instance is injected into all stage agents. |
| **passed** | test_generic_pipeline_service.TestRegistry::test_lists_registered_pipelines | 10 | Verifies that the service lists registered pipeline names. |
| **passed** | test_generic_pipeline_service.TestRegistry::test_unknown_pipeline_raises | 10 | Verifies that running an unknown pipeline raises an error naming it. |
| **passed** | test_generic_pipeline_service.TestGenericHappyPath::test_reports_both_rows_in_order | 9 | Verifies that both execution rows are reported running then complete, in order. |
| **passed** | test_generic_pipeline_service.TestGenericHappyPath::test_without_execution_ids_nothing_is_reported | 9 | Verifies that without execution ids nothing is reported to the sink. |
| **passed** | test_generic_pipeline_service.TestGenericHappyPath::test_missing_stage_ids_is_422 | 8 | Verifies that missing execution ids for a stage raise InvalidConfigError naming that stage. |
| **passed** | test_generic_pipeline_service.TestGenericHappyPath::test_bad_input_is_422 | 9 | Verifies that bad pipeline input raises InvalidConfigError as a 422. |
| **passed** | test_generic_pipeline_service.TestGenericFailure::test_second_stage_is_skipped | 10 | Verifies that a second stage is skipped and reported failed when the first stage fails. |
| **passed** | test_generic_pipeline_service.TestGenericFailure::test_timeout_fails_open_rows | 1013 | Verifies that a timeout fails open execution rows without completing later stages. |
| **passed** | test_generic_pipeline_service.TestGenericRoute::test_lists_pipelines | 20 | Verifies that the pipelines endpoint lists registered pipelines with 200. |
| **passed** | test_generic_pipeline_service.TestGenericRoute::test_runs_by_name | 21 | Verifies that a pipeline runs by name with the app blackboard and audit service. |
| **passed** | test_generic_pipeline_service.TestGenericRoute::test_unknown_name_is_404 | 21 | Verifies that an unknown pipeline name returns 404. |

##### pipeline/test_investigation_tracing.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_investigation_tracing::test_provider_503_emits_node_and_provider_traces | 307 | Verifies that a provider 503 emits node and provider request, error, and defer traces. |
| **passed** | test_investigation_tracing::test_phase_node_emits_started_and_finished | 12 | Verifies that a phase node emits started and finished traces with invocation correlation and durations. |

##### pipeline/test_maintainability_context_input.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **failed** | test_maintainability_context_input::test_saved_partial_context_is_forwarded_without_promoting_coverage | 7 | Verifies that saved partial context is forwarded unchanged without promoting its coverage. Error:   Use -v to get more diff |
| **passed** | test_maintainability_context_input::test_mismatched_or_failed_context_is_rejected_before_execution[source0] | 6 | Verifies that mismatched, failed, or index-less context is rejected before execution. |
| **passed** | test_maintainability_context_input::test_mismatched_or_failed_context_is_rejected_before_execution[source1] | 7 | Verifies that mismatched, failed, or index-less context is rejected before execution. |
| **passed** | test_maintainability_context_input::test_mismatched_or_failed_context_is_rejected_before_execution[source2] | 7 | Verifies that mismatched, failed, or index-less context is rejected before execution. |
| **passed** | test_maintainability_context_input::test_security_does_not_require_maintainability_context | 7 | Verifies that security-only attributes do not require maintainability context. |

##### pipeline/test_maintainability_context_propagation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_context_propagation::test_manager_plans_without_documentary_json_while_retaining_transport | 314 | Verifies that manager planning excludes documentary JSON while retaining transport context unchanged. |
| **passed** | test_maintainability_context_propagation::test_coordinator_plans_without_documentary_json_while_retaining_transport | 364 | Verifies that coordinator planning excludes documentary JSON while retaining transport context on the request. |
| **passed** | test_maintainability_context_propagation::test_manager_coordinator_investigator_transport_preserves_full_canonical_context | 272 | Verifies that manager-coordinator-investigator transport preserves the full canonical context unchanged. |
| **passed** | test_maintainability_context_propagation::test_investigator_without_explicit_field_never_receives_documentary_context[False] | 387 | Verifies that an investigator without an explicit field never receives documentary context, textual or not. |
| **passed** | test_maintainability_context_propagation::test_investigator_without_explicit_field_never_receives_documentary_context[True] | 345 | Verifies that an investigator without an explicit field never receives documentary context, textual or not. |

##### pipeline/test_maintainability_selection.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_selection::test_selection_derives_required_coordinators_without_exposing_a_manager_toggle | 16 | Verifies that selection derives required coordinators without exposing a manager toggle. |
| **passed** | test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection0] | 8 | Verifies that empty, manager-keyed, cross-coordinator, duplicate, or unknown selections are rejected. |
| **passed** | test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection1] | 10 | Verifies that empty, manager-keyed, cross-coordinator, duplicate, or unknown selections are rejected. |
| **passed** | test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection2] | 9 | Verifies that empty, manager-keyed, cross-coordinator, duplicate, or unknown selections are rejected. |
| **passed** | test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection3] | 7 | Verifies that empty, manager-keyed, cross-coordinator, duplicate, or unknown selections are rejected. |
| **passed** | test_maintainability_selection::test_invalid_or_cross_coordinator_selection_is_rejected[selection4] | 11 | Verifies that empty, manager-keyed, cross-coordinator, duplicate, or unknown selections are rejected. |
| **passed** | test_maintainability_selection::test_selection_requires_the_maintainability_attribute | 9 | Verifies that maintainability selection requires the maintainability attribute. |

##### pipeline/test_maintainability_v2_delegation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_v2_delegation::test_single_assignment_preserves_inputs_output_provenance_and_usage | 153 | Verifies that a single assignment preserves inputs, objective, constraints, snapshot, and usage. |
| **passed** | test_maintainability_v2_delegation::test_coordinator_request_excludes_sibling_selection_manifest[modularity-Evaluate component responsibility cohesion.] | 12 | Verifies that coordinator requests exclude the sibling selection manifest and global objective text. |
| **passed** | test_maintainability_v2_delegation::test_coordinator_request_excludes_sibling_selection_manifest[testability-Evaluate controllability and isolation for independent tests.] | 11 | Verifies that coordinator requests exclude the sibling selection manifest and global objective text. |
| **passed** | test_maintainability_v2_delegation::test_multiple_assignments_are_concurrent_isolated_and_stably_ordered | 146 | Verifies that multiple assignments run concurrently isolated with separate caches and stable order. |
| **passed** | test_maintainability_v2_delegation::test_empty_plan_does_not_resolve_or_invoke_children_or_llm | 103 | Verifies that an empty plan resolves nothing, invokes no children, calls no LLM, and reports not_required. |
| **passed** | test_maintainability_v2_delegation::test_unknown_coordinator_retains_individual_failure_and_successful_sibling | 110 | Verifies that an unknown coordinator is skipped individually while a successful sibling completes. |
| **passed** | test_maintainability_v2_delegation::test_partial_failure_preserves_success_and_failed_usage_without_leaking_payload | 156 | Verifies that partial failure preserves the successful sibling and failed usage without leaking payloads. |
| **passed** | test_maintainability_v2_delegation::test_mismatched_result_identity_is_failed_but_full_output_is_retained[repository_id-other] | 93 | Verifies that mismatched repository identity fails the record while retaining full output and usage. |
| **passed** | test_maintainability_v2_delegation::test_mismatched_result_identity_is_failed_but_full_output_is_retained[snapshot_hash-stale] | 93 | Verifies that mismatched repository identity fails the record while retaining full output and usage. |
| **passed** | test_maintainability_v2_delegation::test_mismatched_result_identity_is_failed_but_full_output_is_retained[commit-other] | 108 | Verifies that mismatched repository identity fails the record while retaining full output and usage. |
| **passed** | test_maintainability_v2_delegation::test_invalid_assignment_scope_skips_without_constructing_a_coordinator | 102 | Verifies that an invalid assignment scope is skipped without constructing a coordinator. |
| **passed** | test_maintainability_v2_delegation::test_exact_duplicate_not_executed_twice_and_has_distinct_trace_record | 92 | Verifies that an exact duplicate assignment is not executed twice and gets a distinct duplicate trace record. |
| **passed** | test_maintainability_v2_delegation::test_wrong_manager_snapshot_does_not_dispatch | 90 | Verifies that a wrong manager snapshot fails delegation without dispatching any coordinator. |
| **passed** | test_maintainability_v2_delegation::test_insufficient_call_budget_does_not_start_children | 135 | Verifies that insufficient call budget fails the assignment without constructing any child coordinator. |
| **passed** | test_maintainability_v2_delegation::test_real_modularity_planner_is_invoked_and_explicitly_remains_partial | 159 | Verifies that the real modularity planner is invoked once and explicitly remains partial with uncovered requirements. |
| **passed** | test_maintainability_v2_delegation::test_manager_keeps_existing_planning_budget_defaults | 7 | Verifies that the manager keeps existing parallel and planning budget defaults. |
| **passed** | test_maintainability_v2_delegation::test_planning_only_registration_cannot_claim_a_completed_assessment | 95 | Verifies that a planning-only registration cannot claim a completed assessment, staying partial. |
| **passed** | test_maintainability_v2_delegation::test_invalid_or_failed_output_retained_without_false_success[changes0] | 138 | Verifies that invalid or failed coordinator output is retained as failed without false success. |
| **passed** | test_maintainability_v2_delegation::test_invalid_or_failed_output_retained_without_false_success[changes1] | 107 | Verifies that invalid or failed coordinator output is retained as failed without false success. |
| **passed** | test_maintainability_v2_delegation::test_invalid_or_failed_output_retained_without_false_success[changes2] | 105 | Verifies that invalid or failed coordinator output is retained as failed without false success. |
| **passed** | test_maintainability_v2_delegation::test_non_structured_output_retained_as_invalid_raw_response | 131 | Verifies that non-structured output is retained as failed with a result-contract code. |
| **passed** | test_maintainability_v2_delegation::test_timeout_is_an_individual_error_not_a_success | 93 | Verifies that a coordinator timeout is recorded as an individual timeout error, not success. |
| **passed** | test_maintainability_v2_delegation::test_registered_assessment_output_does_not_require_a_planner_state | 103 | Verifies that registered assessment output completes without requiring planner state. |

##### pipeline/test_maintainability_v2_finalization.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_v2_finalization::test_one_coordinator_retains_original_finding_and_all_provenance | 130 | Verifies that one coordinator finding retains its original payload and all provenance origins. |
| **passed** | test_maintainability_v2_finalization::test_multiple_different_findings_are_independent_when_no_shared_anchors | 143 | Verifies that multiple different findings stay independent when they share no anchors. |
| **passed** | test_maintainability_v2_finalization::test_only_exact_payloads_merge_preserving_original_ids_and_origins | 95 | Verifies that only exact payloads merge, preserving original ids and both origins. |
| **passed** | test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change0] | 90 | Verifies that relevant finding differences are not erased by deduplication, only linked by shared anchors. |
| **passed** | test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change1] | 95 | Verifies that relevant finding differences are not erased by deduplication, only linked by shared anchors. |
| **passed** | test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change2] | 110 | Verifies that relevant finding differences are not erased by deduplication, only linked by shared anchors. |
| **passed** | test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change3] | 155 | Verifies that relevant finding differences are not erased by deduplication, only linked by shared anchors. |
| **passed** | test_maintainability_v2_finalization::test_relevant_differences_are_not_erased_by_deduplication[change4] | 98 | Verifies that relevant finding differences are not erased by deduplication, only linked by shared anchors. |
| **passed** | test_maintainability_v2_finalization::test_shared_file_links_do_not_require_the_same_evidence_window_or_merge | 111 | Verifies that findings sharing a file link by anchors without requiring the same evidence window or merging. |
| **passed** | test_maintainability_v2_finalization::test_completed_coordinator_without_findings_does_not_establish_compliance | 106 | Verifies that a completed coordinator without findings does not establish global compliance. |
| **passed** | test_maintainability_v2_finalization::test_no_assignments_is_distinct_from_a_failed_or_completed_audit | 170 | Verifies that having no assignments is not_applicable, distinct from failed or completed audits. |
| **passed** | test_maintainability_v2_finalization::test_partial_and_total_failures_remain_explicit[False] | 134 | Verifies that partial and total coordinator failures remain explicit without leaking child payloads. |
| **passed** | test_maintainability_v2_finalization::test_partial_and_total_failures_remain_explicit[True] | 95 | Verifies that partial and total coordinator failures remain explicit without leaking child payloads. |
| **passed** | test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[unknown_evidence] | 208 | Verifies that integrity errors preserve raw findings while keeping the result partial without global success. |
| **passed** | test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[stale_evidence] | 357 | Verifies that integrity errors preserve raw findings while keeping the result partial without global success. |
| **passed** | test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[duplicate_id] | 364 | Verifies that integrity errors preserve raw findings while keeping the result partial without global success. |
| **passed** | test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[key_mismatch] | 331 | Verifies that integrity errors preserve raw findings while keeping the result partial without global success. |
| **passed** | test_maintainability_v2_finalization::test_integrity_errors_preserve_raw_findings_without_global_success[missing_id] | 254 | Verifies that integrity errors preserve raw findings while keeping the result partial without global success. |
| **passed** | test_maintainability_v2_finalization::test_missing_or_unassigned_receipts_cannot_establish_completion | 392 | Verifies that missing or unassigned receipts fail completion with a missing_receipt issue. |
| **passed** | test_maintainability_v2_finalization::test_duplicate_receipts_and_repeated_nodes_do_not_double_charge | 375 | Verifies that duplicate receipts and repeated nodes do not double-charge consumption. |
| **passed** | test_maintainability_v2_finalization::test_canonical_consolidated_findings_keep_nested_contributions | 180 | Verifies that canonical consolidated findings keep nested contributions and disputed inconclusive entries. |
| **passed** | test_maintainability_v2_finalization::test_serialized_audit_rejects_unknown_relation_references | 343 | Verifies that a serialized audit rejects unknown relation references. |
| **passed** | test_maintainability_v2_finalization::test_full_graph_ends_after_finalization_with_only_one_manager_model_call | 147 | Verifies that the full graph ends after finalize_audit with only one manager model call. |
| **passed** | test_maintainability_v2_finalization::test_graph_closes_on_empty_plan_or_planning_error[False] | 96 | Verifies that the graph closes at finalize on an empty plan as not_applicable or planning error as failed. |
| **passed** | test_maintainability_v2_finalization::test_graph_closes_on_empty_plan_or_planning_error[True] | 95 | Verifies that the graph closes at finalize on an empty plan as not_applicable or planning error as failed. |
| **passed** | test_maintainability_v2_finalization::test_real_modularity_remains_partial_and_does_not_manufacture_findings | 146 | Verifies that real modularity remains partial and manufactures no findings. |
| **passed** | test_maintainability_v2_finalization::test_same_text_and_evidence_id_do_not_merge_different_source_receipts | 99 | Verifies that same text and evidence id from different receipts do not merge. |
| **passed** | test_maintainability_v2_finalization::test_explicit_inconclusive_finding_remains_inconclusive_without_confidence_adjustment | 98 | Verifies that an explicit inconclusive finding stays inconclusive without confidence adjustment. |
| **passed** | test_maintainability_v2_finalization::test_legacy_validation_fields_are_opaque_not_a_manager_verdict | 93 | Verifies that legacy validation fields stay opaque and are not treated as a manager verdict. |
| **passed** | test_maintainability_v2_finalization::test_synthesis_is_stable_under_receipt_order_changes | 93 | Verifies that synthesis is stable when coordinator receipt order changes. |
| **passed** | test_maintainability_v2_finalization::test_historical_native_request_evidence_is_not_current_audit_coverage | 89 | Verifies that historical native-request evidence is not counted as current audit coverage. |

##### pipeline/test_maintainability_v2_plan_audit.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_v2_plan_audit::test_specific_request_selects_one_from_dynamic_catalog | 90 | Verifies that a specific request selects one coordinator from the dynamic catalog with snapshot context. |
| **passed** | test_maintainability_v2_plan_audit::test_multiple_coordinators_have_specific_independent_objectives | 199 | Verifies that multiple coordinators receive specific independent objectives. |
| **passed** | test_maintainability_v2_plan_audit::test_general_request_does_not_force_all_registered_coordinators | 256 | Verifies that a general request does not force all registered coordinators into the plan. |
| **passed** | test_maintainability_v2_plan_audit::test_component_scope_inherited_and_request_constraints_are_not_lost | 414 | Verifies that component scope is inherited and request constraints are preserved with read-only additions. |
| **passed** | test_maintainability_v2_plan_audit::test_narrower_scope_is_allowed_and_paths_normalized | 262 | Verifies that narrower scope than the request is allowed with normalized paths. |
| **passed** | test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope0] | 250 | Verifies that scope expansion or inaccessible scope is rejected as an invalid plan. |
| **passed** | test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope1] | 185 | Verifies that scope expansion or inaccessible scope is rejected as an invalid plan. |
| **passed** | test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope2] | 332 | Verifies that scope expansion or inaccessible scope is rejected as an invalid plan. |
| **passed** | test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope3] | 375 | Verifies that scope expansion or inaccessible scope is rejected as an invalid plan. |
| **passed** | test_maintainability_v2_plan_audit::test_scope_expansion_or_inaccessible_scope_is_rejected[scope4] | 223 | Verifies that scope expansion or inaccessible scope is rejected as an invalid plan. |
| **passed** | test_maintainability_v2_plan_audit::test_no_compatible_coordinator_allows_explained_empty_plan[capabilities0] | 94 | Verifies that no compatible coordinator allows an explained empty plan with uncovered requirements. |
| **passed** | test_maintainability_v2_plan_audit::test_no_compatible_coordinator_allows_explained_empty_plan[capabilities1] | 91 | Verifies that no compatible coordinator allows an explained empty plan with uncovered requirements. |
| **passed** | test_maintainability_v2_plan_audit::test_empty_plan_without_explanation_is_not_a_valid_plan | 95 | Verifies that an empty plan without explanation is invalid with an explicit limitation. |
| **passed** | test_maintainability_v2_plan_audit::test_fictitious_coordinator_rejected_without_silently_replacing_it | 99 | Verifies that a fictitious coordinator is rejected without silently replacing it. |
| **passed** | test_maintainability_v2_plan_audit::test_exact_duplicates_removed_but_distinct_objectives_preserved | 113 | Verifies that exact duplicate assignments are removed while distinct objectives are preserved. |
| **passed** | test_maintainability_v2_plan_audit::test_order_is_deterministic_and_model_limitations_are_preserved | 113 | Verifies that plan order is deterministic and model limitations are preserved. |
| **passed** | test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[not json] | 91 | Verifies that invalid model responses and provider failures are explicit without leaking the provider payload. |
| **passed** | test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response1] | 92 | Verifies that invalid model responses and provider failures are explicit without leaking the provider payload. |
| **passed** | test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response2] | 90 | Verifies that invalid model responses and provider failures are explicit without leaking the provider payload. |
| **passed** | test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response3] | 97 | Verifies that invalid model responses and provider failures are explicit without leaking the provider payload. |
| **passed** | test_maintainability_v2_plan_audit::test_invalid_model_response_or_provider_failure_is_explicit[response4] | 91 | Verifies that invalid model responses and provider failures are explicit without leaking the provider payload. |
| **passed** | test_maintainability_v2_plan_audit::test_duplicate_catalog_ids_fail_before_calling_model | 8 | Verifies that duplicate coordinator catalog ids fail before any model call. |
| **passed** | test_maintainability_v2_plan_audit::test_planner_config_rejects_tools_and_other_prompt_nodes | 6 | Verifies that planner config rejects tools and prompt nodes other than plan_audit. |
| **passed** | test_maintainability_v2_plan_audit::test_public_entry_point_runs_only_plan_audit | 146 | Verifies that the public entry point runs only plan_audit with one model call and no tools. |
| **passed** | test_maintainability_v2_plan_audit::test_native_structured_output_is_locally_validated | 239 | Verifies that native structured plan output is locally validated with accounted tokens. |
| **passed** | test_maintainability_v2_plan_audit::test_per_call_context_limit_returns_explicit_failure_without_provider_call | 360 | Verifies that exceeding the per-call context limit fails explicitly without a provider call. |

##### pipeline/test_maintainability_v2_runner.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_v2_runner::test_prompt_required_and_repeatable_scope_constraints | 59 | Verifies that prompt is required and target and constraint options are repeatable. |
| **passed** | test_maintainability_v2_runner::test_stops_at_plan_and_overwrites_canonical_output[False] | 259 | Verifies that the runner stops at plan and overwrites canonical output with the restored plan. |
| **passed** | test_maintainability_v2_runner::test_stops_at_plan_and_overwrites_canonical_output[True] | 112 | Verifies that the runner stops at plan and overwrites canonical output with the restored plan. |
| **passed** | test_maintainability_v2_runner::test_run_loads_capabilities_and_closes_model_on_failure | 12 | Verifies that run loads capabilities and closes the model when execution fails. |
| **passed** | test_maintainability_v2_runner::test_runner_uses_registered_coordinators_when_capabilities_omitted | 12 | Verifies that the runner uses registered coordinators when capabilities are omitted. |
| **passed** | test_maintainability_v2_runner::test_runner_loads_canonical_context_for_transport_without_changing_scope | 245 | Verifies that the runner loads canonical context for transport without changing targets or objective. |
| **passed** | test_maintainability_v2_runner::test_runner_rejects_noncanonical_context_before_constructing_a_model | 11 | Verifies that the runner rejects noncanonical context before constructing any model. |
| **passed** | test_maintainability_v2_runner::test_runner_default_reaches_finalize_and_serializes_final_result | 99 | Verifies that the default runner reaches finalize and serializes the final result to the destination. |

##### pipeline/test_maintainability_v2_selection_enforcement.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_v2_selection_enforcement::test_planner_catalog_is_restricted_to_the_selection | 92 | Verifies that the planner catalog is restricted to the maintainability selection. |
| **passed** | test_maintainability_v2_selection_enforcement::test_assignment_to_an_unselected_coordinator_is_rejected_deterministically | 104 | Verifies that assignment to an unselected coordinator is rejected deterministically as invalid. |
| **passed** | test_maintainability_v2_selection_enforcement::test_selection_may_enumerate_several_coordinators | 92 | Verifies that selection may enumerate several coordinators in the planner catalog. |
| **passed** | test_maintainability_v2_selection_enforcement::test_no_selection_preserves_the_legacy_full_catalog | 89 | Verifies that with no selection the legacy full coordinator catalog is preserved. |
| **passed** | test_maintainability_v2_selection_enforcement::test_selected_coordinators_ignores_unregistered_keys | 8 | Verifies that selected_coordinators ignores unregistered keys and defaults to the full catalog. |

##### pipeline/test_maintainability_versions.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_maintainability_versions::test_boundary_version_owns_its_contracts_and_prompt_resources[v1] | 9 | Verifies that each boundary version owns its request and config contracts and non-empty prompt resources. |
| **passed** | test_maintainability_versions::test_boundary_version_owns_its_contracts_and_prompt_resources[v2] | 15 | Verifies that each boundary version owns its request and config contracts and non-empty prompt resources. |
| **passed** | test_maintainability_versions::test_boundary_v2_imports_without_v1_and_production_stays_on_v1 | 8409 | Verifies that boundary v2 imports without v1 in fresh interpreters and production stays on v1. |

##### pipeline/test_modularity_v2_execution.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_modularity_v2_execution::test_executes_only_selected_investigators_and_aggregates_once[1] | 107 | Verifies that only selected investigators execute, aggregating once without global compliance. |
| **passed** | test_modularity_v2_execution::test_executes_only_selected_investigators_and_aggregates_once[2] | 113 | Verifies that only selected investigators execute, aggregating once without global compliance. |
| **passed** | test_modularity_v2_execution::test_executes_only_selected_investigators_and_aggregates_once[3] | 118 | Verifies that only selected investigators execute, aggregating once without global compliance. |
| **passed** | test_modularity_v2_execution::test_empty_plan_runs_no_investigator | 111 | Verifies that an empty plan runs no investigator and reports not_applicable. |
| **passed** | test_modularity_v2_execution::test_checkout_semantics_constraints_and_identity_travel_in_native_context | 165 | Verifies that checkout semantics, constraints, and snapshot identity travel in the native context. |
| **passed** | test_modularity_v2_execution::test_documentary_request_preserves_scope_but_does_not_forward_external_instructions | 176 | Verifies that documentary requests preserve scope but drop external instruction fields and follow-ups. |
| **passed** | test_modularity_v2_execution::test_partial_and_total_failures_preserve_successful_siblings[False] | 352 | Verifies that partial and total failures preserve successful siblings and estimated usage without leaks. |
| **passed** | test_modularity_v2_execution::test_partial_and_total_failures_preserve_successful_siblings[True] | 286 | Verifies that partial and total failures preserve successful siblings and estimated usage without leaks. |
| **passed** | test_modularity_v2_execution::test_no_finding_and_inconclusive_results_are_not_fabricated_as_findings | 152 | Verifies that no_finding and inconclusive results are never fabricated as findings. |
| **passed** | test_modularity_v2_execution::test_equivalent_findings_merge_without_losing_evidence_or_original_origins | 122 | Verifies that equivalent findings from two investigators merge keeping evidence and original origins. |
| **passed** | test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes0] | 231 | Verifies that related but non-equivalent findings keep original values, linked only by shared anchors. |
| **passed** | test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes1] | 159 | Verifies that related but non-equivalent findings keep original values, linked only by shared anchors. |
| **passed** | test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes2] | 122 | Verifies that related but non-equivalent findings keep original values, linked only by shared anchors. |
| **passed** | test_modularity_v2_execution::test_related_but_non_equivalent_findings_keep_original_values[changes3] | 184 | Verifies that related but non-equivalent findings keep original values, linked only by shared anchors. |
| **passed** | test_modularity_v2_execution::test_invalid_evidence_is_reported_and_original_payload_is_retained | 183 | Verifies that invalid evidence is reported as not fully supported while the original payload is retained. |
| **passed** | test_modularity_v2_execution::test_native_continuation_is_forwarded_not_reinvented | 224 | Verifies that native continuation is forwarded unchanged, not reinvented. |
| **passed** | test_modularity_v2_execution::test_unsupported_continuation_does_not_silently_start_a_fresh_investigation | 129 | Verifies that an unsupported continuation fails instead of silently starting a fresh investigation. |
| **passed** | test_modularity_v2_execution::test_concurrent_children_have_isolated_caches_and_budget_scopes | 121 | Verifies that concurrent children have isolated query caches and budget scopes sharing one root. |
| **passed** | test_modularity_v2_execution::test_identical_native_requests_are_not_dispatched_twice | 133 | Verifies that identical native requests are not dispatched twice, failing the duplicate as partial. |
| **passed** | test_modularity_v2_execution::test_underreported_tokens_do_not_disappear_or_get_charged_twice | 118 | Verifies that underreported tokens are accounted once at the invocation level, neither lost nor double-charged. |
| **passed** | test_modularity_v2_execution::test_investigator_cannot_override_global_budget_policy | 9 | Verifies that investigators cannot override the global budget policy with unlimited switches. |
| **passed** | test_modularity_v2_execution::test_coordinator_cancellation_reaches_the_actual_child_task | 111 | Verifies that coordinator cancellation reaches the actual child task as CancelledError. |
| **passed** | test_modularity_v2_execution::test_validation_failure_in_one_result_does_not_erase_a_valid_sibling | 118 | Verifies that a validation failure in one result does not erase a valid sibling. |
| **passed** | test_modularity_v2_execution::test_insufficient_envelope_does_not_start_or_charge_an_investigator | 109 | Verifies that an insufficient envelope does not start or charge an investigator. |
| **passed** | test_modularity_v2_execution::test_non_executable_registration_returns_an_error_not_a_fabricated_result | 114 | Verifies that a non-executable registration returns an error record, not a fabricated result. |
| **passed** | test_modularity_v2_execution::test_planner_failure_closes_the_graph_without_invoking_any_investigator | 87 | Verifies that planner failure closes the graph at finalize without invoking any investigator. |
| **passed** | test_modularity_v2_execution::test_single_invocation_limit_is_effective_without_forcing_all_three | 129 | Verifies that a single-invocation limit executes only one investigator and leaves two not executed. |
| **passed** | test_modularity_v2_execution::test_negative_reported_usage_is_not_accepted_as_a_resource_credit | 149 | Verifies that negative reported usage is rejected as invalid consumption, never a credit. |
| **passed** | test_modularity_v2_execution::test_documentary_finding_schema_has_no_legacy_review_fields | 175 | Verifies that the documentary finding schema excludes legacy review fields from model and JSON schema. |
| **passed** | test_modularity_v2_execution::test_v2_graph_uses_unified_agent_observer_without_extra_calls | 132 | Verifies that the v2 graph uses the unified agent observer without extra model calls. |

##### pipeline/test_modularity_v2_hierarchy.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[True-False] | 1777 | Verifies that the real investigator hierarchy retains documentary context and provenance across budget modes. |
| **passed** | test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[True-True] | 1671 | Verifies that the real investigator hierarchy retains documentary context and provenance across budget modes. |
| **passed** | test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[False-False] | 1160 | Verifies that the real investigator hierarchy retains documentary context and provenance across budget modes. |
| **passed** | test_modularity_v2_hierarchy::test_real_investigator_hierarchy_retains_documentary_context_and_provenance[False-True] | 1321 | Verifies that the real investigator hierarchy retains documentary context and provenance across budget modes. |
| **passed** | test_modularity_v2_hierarchy::test_manager_collects_coordinator_findings_from_a_simulated_native_investigator | 330 | Verifies that the manager collects coordinator findings from a simulated native investigator, completed. |

##### pipeline/test_modularity_v2_plan_assessment.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **failed** | test_modularity_v2_plan_assessment::test_real_catalog_contains_only_documentary_boundary_v2 | 90 | Verifies that the real catalog contains only the documentary boundary v2 investigator. Error:   Use -v to get more diff |
| **passed** | test_modularity_v2_plan_assessment::test_distinct_objectives_use_only_the_available_specialty | 103 | Verifies that distinct objectives use only the available specialty investigator. |
| **passed** | test_modularity_v2_plan_assessment::test_general_architecture_request_does_not_require_all_investigators | 88 | Verifies that a general architecture request does not require all investigators. |
| **passed** | test_modularity_v2_plan_assessment::test_scoped_checkout_preserves_original_and_delegated_objectives_and_restrictions | 97 | Verifies that scoped checkout preserves original and delegated objectives and restrictions. |
| **passed** | test_modularity_v2_plan_assessment::test_semantic_checkout_without_a_path_is_not_invented_or_discarded | 101 | Verifies that a semantic checkout without a path is neither invented nor discarded. |
| **passed** | test_modularity_v2_plan_assessment::test_empty_or_incompatible_partial_catalog_retains_uncovered_requirements[capabilities0] | 142 | Verifies that empty or incompatible partial catalogs retain uncovered requirements explicitly. |
| **passed** | test_modularity_v2_plan_assessment::test_empty_or_incompatible_partial_catalog_retains_uncovered_requirements[capabilities1] | 130 | Verifies that empty or incompatible partial catalogs retain uncovered requirements explicitly. |
| **passed** | test_modularity_v2_plan_assessment::test_partial_catalog_can_select_only_its_available_investigator | 113 | Verifies that a partial catalog can select only its available investigator. |
| **passed** | test_modularity_v2_plan_assessment::test_unknown_or_unavailable_id_fails_without_fallback_plan[invented] | 104 | Verifies that unknown or unavailable investigator ids fail without a fallback plan. |
| **passed** | test_modularity_v2_plan_assessment::test_unknown_or_unavailable_id_fails_without_fallback_plan[dependency_impact] | 101 | Verifies that unknown or unavailable investigator ids fail without a fallback plan. |
| **passed** | test_modularity_v2_plan_assessment::test_unknown_or_unavailable_id_fails_without_fallback_plan[responsibility] | 95 | Verifies that unknown or unavailable investigator ids fail without a fallback plan. |
| **passed** | test_modularity_v2_plan_assessment::test_exact_duplicates_removed_without_merging_distinct_assignments | 86 | Verifies that exact duplicate assignments are removed without merging distinct ones. |
| **passed** | test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets0] | 92 | Verifies that scope expansion and invalid paths are rejected as invalid plans. |
| **passed** | test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets1] | 86 | Verifies that scope expansion and invalid paths are rejected as invalid plans. |
| **passed** | test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets2] | 87 | Verifies that scope expansion and invalid paths are rejected as invalid plans. |
| **passed** | test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets3] | 92 | Verifies that scope expansion and invalid paths are rejected as invalid plans. |
| **passed** | test_modularity_v2_plan_assessment::test_scope_expansion_and_invalid_paths_are_rejected[targets4] | 87 | Verifies that scope expansion and invalid paths are rejected as invalid plans. |
| **passed** | test_modularity_v2_plan_assessment::test_valid_narrow_scope_and_assignment_constraints_survive | 92 | Verifies that a valid narrow scope and assignment constraints survive planning. |
| **passed** | test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[not JSON] | 125 | Verifies that invalid responses and unexplained empty plans are explicit failures. |
| **passed** | test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response1] | 142 | Verifies that invalid responses and unexplained empty plans are explicit failures. |
| **passed** | test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response2] | 122 | Verifies that invalid responses and unexplained empty plans are explicit failures. |
| **passed** | test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response3] | 105 | Verifies that invalid responses and unexplained empty plans are explicit failures. |
| **passed** | test_modularity_v2_plan_assessment::test_invalid_response_and_unexplained_empty_plan_are_explicit[response4] | 125 | Verifies that invalid responses and unexplained empty plans are explicit failures. |
| **passed** | test_modularity_v2_plan_assessment::test_order_and_serialization_are_deterministic | 184 | Verifies that plan order and serialization are deterministic with limitations preserved. |
| **failed** | test_modularity_v2_plan_assessment::test_catalogs_bind_real_contracts_and_discovery_does_not_construct_agents | 15 | Verifies that catalogs bind real contracts and discovery constructs no agents. Error:   Use -v to get more diff |
| **failed** | test_modularity_v2_plan_assessment::test_catalog_override_cannot_reintroduce_legacy_investigators[responsibility] | 128 | Verifies that catalog overrides cannot reintroduce legacy investigators before any model call. Error: Failed: DID NOT RAISE ValueError |
| **passed** | test_modularity_v2_plan_assessment::test_catalog_override_cannot_reintroduce_legacy_investigators[dependency_impact] | 111 | Verifies that catalog overrides cannot reintroduce legacy investigators before any model call. |
| **failed** | test_modularity_v2_plan_assessment::test_manager_advertises_only_the_actual_documentary_boundary_capabilities | 12 | Verifies that the manager advertises only actual documentary boundary capabilities. Error:   Use -v to get more diff |
| **failed** | test_modularity_v2_plan_assessment::test_manager_default_node_state_discovers_modularity | 131 | Verifies that the manager default state discovers modularity and reusability coordinators. Error:   Use -v to get more diff |
| **passed** | test_modularity_v2_plan_assessment::test_manager_to_modularity_planning_integration_without_delegation | 155 | Verifies that end-to-end manager-to-modularity planning runs without delegation or tool calls. |
| **passed** | test_modularity_v2_plan_assessment::test_duplicate_catalog_ids_and_direct_tools_rejected | 7 | Verifies that duplicate catalog ids and direct tool assignments in plans are rejected. |
| **passed** | test_modularity_v2_plan_assessment::test_provider_failure_retains_estimated_consumption_and_safe_diagnostic | 215 | Verifies that provider failure retains estimated consumption with a safe diagnostic. |
| **passed** | test_modularity_v2_plan_assessment::test_native_structured_response_still_rejects_unknown_investigators | 90 | Verifies that native structured responses still reject unknown investigators as invalid plans. |
| **passed** | test_modularity_v2_plan_assessment::test_independent_runner_stops_after_plan_assessment | 93 | Verifies that the independent runner stops after plan assessment with no delegation. |
| **passed** | test_modularity_v2_plan_assessment::test_runner_respects_registered_subset_or_empty_catalog[options0-expected0] | 14 | Verifies that the runner respects a registered subset or empty investigator catalog. |
| **passed** | test_modularity_v2_plan_assessment::test_runner_respects_registered_subset_or_empty_catalog[options1-expected1] | 14 | Verifies that the runner respects a registered subset or empty investigator catalog. |
| **passed** | test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[invented] | 16 | Verifies that the runner rejects unregistered investigator selection before model creation. |
| **failed** | test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[responsibility] | 20 | Verifies that the runner rejects unregistered investigator selection before model creation. Error: AssertionError: Unknown selection must fail before loading a provider. |
| **passed** | test_modularity_v2_plan_assessment::test_runner_rejects_unregistered_selection_before_model_creation[dependency_impact] | 11 | Verifies that the runner rejects unregistered investigator selection before model creation. |
| **passed** | test_modularity_v2_plan_assessment::test_runner_default_reaches_final_assessment_without_inventing_investigations | 124 | Verifies that the default runner reaches final assessment without inventing investigations. |

##### pipeline/test_pipeline_ports.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_pipeline_ports.TestCallbackPorts::test_noop_never_touches_http | 11 | Verifies that the noop tracing and sink ports never touch HTTP and acknowledge nothing. |
| **passed** | test_pipeline_ports.TestCallbackPorts::test_backend_sink_forwards_to_client | 13 | Verifies that the backend sink forwards running, complete, and close events to the client in order. |
| **passed** | test_pipeline_ports.TestPortsInjectedIntoPipeline::test_pipeline_runs_with_noop_tracing_and_recorder_sink | 13 | Verifies that the pipeline runs with noop tracing and a recorder sink, reporting both stage rows. |
| **passed** | test_pipeline_ports::test_pipeline_closes_definition_resources_if_composition_fails | 13 | Verifies that pipeline definition resources are closed when composition fails. |

##### pipeline/test_response_healing.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_response_healing::test_prunes_nested_and_array_extras_with_paths | 10 | Verifies that healing prunes nested and array extras and reports each dropped path. |
| **passed** | test_response_healing::test_keeps_free_form_maps_and_singleton_arrays | 8 | Verifies that healing keeps free-form maps and singleton arrays without dropping fields. |
| **passed** | test_response_healing::test_diagram_with_extras_validates | 15 | Verifies that a diagram with extra fields validates after pruning unused fields. |
| **passed** | test_response_healing::test_snapshot_ignores_invalid_escape_warnings | 112 | Verifies that snapshot building ignores invalid-escape SyntaxWarnings from source files. |

##### pipeline/test_reusability_v2_coordinator.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_reusability_v2_coordinator::test_reusability_catalog_registers_active_investigators | 8 | Verifies that the reusability catalog registers exactly the active v2 investigators and coordinator. |
| **passed** | test_reusability_v2_coordinator::test_reusability_with_empty_selection_returns_not_applicable | 120 | Verifies that reusability with an empty selection returns not_applicable with an empty plan and registry. |

#### project-analysis (11 archivos · 122 tests)

##### project_analysis/test_document_indexing.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_document_indexing::test_index_retrieval_retains_exact_original_and_excludes_dependencies | 691 | Verifies that retrieval retains exact original content and headings, excludes dependencies, and survives local file removal. |
| **passed** | test_document_indexing::test_incremental_commits_preserve_old_results_and_reuse_unchanged_documents | 1255 | Verifies that incremental commits preserve old index results, reuse unchanged documents, and drop removed ones from the new index. |
| **passed** | test_document_indexing::test_repository_isolation_and_bound_langchain_tools | 918 | Verifies that repositories stay isolated, LangChain document tools are bound to one index, and cross-index or path-escape access fails. |
| **passed** | test_document_indexing::test_langgraph_tool_node_can_consume_the_opt_in_tools | 472 | Verifies that a LangGraph ToolNode can consume the opt-in document tools and return results for the bound index commit. |
| **passed** | test_document_indexing::test_deduplicated_sources_keep_path_provenance_and_survive_reopening | 824 | Verifies that deduplicated identical sources keep separate path provenance, survive reopening, and remain readable after rename. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Same\nfirst\n\n# Same\nsecond\n] | 7 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[\n# Top\n\n## Child\n\n### Deep\ntext\n] | 8 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Top\n~~~md\n## Fake\n\ncontent\n~~~\n## Real\nbody] | 9 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Top\n```\n## Fake\nunterminated\n] | 7 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[no headings\r\n  text\t  \r\n\r\nnext paragraph] | 7 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[\n\n] | 8 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[] | 7 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_splitter_covers_every_original_line_without_normalizing[# Header only] | 8 | Verifies that the section splitter covers every original line without normalizing text and ignores headings inside fenced blocks. |
| **passed** | test_document_indexing::test_paragraphs_share_sections_but_repeated_headings_do_not | 6 | Verifies that paragraphs share a section under one heading while a repeated heading starts a new section. |
| **passed** | test_document_indexing::test_bm25_ranking_and_literal_query | 608 | Verifies that BM25 ranks the precise document first, treats queries literally, and rejects invalid limits or unknown indexes. |
| **passed** | test_document_indexing::test_failed_index_is_atomic_and_uncommitted_files_are_ignored | 1795 | Verifies that a failed index is atomic, uncommitted files are ignored, and file, total-byte, and document limits are enforced. |
| **passed** | test_document_indexing::test_symlink_files_are_not_read | 868 | Verifies that committed symlink files are not read or listed when indexing a repository. |
| **passed** | test_document_indexing::test_nested_directory_scope_verifies_commit_without_expanding_to_parent | 1276 | Verifies that indexing a nested directory verifies its commit without expanding to the parent or using uncommitted edits. |

##### project_analysis/test_document_indexing_cli.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_document_indexing_cli::test_list_search_and_reuse | 580 | Verifies that the CLI lists indexed documents, searches them, reports reuse on a second run, and distinguishes absent terms. |
| **passed** | test_document_indexing_cli::test_default_database_can_be_overridden_by_host | 406 | Verifies that the default host-cache database is used when no --database is given and can be redirected by host environment. |
| **passed** | test_document_indexing_cli::test_database_inside_repository_is_rejected_before_writing | 225 | Verifies that a database path inside the audited repository is rejected before anything is written. |
| **passed** | test_document_indexing_cli::test_bad_repository_and_invalid_commit_fail | 310 | Verifies that a missing repository and an invalid commit both fail with clear CLI errors. |
| **passed** | test_document_indexing_cli::test_invalid_arguments_are_rejected_without_creating_database[options0] | 206 | Verifies that invalid --limit or blank --query values are rejected without creating a database. |
| **passed** | test_document_indexing_cli::test_invalid_arguments_are_rejected_without_creating_database[options1] | 221 | Verifies that invalid --limit or blank --query values are rejected without creating a database. |
| **passed** | test_document_indexing_cli::test_invalid_arguments_are_rejected_without_creating_database[options2] | 203 | Verifies that invalid --limit or blank --query values are rejected without creating a database. |
| **passed** | test_document_indexing_cli::test_direct_script_execution | 1181 | Verifies that running the indexing script directly indexes and searches a committed repository successfully. |
| **passed** | test_document_indexing_cli::test_json_export_payload_without_reading_json[None] | 432 | Verifies that the JSON export payload contains summary, documents, query, and search results with provenance. |
| **passed** | test_document_indexing_cli::test_json_export_payload_without_reading_json[gateway] | 365 | Verifies that the JSON export payload contains summary, documents, query, and search results with provenance. |
| **passed** | test_document_indexing_cli::test_json_export_payload_without_reading_json[absentword] | 363 | Verifies that the JSON export payload contains summary, documents, query, and search results with provenance. |
| **passed** | test_document_indexing_cli::test_export_includes_all_document_pages_and_untruncated_content | 635 | Verifies that JSON export includes all document pages beyond display limits and untruncated hit content. |
| **passed** | test_document_indexing_cli::test_export_never_overwrites_existing_files_or_database | 202 | Verifies that export refuses to overwrite an existing file or the database file and leaves user work intact. |
| **passed** | test_document_indexing_cli::test_cli_indexes_committed_directory_without_expanding_to_parent | 473 | Verifies that the CLI indexes a committed child directory without expanding to its parent repository. |

##### project_analysis/test_graph_extraction.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_graph_extraction::test_extracts_selected_commit_and_publishes_atomically | 316 | Verifies that extraction uses only the selected commit snapshot, reports phases in order, and publishes the artifact atomically. |
| **passed** | test_graph_extraction::test_failed_extraction_does_not_publish_partial_output | 308 | Verifies that failed extraction publishes no partial output and rejects paths outside the workspace or inside the repository. |
| **passed** | test_graph_extraction::test_real_git_and_graphify_work_on_windows_selector_loop | 2326 | Verifies that real git and graphify extraction complete on a Windows selector event loop and publish a non-empty artifact. |
| **passed** | test_graph_extraction::test_graph_job_reports_lifecycle_and_bounds_queue | 377 | Verifies that graph jobs deliver lifecycle phases, deduplicate an active task, and bound the pending queue. |
| **passed** | test_graph_extraction::test_snapshot_unpack_rejects_traversal_and_skips_links | 16 | Verifies that snapshot unpacking skips symlink entries, rejects path traversal entries, and extracts regular files. |
| **passed** | test_graph_extraction::test_publication_retries_transient_locks_without_exposing_partial_output | 80 | Verifies that publication retries a transient file lock without exposing partial output at the final path. |
| **passed** | test_graph_extraction::test_graph_callback_uses_task_route_and_private_capability[completed-None-{"phase":"completed"}] | 13 | Verifies that graph callbacks post to the task route with the private token header and exact phase payload. |
| **passed** | test_graph_extraction::test_graph_callback_uses_task_route_and_private_capability[failed-storage_failed-{"phase":"failed","errorCode":"storage_failed"}] | 11 | Verifies that graph callbacks post to the task route with the private token header and exact phase payload. |
| **failed** | test_graph_extraction::test_graph_jobs_report_failure_and_cancel_without_exposing_exception | 11 | Verifies that graph jobs report failure and cancellation with safe codes, require the token, and hide exception details in logs. Error:  +  where '' = <_pytest.logging.LogCaptureFixture object at 0x0000015F0F1889F0>.text |
| **passed** | test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure0-commit_unavailable] | 16 | Verifies that graph failure callbacks preserve safe error categories for commit, timeout, extractor, and storage failures. |
| **passed** | test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure1-timeout] | 14 | Verifies that graph failure callbacks preserve safe error categories for commit, timeout, extractor, and storage failures. |
| **passed** | test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure2-extractor_unavailable] | 15 | Verifies that graph failure callbacks preserve safe error categories for commit, timeout, extractor, and storage failures. |
| **passed** | test_graph_extraction::test_graph_failure_callbacks_preserve_safe_categories[failure3-storage_failed] | 14 | Verifies that graph failure callbacks preserve safe error categories for commit, timeout, extractor, and storage failures. |
| **passed** | test_graph_extraction::test_graph_http_accepts_without_waiting_and_rejects_invalid_commit | 21 | Verifies that the graph HTTP endpoint accepts valid requests with 202 without waiting and rejects an invalid commit hash. |

##### project_analysis/test_graphify.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_graphify::test_extract_real_code_without_modifying_repository | 1325 | Verifies that real graphify extraction of code produces a non-empty graph file without modifying the repository. |
| **passed** | test_graphify::test_command_is_local_isolated_and_does_not_inherit_secrets | 11 | Verifies that the graphify command runs isolated locally, strips secrets and PYTHONPATH, and forces code-only settings. |
| **passed** | test_graphify::test_reject_invalid_paths_before_spawning[missing] | 10 | Verifies that missing or non-directory repositories and invalid output paths are rejected before spawning a process. |
| **passed** | test_graphify::test_reject_invalid_paths_before_spawning[file] | 10 | Verifies that missing or non-directory repositories and invalid output paths are rejected before spawning a process. |
| **passed** | test_graphify::test_reject_invalid_paths_before_spawning[inside] | 10 | Verifies that missing or non-directory repositories and invalid output paths are rejected before spawning a process. |
| **passed** | test_graphify::test_reject_invalid_paths_before_spawning[existing] | 13 | Verifies that missing or non-directory repositories and invalid output paths are rejected before spawning a process. |
| **passed** | test_graphify::test_failed_or_missing_output_is_not_success[1-execution_failed] | 15 | Verifies that a failed graphify exit code and missing graph output with success code are both treated as failures. |
| **passed** | test_graphify::test_failed_or_missing_output_is_not_success[0-missing_output] | 11 | Verifies that a failed graphify exit code and missing graph output with success code are both treated as failures. |
| **passed** | test_graphify::test_spawn_error_is_sanitized | 9 | Verifies that a spawn OS error becomes a sanitized unavailable GraphifyError without leaking secret details. |
| **passed** | test_graphify::test_timeout_and_cancellation_stop_process[False] | 24 | Verifies that timeout reports a timeout error and cancellation propagates, with the process stopped in both cases. |
| **passed** | test_graphify::test_timeout_and_cancellation_stop_process[True] | 10 | Verifies that timeout reports a timeout error and cancellation propagates, with the process stopped in both cases. |
| **passed** | test_graphify::test_invalid_timeout_is_rejected[0] | 8 | Verifies that zero, negative, infinite, and NaN timeout values are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_invalid_timeout_is_rejected[-1] | 7 | Verifies that zero, negative, infinite, and NaN timeout values are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_invalid_timeout_is_rejected[inf] | 7 | Verifies that zero, negative, infinite, and NaN timeout values are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_invalid_timeout_is_rejected[nan] | 6 | Verifies that zero, negative, infinite, and NaN timeout values are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_invalid_worker_count_is_rejected[0] | 8 | Verifies that zero, negative, boolean, and fractional worker counts are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_invalid_worker_count_is_rejected[-1] | 8 | Verifies that zero, negative, boolean, and fractional worker counts are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_invalid_worker_count_is_rejected[True] | 9 | Verifies that zero, negative, boolean, and fractional worker counts are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_invalid_worker_count_is_rejected[1.5] | 9 | Verifies that zero, negative, boolean, and fractional worker counts are rejected by GraphifyAdapter. |
| **passed** | test_graphify::test_stop_reaps_real_process | 109 | Verifies that stopping terminates and reaps a real sleeping subprocess so its return code is set. |
| **passed** | test_graphify::test_stop_reaps_process_on_windows_selector_loop | 139 | Verifies that stopping reaps a real subprocess on the Windows selector event loop. |

##### project_analysis/test_orientation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_orientation::test_graph_interprets_existing_snapshot_with_two_calls_and_one_tool | 120 | Verifies that the orientation graph completes from an existing snapshot with two model calls and one tool call. |
| **passed** | test_orientation::test_one_correction_then_invalid_components_are_discarded_without_losing_purpose | 121 | Verifies that after one correction an invalid component is discarded, yielding partial orientation without losing purpose. |
| **passed** | test_orientation::test_supported_observations_cannot_cite_unretrieved_source | 113 | Verifies that supported observations cannot cite unretrieved source, causing failure with no orientation or retrieved evidence. |
| **passed** | test_orientation::test_tool_and_call_limits_terminate_repetitive_requests | 132 | Verifies that repetitive tool requests terminate at tool and model-call limits with a failed orientation. |
| **passed** | test_orientation::test_token_stop_happens_before_submission_and_external_cancellation_propagates | 113 | Verifies that a token budget stop occurs before any model submission and that external cancellation propagates. |
| **passed** | test_orientation::test_runner_mode_is_explicit_and_smoke_retains_uncertainty | 226 | Verifies that the orientation runner smoke mode runs explicitly, reports partial orientation, and rejects --baseline. |
| **passed** | test_orientation::test_representation_projection_is_compact_and_access_filtered | 79 | Verifies that the representation projection is compact, access-filtered to one technical file, and uses only allowed tools. |

##### project_analysis/test_project_analysis_exports.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_project_analysis_exports::test_limits_exports_are_the_canonical_configuration_classes[project_architecture-ArchitectureLimits] | 7 | Verifies that package and schemas re-export the canonical Limits configuration classes for each project-analysis stage. |
| **passed** | test_project_analysis_exports::test_limits_exports_are_the_canonical_configuration_classes[project_orientation-OrientationLimits] | 8 | Verifies that package and schemas re-export the canonical Limits configuration classes for each project-analysis stage. |
| **passed** | test_project_analysis_exports::test_limits_exports_are_the_canonical_configuration_classes[project_semantic_validation-ValidationLimits] | 6 | Verifies that package and schemas re-export the canonical Limits configuration classes for each project-analysis stage. |

##### project_analysis/test_project_pipeline.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_project_pipeline::test_backend_pipeline_runs_all_stages_over_one_snapshot | 447 | Verifies that the backend pipeline runs orientation, architecture, and semantic validation over one shared snapshot with separate ledgers. |
| **passed** | test_project_pipeline::test_pipeline_skip_stages_and_reuse_does_not_reuse_ledgers | 484 | Verifies that skipping orientation and semantic validation works on reuse without reusing stage ledgers or toolsets. |
| **passed** | test_project_pipeline::test_failed_revision_preserves_first_review_and_stops | 348 | Verifies that a failed revised architecture preserves the first review, displays the original, and stops after one return. |
| **passed** | test_project_pipeline::test_developed_report_reviews_findings_beyond_old_limit | 400 | Verifies that a developed report reviews many supporting-evidence findings beyond the old limit with no pending targets. |
| **passed** | test_project_pipeline::test_graph_returns_for_corrections_once[True-overstated] | 646 | Verifies that the pipeline returns once for overstated or contradicted corrections only when return is allowed. |
| **passed** | test_project_pipeline::test_graph_returns_for_corrections_once[True-contradicted] | 645 | Verifies that the pipeline returns once for overstated or contradicted corrections only when return is allowed. |
| **passed** | test_project_pipeline::test_graph_returns_for_corrections_once[False-overstated] | 372 | Verifies that the pipeline returns once for overstated or contradicted corrections only when return is allowed. |
| **passed** | test_project_pipeline::test_graph_returns_for_corrections_once[False-contradicted] | 349 | Verifies that the pipeline returns once for overstated or contradicted corrections only when return is allowed. |
| **passed** | test_project_pipeline::test_terminal_503_keeps_orientation_cause_and_skips_downstream_stages | 315 | Verifies that a terminal provider 503 in orientation keeps its cause, skips downstream stages, and reports failed status. |
| **passed** | test_project_pipeline::test_orientation_provider_failure_does_not_stop_a_different_healthy_gateway | 290 | Verifies that an orientation provider failure does not stop architecture and validation on a different healthy gateway. |
| **passed** | test_project_pipeline::test_pipeline_deadline_and_external_cancellation | 168 | Verifies that an elapsed pipeline deadline raises TimeoutError before agents run and external cancellation propagates. |

##### project_analysis/test_repository_structure.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_repository_structure::test_service_delegates_to_graphify_adapter | 12 | Verifies that RepositoryStructureService delegates extraction to the graphify adapter and returns its result unchanged. |
| **passed** | test_repository_structure::test_service_preserves_adapter_failure | 12 | Verifies that RepositoryStructureService propagates the adapter GraphifyError instance unchanged on failure. |
| **passed** | test_repository_structure::test_runner_extracts_real_repository | 1411 | Verifies that the runner extracts a real repository to a non-empty graph.json without modifying the source. |
| **passed** | test_repository_structure::test_runner_reports_safe_error | 9 | Verifies that the runner reports an invalid-path error safely on stderr without a traceback or stdout output. |
| **passed** | test_repository_structure::test_runner_rejects_invalid_limits_before_extraction[--timeout-0] | 7 | Verifies that invalid --timeout or --max-workers values are rejected by the runner before extraction starts. |
| **passed** | test_repository_structure::test_runner_rejects_invalid_limits_before_extraction[--max-workers-0] | 9 | Verifies that invalid --timeout or --max-workers values are rejected by the runner before extraction starts. |
| **passed** | test_repository_structure::test_runner_passes_limits_and_paths_to_service | 11 | Verifies that the runner passes repository, output, timeout, and worker limits through to the service and adapter. |
| **passed** | test_repository_structure::test_runner_reports_interruption | 10 | Verifies that a KeyboardInterrupt during extraction makes the runner report cancellation and exit 130. |

##### project_analysis/test_semantic_cases.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_semantic_cases::test_six_cases_have_accessible_source_and_stable_targets | 98 | Verifies that six semantic cases have accessible source and stable review targets for their expected verdicts. |

##### project_analysis/test_semantic_runner.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_semantic_runner::test_standalone_and_integrated_smoke_preserve_original | 1638 | Verifies that standalone and integrated semantic smoke runs preserve the original architecture and report return counts and usage. |
| **passed** | test_semantic_runner::test_architecture_runner_initial_review_continues_after_token_target | 555 | Verifies that the architecture runner initial semantic review completes beyond token targets without a token-budget stop. |

##### project_analysis/test_semantic_validation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[supported-accepted] | 245 | Verifies that supported, overstated, contradicted, and insufficient-evidence verdicts preserve the original result. |
| **passed** | test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[overstated-revisions_needed] | 246 | Verifies that supported, overstated, contradicted, and insufficient-evidence verdicts preserve the original result. |
| **passed** | test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[contradicted-revisions_needed] | 147 | Verifies that supported, overstated, contradicted, and insufficient-evidence verdicts preserve the original result. |
| **passed** | test_semantic_validation::test_verdicts_preserve_original_and_require_independent_source[insufficient_evidence-needs_evidence] | 128 | Verifies that supported, overstated, contradicted, and insufficient-evidence verdicts preserve the original result. |
| **passed** | test_semantic_validation::test_architect_citations_cannot_be_reused_as_validator_evidence | 199 | Verifies that architect citations reused as validator evidence fail closed as inconclusive with pending targets. |
| **passed** | test_semantic_validation::test_selection_and_partial_salvage_never_accept_unreviewed_claims | 248 | Verifies that selection limits and partial salvage leave unreviewed claims pending and never accept them. |
| **passed** | test_semantic_validation::test_selection_prioritizes_classification_before_responsibilities | 149 | Verifies that review target selection prioritizes the architecture classification assessment before responsibility claims. |
| **passed** | test_semantic_validation::test_snapshot_and_ledger_rejection_happens_before_model_call | 242 | Verifies that snapshot mismatch or a reused evidence ledger is rejected before any model call is made. |
| **passed** | test_semantic_validation::test_strict_admission_and_external_cancellation | 197 | Verifies that strict token admission prevents model calls when exhausted and external cancellation propagates. |
| **passed** | test_semantic_validation::test_first_pipeline_review_ignores_token_budgets_but_revalidation_is_strict | 293 | Verifies that the first pipeline review ignores token budgets while revalidation enforces them strictly. |
| **passed** | test_semantic_validation::test_evidence_requests_cannot_target_documentation_or_neighbors | 275 | Verifies that evidence requests targeting documentation or neighbor paths are rejected, yielding no findings. |
| **passed** | test_semantic_validation::test_no_evidence_is_not_contradiction_contract | 13 | Verifies that a contradicted SemanticFinding without independent cited evidence is rejected by schema validation. |
| **passed** | test_semantic_validation::test_decisive_verdict_cannot_omit_literal_counterevidence_check | 12 | Verifies that a decisive supported verdict without a counterevidence check is rejected by schema validation. |
| **passed** | test_semantic_validation::test_provider_failure_preserves_previously_accepted_findings | 146 | Verifies that a later provider failure preserves previously accepted findings and leaves remaining claims pending. |
| **passed** | test_semantic_validation::test_rejected_extra_finding_is_visible_even_when_all_targets_were_reviewed | 166 | Verifies that a rejected extra finding is reported as an issue even when all real targets were reviewed. |
| **passed** | test_semantic_validation::test_unrelated_inspected_source_cannot_replace_the_claims_cited_range | 212 | Verifies that unrelated inspected source cannot substitute for the claim originally cited source range. |
| **passed** | test_semantic_validation::test_finding_cannot_silently_review_a_different_statement | 535 | Verifies that a finding whose checked statement differs from the target claim is rejected and leaves the target pending. |
| **passed** | test_semantic_validation::test_summary_identifies_displayed_report_and_separates_certainty[False] | 226 | Verifies that the runner summary identifies original versus revised displayed report and separates architect and semantic certainty. |
| **passed** | test_semantic_validation::test_summary_identifies_displayed_report_and_separates_certainty[True] | 253 | Verifies that the runner summary identifies original versus revised displayed report and separates architect and semantic certainty. |
| **passed** | test_semantic_validation::test_summary_explains_partial_review_and_failed_revision | 176 | Verifies that the summary explains partial review coverage, pending claims, and a failed revision producing no report. |
| **passed** | test_semantic_validation::test_summary_does_not_apply_original_review_to_unvalidated_revision | 179 | Verifies that the summary does not apply the original review to an unvalidated revised report shown instead. |
| **passed** | test_semantic_validation::test_pipeline_returns_once_preserves_history_and_revalidates | 255 | Verifies that the validation pipeline returns once for architect correction, preserves history, and revalidates with fresh tools. |
| **passed** | test_semantic_validation::test_pipeline_does_not_return_for_decisive_findings | 171 | Verifies that decisive contradicted findings do not trigger a pipeline return to the architect. |

#### reporting (9 archivos · 78 tests)

##### reporting/test_audit_diagnostics.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audit_diagnostics::test_nested_failure_without_evidence_keeps_its_cause_and_avoids_inherited_diagnostic_duplication | 9 | Verifies that a nested failure without evidence keeps its cause without duplicating inherited diagnostics. |
| **passed** | test_audit_diagnostics::test_snapshot_and_report_use_the_same_diagnostics_and_generate_a_grounded_summary | 72 | Verifies that snapshot and report share diagnostics and generate a grounded summary without raw supervisor text. |
| **passed** | test_audit_diagnostics::test_historical_security_scope_does_not_get_reinterpreted_as_an_execution_failure | 14 | Verifies that a historical security scope is not reinterpreted as an execution failure. |

##### reporting/test_audit_report.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audit_report::test_document_has_all_sections_and_only_verified_findings_drive_risks_and_actions | 102 | Verifies that the document has all sections and only verified findings drive risks and actions. |
| **passed** | test_audit_report::test_missing_reference_cannot_be_resolved_from_another_audit | 122 | Verifies that a missing reference cannot be resolved from another audit or leak its private source. |
| **passed** | test_audit_report::test_invalid_support_downgrades_a_claim_even_if_investigator_accepted[changes0-commit_attribution_unverified] | 99 | Verifies that invalid support downgrades a claim to inconclusive even if the investigator accepted it. |
| **passed** | test_audit_report::test_invalid_support_downgrades_a_claim_even_if_investigator_accepted[changes1-no_technical_evidence] | 162 | Verifies that invalid support downgrades a claim to inconclusive even if the investigator accepted it. |
| **passed** | test_audit_report::test_coordinator_dispute_and_withdrawal_are_not_presented_as_confirmed_defects | 194 | Verifies that coordinator disputes and withdrawals are not presented as confirmed defects. |
| **passed** | test_audit_report::test_attribute_neutral_contract_accepts_future_security_results_without_fabricating_other_dimensions | 109 | Verifies that the attribute-neutral contract accepts future security results without fabricating other dimensions. |
| **passed** | test_audit_report::test_empty_blackboard_and_failed_assessment_do_not_imply_compliance | 191 | Verifies that an empty blackboard and a failed assessment do not imply compliance. |
| **passed** | test_audit_report::test_mixed_revisions_remain_explicit_and_cannot_support_one_verified_claim | 115 | Verifies that mixed evidence revisions remain explicit and cannot support one verified claim. |
| **passed** | test_audit_report::test_read_only_repeated_reports_have_stable_source_digest_and_preserve_original_records | 154 | Verifies that repeated read-only reports have a stable digest and preserve original records. |
| **passed** | test_audit_report::test_positive_abstraction_is_a_strength_not_a_technical_risk | 84 | Verifies that a positive abstraction is reported as a strength, not a technical risk or weakness. |
| **passed** | test_audit_report::test_snapshot_only_evidence_is_not_relabelled_as_commit_verified | 100 | Verifies that snapshot-only evidence is verified without being relabelled as commit-verified. |
| **passed** | test_audit_report::test_cyclic_assessments_do_not_produce_a_completed_report | 90 | Verifies that cyclic assessments do not produce a completed report. |
| **passed** | test_audit_report::test_offline_runner_exports_report_from_saved_blackboard_snapshot | 3989 | Verifies that the offline runner exports a report from a saved blackboard snapshot. |

##### reporting/test_audit_report_docx.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audit_report_docx::test_same_json_produces_identical_valid_docx_with_all_ten_sections_and_traceability | 2351 | Verifies that the same JSON produces identical valid DOCX with all ten sections and traceability. |
| **passed** | test_audit_report_docx::test_renderer_presents_source_as_text_and_replaces_invalid_xml_control_characters | 1162 | Verifies that the renderer presents source as literal text and replaces invalid XML control characters. |
| **passed** | test_audit_report_docx::test_nested_json_is_presented_as_word_tables_and_lists_with_generated_summary | 1290 | Verifies that nested JSON is presented as Word tables and lists with a generated summary, not raw JSON. |
| **passed** | test_audit_report_docx::test_docx_references_are_short_internal_links_to_real_findings_and_evidence | 666 | Verifies that DOCX references are short internal links to real findings and evidence. |
| **passed** | test_audit_report_docx::test_tables_fit_the_page_and_do_not_contain_nested_tables | 842 | Verifies that DOCX tables fit the page width, repeat headers and contain no nested tables. |
| **passed** | test_audit_report_docx::test_source_content_is_not_rewritten_even_when_it_contains_record_ids | 619 | Verifies that source content is not rewritten even when it contains record identifiers. |
| **passed** | test_audit_report_docx::test_symbol_names_are_resolved_everywhere_with_real_destinations_and_literal_source | 812 | Verifies that symbol names are resolved everywhere to real destinations while literal source stays unchanged. |
| **passed** | test_audit_report_docx::test_extensive_tables_and_annexes_have_collapsible_headings_without_hidden_rows | 1547 | Verifies that extensive tables and annexes use collapsible headings without hidden rows. |
| **passed** | test_audit_report_docx::test_exploratory_functional_finding_is_presented_with_capability_evidence_and_document_references | 814 | Verifies that an exploratory functional finding shows capability evidence, document references and code without raw JSON. |
| **passed** | test_audit_report_docx::test_finding_details_use_human_labels_instead_of_internal_codes | 693 | Verifies that finding details use human labels instead of internal codes. |
| **passed** | test_audit_report_docx::test_index_lists_every_finding_and_canonical_note_lives_in_annex | 1163 | Verifies that the index lists every finding and the canonical note precedes the full references section. |
| **passed** | test_audit_report_docx::test_docx_endpoint_downloads_blackboard_report_and_returns_404_for_unknown_audit | 767 | Verifies that the DOCX endpoint downloads the blackboard report and returns 404 for unknown audits. |
| **passed** | test_audit_report_docx::test_large_security_report_is_readable_without_expanding_raw_evidence_and_execution_logs | 3756 | Verifies that a large security report stays readable without expanding raw evidence or execution logs. |
| **passed** | test_audit_report_docx::test_editorial_selection_prioritizes_current_verified_findings_and_retains_qualifications | 818 | Verifies that editorial selection prioritizes current verified findings and retains their qualifications. |

##### reporting/test_audit_report_interpretation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audit_report_interpretation::test_continuation_resolves_historical_status_and_preserves_receipts_and_replay_snapshot | 114 | Verifies that continuation resolves historical status while preserving receipts and the replay snapshot. |
| **passed** | test_audit_report_interpretation::test_invalid_continuation_does_not_hide_unresolved_original_work[True-False] | 61 | Verifies that an invalid continuation does not hide unresolved original work. |
| **passed** | test_audit_report_interpretation::test_invalid_continuation_does_not_hide_unresolved_original_work[False-True] | 55 | Verifies that an invalid continuation does not hide unresolved original work. |
| **passed** | test_audit_report_interpretation::test_resolving_one_subject_does_not_close_another_or_count_unrelated_source_as_coverage | 99 | Verifies that resolving one subject does not close another or count unrelated source as coverage. |
| **passed** | test_audit_report_interpretation::test_specific_objectives_use_current_subjects_instead_of_internal_repair_instructions | 53 | Verifies that specific objectives use current subjects instead of internal repair instructions. |
| **passed** | test_audit_report_interpretation::test_conflicting_symbol_metadata_is_not_guessed_and_source_is_not_scanned_for_names | 7 | Verifies that conflicting symbol metadata is not guessed and source content is not scanned for names. |
| **passed** | test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[conditional-conditional_proposal-False] | 53 | Verifies that qualified observations keep their conditions and do not become unconditional corrections. |
| **passed** | test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[recommended-opportunity-False] | 54 | Verifies that qualified observations keep their conditions and do not become unconditional corrections. |
| **passed** | test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[context_dependent_risk-contextual_risk-True] | 56 | Verifies that qualified observations keep their conditions and do not become unconditional corrections. |
| **passed** | test_audit_report_interpretation::test_qualified_observations_do_not_become_unconditional_corrections[verified_obstacle-defect-True] | 51 | Verifies that qualified observations keep their conditions and do not become unconditional corrections. |
| **passed** | test_audit_report_interpretation::test_manager_group_relationships_resolve_to_original_findings | 56 | Verifies that manager group relationships resolve to the original findings without unresolved references. |
| **passed** | test_audit_report_interpretation::test_failed_child_without_published_source_keeps_specialized_analysis | 52 | Verifies that a failed child without published source keeps its specialized analysis in the report. |
| **passed** | test_audit_report_interpretation::test_traceability_checks_reject_forged_provenance_and_lost_conditions | 55 | Verifies that traceability checks reject forged provenance, lost conditions and forged inventory hashes. |

##### reporting/test_audit_snapshot_reports.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_audit_snapshot_reports::test_exported_snapshot_generates_json_and_word_without_a_live_audit | 837 | Verifies that an exported snapshot generates JSON and Word reports without a live audit. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[malformed] | 26 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[report_instead_of_snapshot] | 37 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[mixed_runs] | 28 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[duplicate] | 27 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[missing_list] | 29 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[invalid_investigation] | 30 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[invalid_contribution] | 30 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |
| **passed** | test_audit_snapshot_reports::test_invalid_snapshot_is_rejected_before_generating_a_report[invalid_question] | 28 | Verifies that an invalid snapshot is rejected with 422 before generating a report. |

##### reporting/test_blackboard_injection.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_blackboard_injection::test_execution_service_injects_blackboard_per_run | 11 | Verifies that the execution service injects the given blackboard per run. |
| **passed** | test_blackboard_injection::test_investigator_execution_receives_injected_blackboard | 9 | Verifies that investigator execution receives the injected blackboard. |

##### reporting/test_blackboard_publication.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_blackboard_publication::test_investigation_mapping_preserves_uncertainty_domain_data_and_collected_evidence | 11 | Verifies that investigation mapping preserves uncertainty, domain data and collected evidence. |
| **passed** | test_blackboard_publication::test_local_ids_are_namespaced_by_invocation_and_audit | 10 | Verifies that local IDs are namespaced by invocation and audit, keeping scoped queries separate. |
| **passed** | test_blackboard_publication::test_investigation_payload_is_shared_by_evidence_with_order_independent_replay | 100 | Verifies that the investigation payload is shared by evidence with order-independent replay. |
| **passed** | test_blackboard_publication::test_legacy_full_investigation_evidence_replays_without_rewriting_records | 10 | Verifies that legacy full-investigation evidence replays without rewriting records. |
| **passed** | test_blackboard_publication::test_report_rejects_dangling_investigation_reference | 9 | Verifies that report building rejects a dangling investigation reference. |
| **passed** | test_blackboard_publication::test_query_evidence_is_scoped_filterable_and_returns_detached_records | 8 | Verifies that evidence queries are scoped and filterable and return detached records. |
| **passed** | test_blackboard_publication::test_audit_identity_is_immutable_and_children_reuse_assignment_ids | 8 | Verifies that audit identity is immutable and children reuse the assigned invocation ID. |
| **passed** | test_blackboard_publication::test_blank_identity_is_rejected_instead_of_silently_generating_a_new_one[values0] | 7 | Verifies that a blank audit identity is rejected instead of silently generating a new one. |
| **passed** | test_blackboard_publication::test_blank_identity_is_rejected_instead_of_silently_generating_a_new_one[values1] | 8 | Verifies that a blank audit identity is rejected instead of silently generating a new one. |
| **passed** | test_blackboard_publication::test_reconstructed_publication_is_idempotent_and_preserves_original_timestamps | 10 | Verifies that a reconstructed publication is idempotent and preserves original timestamps. |
| **passed** | test_blackboard_publication::test_conflicting_publication_preserves_original_and_reports_safe_host_cause | 9 | Verifies that a conflicting publication preserves the original and reports a safe host cause. |
| **passed** | test_blackboard_publication::test_conflicting_references_are_rejected_before_any_claim_is_published | 8 | Verifies that conflicting references are rejected before any claim is published, without leaking hashes. |
| **passed** | test_blackboard_publication::test_reconstructed_retry_resumes_after_evidence_was_written | 9 | Verifies that a reconstructed retry resumes after evidence was written without duplicating the finding. |
| **passed** | test_blackboard_publication::test_conflicting_retry_keeps_the_original_claim | 10 | Verifies that a conflicting retry keeps the original claim unchanged. |
| **passed** | test_blackboard_publication::test_concurrent_reconstructed_publications_do_not_conflict_on_generated_timestamps | 18 | Verifies that concurrent reconstructed publications do not conflict on generated timestamps. |
| **passed** | test_blackboard_publication::test_empty_incomplete_assessments_are_published_with_the_original_report[partial] | 9 | Verifies that empty incomplete assessments are published with the original report preserved. |
| **passed** | test_blackboard_publication::test_empty_incomplete_assessments_are_published_with_the_original_report[failed] | 10 | Verifies that empty incomplete assessments are published with the original report preserved. |
| **passed** | test_blackboard_publication::test_assessment_references_published_claims_without_replacing_them_after_collection | 12 | Verifies that an assessment references published claims without replacing them after collection. |

##### reporting/test_invocation_reporting.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_invocation_reporting::test_concurrent_roots_keep_parents_and_usage_scoped_and_preserve_cancellation | 8 | Verifies that concurrent roots keep parents and usage scoped and preserve cancellation. |
| **passed** | test_invocation_reporting::test_graph_phases_remain_scoped_to_invocations_and_clear_on_completion | 9 | Verifies that graph phases remain scoped to invocations and clear on completion. |
| **passed** | test_invocation_reporting::test_known_usage_continues_after_an_unmetered_attempt_without_claiming_exact_totals | 8 | Verifies that known usage continues after an unmetered attempt without claiming exact totals. |
| **passed** | test_invocation_reporting::test_unmetered_runtime_does_not_hide_known_usage_from_another_source | 9 | Verifies that an unmetered runtime does not hide known usage reported by another source. |

##### reporting/test_trace_sink.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_trace_sink::test_trace_sink_persists_execution_events_without_interrupting_execution | 10 | Verifies that the trace sink persists execution events with redaction without interrupting execution. |
| **passed** | test_trace_sink::test_timed_trace_records_duration_and_preserves_result_and_exception | 13 | Verifies that timed trace records duration and preserves the result and the exception. |

#### repository-runtime (12 archivos · 107 tests)

##### repository_runtime/test_budgeted_model.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_budgeted_model::test_per_prompt_output_limit_reaches_adapter_and_does_not_leak[False] | 11 | Verifies that a per-prompt output limit reaches the adapter without leaking into later calls. |
| **passed** | test_budgeted_model::test_per_prompt_output_limit_reaches_adapter_and_does_not_leak[True] | 14 | Verifies that a per-prompt output limit reaches the adapter without leaking into later calls. |
| **passed** | test_budgeted_model::test_native_chat_output_field_is_set_before_structured_wrapper | 21 | Verifies that the native chat output field is set before the structured wrapper is created. |
| **passed** | test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[context_budget_exhausted] | 8 | Verifies that budget diagnostics expose only trusted codes without private source text. |
| **passed** | test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[model_call_budget_exhausted] | 6 | Verifies that budget diagnostics expose only trusted codes without private source text. |
| **passed** | test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[local_token_budget_exhausted] | 8 | Verifies that budget diagnostics expose only trusted codes without private source text. |
| **passed** | test_budgeted_model::test_budget_diagnostics_expose_only_trusted_codes[shared_token_budget_exhausted] | 6 | Verifies that budget diagnostics expose only trusted codes without private source text. |
| **passed** | test_budgeted_model::test_failed_large_output_request_can_exhaust_retry_budget_without_hiding_cause | 10 | Verifies that a failed large-output request can exhaust the retry budget while preserving the trusted cause code. |
| **passed** | test_budgeted_model::test_native_schema_preserves_raw_json_usage_and_shared_call_budget[False] | 13 | Verifies that the native schema path preserves raw JSON, token usage, and the shared call budget. |
| **passed** | test_budgeted_model::test_native_schema_preserves_raw_json_usage_and_shared_call_budget[True] | 15 | Verifies that the native schema path preserves raw JSON, token usage, and the shared call budget. |
| **passed** | test_budgeted_model::test_only_global_switch_disables_model_call_limit_and_attempts_still_count | 8 | Verifies that only the global switch disables the model call limit while attempts still count. |
| **passed** | test_budgeted_model::test_unsupported_native_schema_uses_validated_json_fallback | 13 | Verifies that an unsupported native schema falls back to validated JSON parsing. |
| **passed** | test_budgeted_model::test_structured_finish_reason_is_not_lost_or_accepted_as_complete[MAX_TOKENS-output_token_limit_reached] | 14 | Verifies that structured finish reasons are mapped to trusted errors instead of being accepted as complete. |
| **passed** | test_budgeted_model::test_structured_finish_reason_is_not_lost_or_accepted_as_complete[length-output_token_limit_reached] | 11 | Verifies that structured finish reasons are mapped to trusted errors instead of being accepted as complete. |
| **passed** | test_budgeted_model::test_structured_finish_reason_is_not_lost_or_accepted_as_complete[SAFETY-provider_content_filter] | 9 | Verifies that structured finish reasons are mapped to trusted errors instead of being accepted as complete. |
| **passed** | test_budgeted_model::test_managed_calls_settle_actual_usage_and_stop_at_call_limit | 12 | Verifies that managed calls settle actual token usage and stop at the model call limit. |
| **passed** | test_budgeted_model::test_token_limits_block_provider_calls_before_dispatch[1000-100000-local_token] | 9 | Verifies that local and shared token limits block provider calls before dispatch. |
| **passed** | test_budgeted_model::test_token_limits_block_provider_calls_before_dispatch[100000-1000-shared_token] | 10 | Verifies that local and shared token limits block provider calls before dispatch. |

##### repository_runtime/test_cancellation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_cancellation::test_cancelled_scope_rejects_new_work_without_affecting_other_audits | 10 | Verifies that a cancelled scope rejects new work without affecting other audits. |
| **passed** | test_cancellation::test_cancellation_during_quota_wait_does_not_make_another_provider_attempt | 9 | Verifies that cancellation during a quota wait prevents any further provider attempt. |
| **passed** | test_cancellation::test_cancellation_keeps_recorded_invocation_usage_and_publishes_final_receipt | 9 | Verifies that cancellation keeps recorded invocation usage and publishes a final cancelled receipt. |

##### repository_runtime/test_investigation_messages.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_investigation_messages::test_empty_turn_filter_preserves_calls_responses_and_original_history | 8 | Verifies that filtering empty turns preserves tool calls, responses, and the original history. |

##### repository_runtime/test_model_runtime.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_model_runtime::test_slow_gateway_request_exits_once_and_keeps_failed_usage | 55 | Verifies that a slow gateway request exits once and keeps the failed attempt usage. |
| **passed** | test_model_runtime::test_wrapped_google_quota_error_is_classified_without_retrying_daily_quota[False] | 30 | Verifies that wrapped Google quota errors are classified without retrying daily quota limits. |
| **passed** | test_model_runtime::test_wrapped_google_quota_error_is_classified_without_retrying_daily_quota[True] | 8 | Verifies that wrapped Google quota errors are classified without retrying daily quota limits. |
| **passed** | test_model_runtime::test_project_gemini_factory_uses_adapter_and_bounds_json_output[google] | 28 | Verifies that the project Gemini factory uses the adapter and bounds JSON output tokens. |
| **passed** | test_model_runtime::test_project_gemini_factory_uses_adapter_and_bounds_json_output[gemini] | 29 | Verifies that the project Gemini factory uses the adapter and bounds JSON output tokens. |
| **passed** | test_model_runtime::test_retry_requires_token_admission_and_counts_only_submitted_attempts | 10 | Verifies that gateway retries require token admission and count only submitted attempts. |
| **passed** | test_model_runtime::test_gateway_retry_text_normalization_usage_and_terminal_stop | 12 | Verifies that gateway retries normalize provider text, account usage, and stop terminally on failure. |
| **passed** | test_model_runtime::test_gateway_explains_provider_retry_after_without_real_wait | 9 | Verifies that the gateway explains a provider Retry-After wait without performing a real wait. |
| **passed** | test_model_runtime::test_gateway_skips_retry_beyond_budget_without_poisoning_shared_pacer | 11 | Verifies that the gateway skips a retry beyond budget without poisoning the shared pacer. |
| **passed** | test_model_runtime::test_gateway_rejects_hours_long_provider_wait_without_wall_deadline | 10 | Verifies that the gateway rejects an hours-long provider wait when no wall deadline is set. |
| **passed** | test_model_runtime::test_gateway_cancellation_records_attempt_and_cleanup_attempts_every_resource | 11 | Verifies that gateway cancellation records the attempt and cleanup attempts every client resource. |

##### repository_runtime/test_provenance.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_provenance::test_verification_preserves_retained_bytes_including_bom_and_line_endings[print('ok')\n] | 8 | Verifies that commit verification preserves retained bytes including BOM and line endings. |
| **passed** | test_provenance::test_verification_preserves_retained_bytes_including_bom_and_line_endings[\xef\xbb\xbfprint('ok')\r\n] | 7 | Verifies that commit verification preserves retained bytes including BOM and line endings. |
| **passed** | test_provenance::test_operational_failure_is_not_reported_as_different_commit_bytes[failure0-git_unavailable] | 8 | Verifies that operational git failures are not reported as different commit bytes. |
| **passed** | test_provenance::test_operational_failure_is_not_reported_as_different_commit_bytes[failure1-git_verification_timeout] | 8 | Verifies that operational git failures are not reported as different commit bytes. |
| **passed** | test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a\r\nb\r\n-True] | 7 | Verifies that only line-ending differences are treated as equivalent committed bytes. |
| **passed** | test_provenance::test_only_line_ending_differences_are_equivalent[a\r\nb\r\n-a\nb\n-True] | 8 | Verifies that only line-ending differences are treated as equivalent committed bytes. |
| **passed** | test_provenance::test_only_line_ending_differences_are_equivalent[a\r\nb\n-a\nb\r\n-True] | 8 | Verifies that only line-ending differences are treated as equivalent committed bytes. |
| **passed** | test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a \r\nb\r\n-False] | 8 | Verifies that only line-ending differences are treated as equivalent committed bytes. |
| **passed** | test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a\r\nc\r\n-False] | 8 | Verifies that only line-ending differences are treated as equivalent committed bytes. |
| **passed** | test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-\xef\xbb\xbfa\r\nb\r\n-False] | 8 | Verifies that only line-ending differences are treated as equivalent committed bytes. |
| **passed** | test_provenance::test_only_line_ending_differences_are_equivalent[a\nb\n-a\rb\n-False] | 8 | Verifies that only line-ending differences are treated as equivalent committed bytes. |

##### repository_runtime/test_repository_runner.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_repository_runner::test_wait_progress_heartbeat_and_cancellation_cleanup | 143 | Verifies that wait progress emits a heartbeat and cancellation cleans up cleanly. |
| **passed** | test_repository_runner::test_provider_wait_heartbeat_shows_reason_and_countdown | 77 | Verifies that the provider-wait heartbeat shows the wait reason and remaining countdown. |
| **passed** | test_repository_runner::test_verbose_progress_keeps_json_clean_and_quiet_suppresses_it[main0] | 250 | Verifies that verbose progress keeps stdout JSON clean and quiet mode suppresses progress. |
| **passed** | test_repository_runner::test_verbose_progress_keeps_json_clean_and_quiet_suppresses_it[main1] | 707 | Verifies that verbose progress keeps stdout JSON clean and quiet mode suppresses progress. |
| **passed** | test_repository_runner::test_runner_scope_budget_errors_and_readable_summary[main0] | 148 | Verifies that the runner reports scope and budget errors and prints a readable summary. |
| **passed** | test_repository_runner::test_runner_scope_budget_errors_and_readable_summary[main1] | 347 | Verifies that the runner reports scope and budget errors and prints a readable summary. |

##### repository_runtime/test_service.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_service::test_python_snapshot_covers_all_seven_analysis_areas | 135 | Verifies that a Python snapshot covers all seven analysis areas. |
| **passed** | test_service::test_repeated_analysis_is_deterministic_and_does_not_write_files | 210 | Verifies that repeated repository analysis is deterministic and writes no files. |
| **passed** | test_service::test_queries_retain_old_source_and_validate_ranges | 90 | Verifies that snapshot queries retain committed source and validate requested ranges. |
| **passed** | test_service::test_python_relative_imports_and_unknown_dependencies_are_not_host_dependent | 76 | Verifies that Python relative imports resolve and unknown dependencies stay unresolved without host dependence. |
| **passed** | test_service::test_monorepo_aliases_lock_versions_and_typescript_decorators | 111 | Verifies that monorepo aliases, lockfile versions, and TypeScript decorators resolve in the snapshot. |
| **passed** | test_service::test_large_tsx_ranges_and_next_static_export | 89 | Verifies that large TSX files retain correct symbol ranges and Next static export is detected. |
| **passed** | test_service::test_limits_parse_errors_and_unsupported_languages_are_visible | 73 | Verifies that file limits, parse errors, and unsupported languages are visible in snapshot coverage. |
| **passed** | test_service::test_invalid_manifest_does_not_prevent_other_projects_from_being_extracted | 81 | Verifies that an invalid manifest does not prevent extracting other projects from the snapshot. |
| **passed** | test_service::test_snapshot_rejects_source_changes_during_extraction | 39 | Verifies that snapshot extraction rejects source changes made during extraction. |
| **passed** | test_service::test_setup_py_is_parsed_but_never_executed_and_empty_directories_are_retained | 71 | Verifies that setup.py is parsed without execution and empty directories are retained in the snapshot. |
| **passed** | test_service::test_query_pagination_and_relationship_direction | 91 | Verifies that query pagination is disjoint and relationship direction queries return incoming and outgoing edges. |
| **passed** | test_service::test_django_database_engine_and_tiled_xml_are_detected | 73 | Verifies that the Django database engine and tiled XML files are detected in the snapshot. |

##### repository_runtime/test_snapshot_cache.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_snapshot_cache::test_snapshot_cache_survives_memory_clear | 224 | Verifies that the snapshot cache survives a memory clear and reuses the disk entry. |
| **passed** | test_snapshot_cache::test_snapshot_cache_invalidates_on_content_change_without_new_commit | 154 | Verifies that the snapshot cache invalidates on content change even without a new commit. |
| **passed** | test_snapshot_cache::test_snapshot_cache_can_be_disabled | 148 | Verifies that the snapshot cache can be disabled without writing cache files. |
| **passed** | test_snapshot_cache::test_default_cache_directory_lives_under_the_workspace | 8 | Verifies that the default snapshot cache directory lives under the workspace. |

##### repository_runtime/test_telemetry.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_telemetry::test_serialized_partition_preserves_prompt_and_counts_escaped_source | 8 | Verifies that serialized prompt partitions preserve the prompt and count escaped source characters. |
| **passed** | test_telemetry::test_measured_and_estimated_usage_are_separate_and_stage_totals_reconcile | 10 | Verifies that measured and estimated usage stay separate and stage totals reconcile. |
| **passed** | test_telemetry::test_missing_provider_usage_is_not_replaced_by_estimates | 9 | Verifies that missing provider usage is not replaced by estimated token counts. |
| **passed** | test_telemetry::test_google_sdk_receives_identical_wire_content_for_measured_and_plain_prompts | 85 | Verifies that the Google SDK receives identical wire content for measured and plain prompts. |
| **passed** | test_telemetry::test_text_observer_strips_metadata_before_calling_delegate | 10 | Verifies that the text observer strips prompt metadata before calling its delegate. |

##### repository_runtime/test_timing.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_timing::test_quota_waits_pause_active_time_but_never_extend_the_wall_deadline | 7 | Verifies that quota waits pause active time without extending the wall deadline. |
| **passed** | test_timing::test_parent_pauses_only_when_all_running_children_are_waiting | 8 | Verifies that a parent timer pauses only when all running children are waiting. |
| **passed** | test_timing::test_outer_timer_tracks_pause_transitions_and_keeps_wall_deadline | 323 | Verifies that the outer timer tracks pause transitions while keeping the wall deadline. |
| **passed** | test_timing::test_slow_model_work_and_external_cancellation_remain_bounded | 61 | Verifies that slow model work and external cancellation remain bounded by the deadline. |
| **passed** | test_timing::test_concurrent_observer_cannot_erase_another_timers_pause_notification | 263 | Verifies that a concurrent observer cannot erase another timer's pause notification. |
| **passed** | test_timing::test_uncooperative_cancellation_cannot_hold_the_supervisor[False] | 61 | Verifies that uncooperative cancellation cannot hold the supervisor. |
| **passed** | test_timing::test_uncooperative_cancellation_cannot_hold_the_supervisor[True] | 31 | Verifies that uncooperative cancellation cannot hold the supervisor. |

##### repository_runtime/test_tools.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_tools::test_execution_history_includes_uncharged_tool_rejections | 88 | Verifies that execution history includes rejected tool calls without charging them. |
| **passed** | test_tools::test_descendants_share_actual_retrieval_usage_without_static_budget_division | 107 | Verifies that descendant tools share actual retrieval usage without static budget division. |
| **passed** | test_tools::test_tool_telemetry_detects_repeats_with_defaults_without_retaining_content | 93 | Verifies that tool telemetry detects repeated requests without retaining request content. |
| **passed** | test_tools::test_tools_are_bound_to_one_checkout_not_the_workspace_or_another_root | 230 | Verifies that tools are bound to one checkout, not the workspace or another root. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[../sibling/outside.py] | 93 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[/etc/passwd] | 94 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[C:\\Windows\\system.ini] | 91 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[\\\\server\\share\\file.py] | 93 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[src/main.py:stream] | 95 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[file:///outside.py] | 93 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[src/../../outside.py] | 93 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_paths_cannot_escape_the_selected_checkout[src/\x00main.py] | 91 | Verifies that tool paths cannot escape the selected checkout. |
| **passed** | test_tools::test_documentation_is_filtered_before_search_pagination_and_indirect_retrieval | 92 | Verifies that documentation is filtered before search pagination and indirect retrieval. |
| **passed** | test_tools::test_every_query_adapter_works_and_preserves_reference_scope | 93 | Verifies that every query adapter works and preserves the snapshot reference scope. |
| **passed** | test_tools::test_source_ranges_remain_exact_and_queries_never_read_live_files | 90 | Verifies that source ranges stay exact and queries never read live working-tree files. |
| **passed** | test_tools::test_search_delivers_line_evidence_while_metadata_does_not_claim_source_inspection | 95 | Verifies that search delivers line evidence while metadata does not claim source inspection. |
| **passed** | test_tools::test_tool_call_budget_includes_invalid_requests_and_is_atomic | 100 | Verifies that the tool call budget counts invalid requests and is enforced atomically. |
| **passed** | test_tools::test_content_budget_and_response_limits_register_only_delivered_evidence | 97 | Verifies that content budget and response limits register only evidence actually delivered. |
| **passed** | test_tools::test_invalid_arguments_unknown_tools_and_replayed_call_ids_are_controlled | 113 | Verifies that invalid arguments, unknown tools, and replayed call IDs are controlled errors. |
| **passed** | test_tools::test_time_budget_prevents_delivery | 93 | Verifies that an exhausted time budget prevents evidence delivery. |
| **passed** | test_tools::test_large_source_and_nested_metadata_omissions_are_explicit | 94 | Verifies that large-source and nested-metadata omissions are reported explicitly. |
| **passed** | test_tools::test_poisoned_snapshot_paths_and_cross_checkout_evidence_are_rejected | 155 | Verifies that poisoned snapshot paths and cross-checkout evidence are rejected. |

##### repository_runtime/test_working_context.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_working_context::test_large_metadata_does_not_hide_source_or_repeat_initial_prompt[orientation] | 406 | Verifies that large metadata does not hide source or repeat the initial prompt. |
| **passed** | test_working_context::test_large_metadata_does_not_hide_source_or_repeat_initial_prompt[architecture] | 341 | Verifies that large metadata does not hide source or repeat the initial prompt. |
| **passed** | test_working_context::test_range_bounding_registers_the_actual_range_and_marks_the_requested_omission | 85 | Verifies that range bounding registers the actual range and marks the requested omission. |
| **passed** | test_working_context::test_protection_prefers_distinct_source_files_without_mutating_retained_context | 8 | Verifies that context protection prefers distinct source files without mutating retained context. |
| **passed** | test_working_context::test_initial_navigation_is_kept_until_source_is_available | 7 | Verifies that initial navigation context is kept until source evidence is available. |
| **passed** | test_working_context::test_rejected_request_reports_sizes_and_budget_without_submitting[ProjectOrientationAgent] | 98 | Verifies that a rejected prompt reports sizes and remaining budget without submitting a model call. |
| **passed** | test_working_context::test_rejected_request_reports_sizes_and_budget_without_submitting[ProjectArchitectureAgent] | 119 | Verifies that a rejected prompt reports sizes and remaining budget without submitting a model call. |

#### security (5 archivos · 62 tests)

##### security/test_public_error_security.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[sk-proj-fake-key-only-for-tests] | 11 | Verifies that callbacks and transport logs never echo secret error payloads. |
| **passed** | test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[password=fake-password-731] | 11 | Verifies that callbacks and transport logs never echo secret error payloads. |
| **passed** | test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[Authorization: Bearer fake-bearer-942] | 11 | Verifies that callbacks and transport logs never echo secret error payloads. |
| **passed** | test_public_error_security::test_callbacks_and_transport_logs_never_echo_error_payloads[https://fake-user:fake-pass@provider.invalid?api_key=fake-query-315] | 12 | Verifies that callbacks and transport logs never echo secret error payloads. |
| **passed** | test_public_error_security::test_unknown_code_and_exception_names_are_not_public_channels | 8 | Verifies that unknown codes and exception names are not exposed as public error channels. |

##### security/test_security_audit.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_security_audit::test_security_uses_native_model_limits_and_structured_messages_in_both_dispatch_paths[attributes0] | 111 | Verifies that security audit uses native model limits and structured messages in both dispatch paths. |
| **passed** | test_security_audit::test_security_uses_native_model_limits_and_structured_messages_in_both_dispatch_paths[attributes1] | 115 | Verifies that security audit uses native model limits and structured messages in both dispatch paths. |
| **passed** | test_security_audit::test_security_repairs_invalid_schema_with_bounded_accounted_calls[0] | 111 | Verifies that security audit repairs invalid schema responses with bounded, accounted model calls. |
| **passed** | test_security_audit::test_security_repairs_invalid_schema_with_bounded_accounted_calls[1] | 112 | Verifies that security audit repairs invalid schema responses with bounded, accounted model calls. |
| **passed** | test_security_audit::test_security_retains_original_provider_validation_failure_for_skipped_remediations | 117 | Verifies that the original provider validation failure is retained for skipped remediations. |
| **passed** | test_security_audit::test_security_scanners_publish_portable_candidates_without_claiming_verification | 1010 | Verifies that security scanners publish portable candidates without claiming verification. |
| **passed** | test_security_audit::test_security_scans_typescript_and_skips_empty_files | 111 | Verifies that security audit scans TypeScript and skips empty files. |
| **passed** | test_security_audit::test_cancellation_keeps_the_candidate_and_closes_provider | 98 | Verifies that cancelling a security audit keeps the candidate finding and closes the provider. |
| **passed** | test_security_audit::test_token_budget_falls_back_without_losing_detection[100000-1000-audit_token_limit] | 97 | Verifies that the token budget falls back to scanner findings without losing detection. |
| **passed** | test_security_audit::test_token_budget_falls_back_without_losing_detection[1000-100000-token_limit] | 97 | Verifies that the token budget falls back to scanner findings without losing detection. |
| **passed** | test_security_audit::test_http_accepts_the_common_security_defaults_and_records_the_effective_policy | 109 | Verifies that HTTP accepts common security defaults and records the effective policy. |
| **passed** | test_security_audit::test_security_specific_call_limit_overrides_common_defaults_and_preserves_all_candidates | 122 | Verifies that a security-specific call limit overrides common defaults and preserves all candidates. |
| **passed** | test_security_audit::test_security_context_limit_bounds_the_actual_provider_prompt[4000-partial-0] | 112 | Verifies that the security context limit bounds the actual provider prompt. |
| **passed** | test_security_audit::test_security_context_limit_bounds_the_actual_provider_prompt[20000000-completed-1] | 112 | Verifies that the security context limit bounds the actual provider prompt. |
| **passed** | test_security_audit::test_security_catalog_keeps_developer_controls_out_of_the_user_panel | 12 | Verifies that the security catalog keeps developer controls out of the user panel schema. |
| **passed** | test_security_audit::test_security_call_ceiling_uses_its_effective_contract_without_widening_other_agents | 18 | Verifies that the security call ceiling uses its effective contract without widening other agents. |
| **passed** | test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[200-attributes0] | 212 | Verifies that paginated security scans can exceed 200 calls and publish a preflight plan. |
| **passed** | test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[200-attributes1] | 209 | Verifies that paginated security scans can exceed 200 calls and publish a preflight plan. |
| **passed** | test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[250-attributes0] | 231 | Verifies that paginated security scans can exceed 200 calls and publish a preflight plan. |
| **passed** | test_security_audit::test_paginated_security_scans_can_exceed_200_calls_and_publish_a_preflight_plan[250-attributes1] | 241 | Verifies that paginated security scans can exceed 200 calls and publish a preflight plan. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides0] | 19 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides1] | 19 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides2] | 20 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides3] | 21 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides4] | 20 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides5] | 21 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides6] | 19 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_overrides_reject_invalid_or_ineffective_controls_before_execution[overrides7] | 22 | Verifies that invalid or ineffective security overrides are rejected before execution. |
| **passed** | test_security_audit::test_security_transport_controls_bound_the_actual_source_reads[controls0-completed-2] | 103 | Verifies that security transport controls bound the actual source reads. |
| **passed** | test_security_audit::test_security_transport_controls_bound_the_actual_source_reads[controls1-completed-2] | 108 | Verifies that security transport controls bound the actual source reads. |
| **passed** | test_security_audit::test_security_transport_controls_bound_the_actual_source_reads[controls2-partial-None] | 102 | Verifies that security transport controls bound the actual source reads. |
| **passed** | test_security_audit::test_real_security_incompleteness_retains_specific_reasons[files-security_file_limit] | 92 | Verifies that real security incompleteness retains specific termination and incomplete reasons. |
| **passed** | test_security_audit::test_real_security_incompleteness_retains_specific_reasons[tools-tool_call_limit] | 93 | Verifies that real security incompleteness retains specific termination and incomplete reasons. |
| **passed** | test_security_audit::test_real_security_incompleteness_retains_specific_reasons[read_failure-security_source_read_failed] | 112 | Verifies that real security incompleteness retains specific termination and incomplete reasons. |
| **passed** | test_security_audit::test_real_security_incompleteness_retains_specific_reasons[empty_scope-security_empty_scope] | 106 | Verifies that real security incompleteness retains specific termination and incomplete reasons. |
| **passed** | test_security_audit::test_real_security_incompleteness_retains_specific_reasons[provider_failure-security_remediation_fallback] | 100 | Verifies that real security incompleteness retains specific termination and incomplete reasons. |
| **passed** | test_security_audit::test_security_reassembles_ranges_and_links_late_findings[20-True] | 111 | Verifies that security audit reassembles read ranges and links late findings to evidence. |
| **passed** | test_security_audit::test_security_reassembles_ranges_and_links_late_findings[2-False] | 105 | Verifies that security audit reassembles read ranges and links late findings to evidence. |
| **passed** | test_security_audit::test_security_reconstructs_manifests_before_dependency_scanning | 147 | Verifies that security audit reconstructs manifests before dependency scanning. |
| **passed** | test_security_audit::test_security_retries_smaller_ranges_when_serialized_response_is_too_large | 126 | Verifies that security audit retries smaller ranges when the serialized response is too large. |
| **passed** | test_security_audit::test_security_read_errors_expose_real_tool_cause_and_resource_usage[source-line-limit] | 107 | Verifies that security read errors expose the real tool cause and resource usage. |
| **passed** | test_security_audit::test_security_read_errors_expose_real_tool_cause_and_resource_usage[response-limit] | 99 | Verifies that security read errors expose the real tool cause and resource usage. |
| **passed** | test_security_audit::test_security_read_errors_expose_real_tool_cause_and_resource_usage[retrieval-limit] | 163 | Verifies that security read errors expose the real tool cause and resource usage. |
| **passed** | test_security_audit::test_security_can_complete_large_sources_with_an_explicit_retrieval_budget | 176 | Verifies that security audit completes large sources with an explicit retrieval budget. |
| **passed** | test_security_audit::test_joint_cancellation_stops_both_attributes_and_retains_the_shared_analysis | 95 | Verifies that joint cancellation stops both attributes while retaining the shared analysis. |
| **passed** | test_security_audit::test_http_selects_security_and_reconstructs_its_export_without_the_repository[None] | 694 | Verifies that HTTP selects security and reconstructs its export without the repository present. |
| **passed** | test_security_audit::test_http_selects_security_and_reconstructs_its_export_without_the_repository[attributes1] | 687 | Verifies that HTTP selects security and reconstructs its export without the repository present. |

##### security/test_security_scan.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_security_scan::test_security_scan_is_deterministic_and_uses_audited_commit | 379 | Verifies that the security scan is deterministic and uses the audited commit. |
| **passed** | test_security_scan::test_security_scan_ignores_working_tree_edits | 370 | Verifies that the security scan ignores working-tree edits and uses the audited commit. |

##### security/test_security_verifier.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **failed** | test_security_verifier::test_confirmed_vulnerabilities_carry_the_test_code_that_found_them | 1933 | Verifies that confirmed vulnerabilities carry the test code that found them. Error: KeyError: 'outcome' |
| **failed** | test_security_verifier::test_secrets_are_confirmed_by_a_black_box_test_without_exposing_the_value | 1807 | Verifies that secrets are confirmed by a black-box test without exposing the secret value. Error: KeyError: 'test_kind' |
| **failed** | test_security_verifier::test_seed_reexecutes_only_changed_files_and_resolved_findings_drop_the_code | 3464 | Verifies that seeded verification re-executes only changed files and resolved findings drop test code. Error: KeyError: 'test_kind' |
| **failed** | test_security_verifier::test_evidence_report_is_read_only_and_documents_the_basis | 1947 | Verifies that the evidence report is read-only and documents the basis for each finding. Error: assert 'Prueba de integración que confirma la vulnerabilidad' in "Informe de evidencias de seguridad\n\n1. Metodología\nDetección: SAST por reglas (inyección SQL, deserialización inse... 'requests' catalogada\nLínea detectada\n2: requests== |

##### security/test_web_credentials_without_env_key.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_web_credentials_without_env_key::test_request_api_key_is_used_without_a_server_key | 7 | Verifies that a request API key is used when no server key is configured. |
| **passed** | test_web_credentials_without_env_key::test_empty_server_key_keeps_the_development_fallback | 8 | Verifies that an empty server key keeps the development fallback credential. |
| **passed** | test_web_credentials_without_env_key::test_server_key_is_still_used_when_present | 7 | Verifies that the configured server key is still used when present. |
| **passed** | test_web_credentials_without_env_key::test_standalone_runner_requires_an_explicit_key | 8 | Verifies that the standalone runner requires an explicit LLM API key. |

#### verification-suite (19 archivos · 190 tests)

##### verification_suite/test_finding_resolution.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution::test_read_finding_and_plan_verification | 109 | Verifies that read_finding and plan_verification run in the expected graph order without tool calls. |
| **passed** | test_finding_resolution::test_empty_request_does_not_invent_findings | 92 | Verifies that an empty request does not invent findings. |
| **passed** | test_finding_resolution::test_findings_have_independent_contexts_and_leave_originals_unchanged | 119 | Verifies that findings have independent planning contexts and originals stay unchanged. |
| **passed** | test_finding_resolution::test_invalid_plans_are_not_retained[finding_id] | 100 | Verifies that invalid plans are not retained and become inconclusive results. |
| **passed** | test_finding_resolution::test_invalid_plans_are_not_retained[tool] | 94 | Verifies that invalid plans are not retained and become inconclusive results. |
| **passed** | test_finding_resolution::test_invalid_plans_are_not_retained[arguments] | 98 | Verifies that invalid plans are not retained and become inconclusive results. |
| **passed** | test_finding_resolution::test_shared_token_budget_blocks_planning_before_provider_call | 104 | Verifies that the shared token budget blocks planning before any provider call. |
| **passed** | test_finding_resolution::test_shared_call_budget_retains_completed_plans | 109 | Verifies that the shared call budget retains completed plans when the limit is hit. |
| **passed** | test_finding_resolution::test_native_structured_output_uses_the_same_plan_contract | 111 | Verifies that native structured output uses the same plan contract as JSON mode. |
| **passed** | test_finding_resolution::test_input_contract_has_exactly_two_required_fields_and_reuses_finding | 12 | Verifies that the input contract has exactly two required fields and reuses the Finding type. |
| **passed** | test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values0] | 8 | Verifies that input rejects missing fields, an empty path, and additional parameters. |
| **passed** | test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values1] | 7 | Verifies that input rejects missing fields, an empty path, and additional parameters. |
| **passed** | test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values2] | 7 | Verifies that input rejects missing fields, an empty path, and additional parameters. |
| **passed** | test_finding_resolution::test_input_rejects_missing_fields_empty_path_and_additional_parameters[values3] | 7 | Verifies that input rejects missing fields, an empty path, and additional parameters. |
| **passed** | test_finding_resolution::test_output_accepts_each_status_and_retains_evidence_ids[resolved] | 8 | Verifies that output accepts each resolution status and retains evidence IDs. |
| **passed** | test_finding_resolution::test_output_accepts_each_status_and_retains_evidence_ids[persists] | 7 | Verifies that output accepts each resolution status and retains evidence IDs. |
| **passed** | test_finding_resolution::test_output_accepts_each_status_and_retains_evidence_ids[inconclusive] | 9 | Verifies that output accepts each resolution status and retains evidence IDs. |
| **passed** | test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids0] | 8 | Verifies that output rejects missing, duplicate, and unknown finding results. |
| **passed** | test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids1] | 8 | Verifies that output rejects missing, duplicate, and unknown finding results. |
| **passed** | test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids2] | 8 | Verifies that output rejects missing, duplicate, and unknown finding results. |
| **passed** | test_finding_resolution::test_output_rejects_missing_duplicate_and_unknown_results[ids3] | 8 | Verifies that output rejects missing, duplicate, and unknown finding results. |
| **passed** | test_finding_resolution::test_output_rejects_invalid_result_fields[changes0] | 8 | Verifies that output rejects invalid result fields such as pending status or blank reason. |
| **passed** | test_finding_resolution::test_output_rejects_invalid_result_fields[changes1] | 8 | Verifies that output rejects invalid result fields such as pending status or blank reason. |
| **passed** | test_finding_resolution::test_output_rejects_invalid_result_fields[changes2] | 8 | Verifies that output rejects invalid result fields such as pending status or blank reason. |
| **passed** | test_finding_resolution::test_output_rejects_invalid_result_fields[changes3] | 8 | Verifies that output rejects invalid result fields such as pending status or blank reason. |
| **passed** | test_finding_resolution::test_output_requires_original_request_for_coverage_validation | 8 | Verifies that output requires the original request for coverage validation. |
| **passed** | test_finding_resolution::test_output_rejects_ambiguous_original_ids | 8 | Verifies that output rejects ambiguous duplicate original finding IDs. |
| **passed** | test_finding_resolution::test_output_accepts_one_result_per_finding_independent_of_order | 8 | Verifies that output accepts one result per finding independent of result order. |
| **passed** | test_finding_resolution::test_direct_agent_is_registered_for_execution | 8 | Verifies that the direct finding-resolution agent is registered for execution. |
| **passed** | test_finding_resolution::test_direct_agent_returns_the_compact_job_envelope | 106 | Verifies that the direct agent returns the compact job envelope with results and consumption. |

##### verification_suite/test_finding_resolution_diagnostics.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[missing-pydantic_validation-checks.0.resolved_if-missing] | 98 | Verifies that plan rejections report the exact field and rule that failed. |
| **passed** | test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[arguments-tool_arguments-checks.0.queries.0.arguments.start_line-greater_than_equal] | 103 | Verifies that plan rejections report the exact field and rule that failed. |
| **passed** | test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[disabled-agent_validation-checks.0.queries.0.name-enabled_repository_tool] | 101 | Verifies that plan rejections report the exact field and rule that failed. |
| **passed** | test_finding_resolution_diagnostics::test_plan_rejections_report_exact_field_and_rule[identity-agent_validation-finding_id-current_finding_id] | 101 | Verifies that plan rejections report the exact field and rule that failed. |
| **passed** | test_finding_resolution_diagnostics::test_malformed_responses_are_not_reported_as_provider_failures[False] | 110 | Verifies that malformed responses are not reported as provider failures. |
| **passed** | test_finding_resolution_diagnostics::test_malformed_responses_are_not_reported_as_provider_failures[True] | 112 | Verifies that malformed responses are not reported as provider failures. |
| **passed** | test_finding_resolution_diagnostics::test_provider_error_has_safe_protocol_details_not_exception_payload | 115 | Verifies that provider errors expose safe protocol details without the exception payload. |
| **passed** | test_finding_resolution_diagnostics::test_adapter_parser_exception_is_not_mislabelled_as_transport_failure | 106 | Verifies that adapter parser exceptions are not mislabelled as transport failures. |
| **passed** | test_finding_resolution_diagnostics::test_generation_truncation_is_identifiable | 111 | Verifies that generation truncation is identifiable as an output-token-limit outcome. |
| **passed** | test_finding_resolution_diagnostics::test_structured_generation_setup_error_is_reported_without_a_provider_call | 107 | Verifies that structured generation setup errors are reported without a provider call. |
| **passed** | test_finding_resolution_diagnostics::test_recoverable_failure_summary_separates_findings_from_global_stop | 172 | Verifies that recoverable failure summaries separate per-finding errors from a global stop. |
| **passed** | test_finding_resolution_diagnostics::test_plan_conditions_and_executed_search_are_visible_without_source_or_credentials | 114 | Verifies that plan conditions and executed searches are visible without source or credentials. |
| **passed** | test_finding_resolution_diagnostics::test_specific_json_parsing_rules_are_logged[{"finding_id":"f1","finding_id":"f2"}-duplicate_json_keys] | 111 | Verifies that specific JSON parsing rules such as duplicate keys are logged. |
| **passed** | test_finding_resolution_diagnostics::test_specific_json_parsing_rules_are_logged[{"confidence":NaN}-nonstandard_json_constant] | 118 | Verifies that specific JSON parsing rules such as duplicate keys are logged. |
| **passed** | test_finding_resolution_diagnostics::test_dubious_criteria_are_displayed_not_silently_rewritten_or_rejected | 108 | Verifies that dubious criteria are displayed instead of being silently rewritten or rejected. |
| **passed** | test_finding_resolution_diagnostics::test_untrusted_schema_values_and_criteria_do_not_leak_to_logs | 144 | Verifies that untrusted schema values and criteria do not leak into logs. |

##### verification_suite/test_finding_resolution_direct.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_direct::test_direct_agent_is_registered_for_http_dispatch | 8 | Verifies that the direct finding-resolution agent is registered for HTTP dispatch. |
| **passed** | test_finding_resolution_direct::test_direct_request_and_result_contracts_are_exported | 8 | Verifies that the direct agent exports its request and result contracts. |

##### verification_suite/test_finding_resolution_evaluation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[json-resolved] | 114 | Verifies that evaluation records each status and advances only after recording it. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[json-persists] | 111 | Verifies that evaluation records each status and advances only after recording it. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[json-inconclusive] | 118 | Verifies that evaluation records each status and advances only after recording it. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[structured-resolved] | 114 | Verifies that evaluation records each status and advances only after recording it. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[structured-persists] | 123 | Verifies that evaluation records each status and advances only after recording it. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_records_each_status_and_advances_only_after_recording[structured-inconclusive] | 113 | Verifies that evaluation records each status and advances only after recording it. |
| **passed** | test_finding_resolution_evaluation::test_limited_investigation_can_still_establish_persistence | 121 | Verifies that a limited investigation can still establish that a finding persists. |
| **passed** | test_finding_resolution_evaluation::test_concrete_checks_return_to_investigation_with_same_plan_and_new_evidence | 118 | Verifies that concrete missing checks return to investigation with the same plan and new evidence. |
| **passed** | test_finding_resolution_evaluation::test_repeated_requests_are_bounded_and_fall_back_to_inconclusive[0] | 115 | Verifies that repeated evaluation return requests are bounded and fall back to inconclusive. |
| **passed** | test_finding_resolution_evaluation::test_repeated_requests_are_bounded_and_fall_back_to_inconclusive[1] | 114 | Verifies that repeated evaluation return requests are bounded and fall back to inconclusive. |
| **passed** | test_finding_resolution_evaluation::test_invalid_evaluations_are_inconclusive_and_keep_valid_evidence[schema] | 120 | Verifies that invalid evaluations become inconclusive while keeping valid evidence. |
| **passed** | test_finding_resolution_evaluation::test_invalid_evaluations_are_inconclusive_and_keep_valid_evidence[historical] | 116 | Verifies that invalid evaluations become inconclusive while keeping valid evidence. |
| **passed** | test_finding_resolution_evaluation::test_invalid_evaluations_are_inconclusive_and_keep_valid_evidence[unsupported_resolved] | 120 | Verifies that invalid evaluations become inconclusive while keeping valid evidence. |
| **passed** | test_finding_resolution_evaluation::test_absence_and_tool_errors_are_not_resolution | 114 | Verifies that absence and tool errors are not treated as resolution. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_call_reserve_is_used_after_investigation_is_preempted | 126 | Verifies that the evaluation call reserve is used after investigation is preempted. |
| **passed** | test_finding_resolution_evaluation::test_tool_budget_does_not_prevent_evaluation_of_existing_source | 111 | Verifies that tool budget exhaustion does not prevent evaluating existing source evidence. |
| **passed** | test_finding_resolution_evaluation::test_global_token_shortage_records_inconclusive_without_provider_call | 97 | Verifies that a global token shortage records inconclusive without a provider call. |
| **passed** | test_finding_resolution_evaluation::test_failed_evaluation_is_local_and_cannot_cite_other_finding_evidence | 158 | Verifies that a failed evaluation stays local and cannot cite another finding's evidence. |
| **passed** | test_finding_resolution_evaluation::test_evaluator_receives_conflicting_summary_and_can_conclude_persistence | 112 | Verifies that the evaluator receives the conflicting summary and can conclude persistence. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_token_reserve_preempts_only_investigation | 113 | Verifies that the evaluation token reserve preempts only investigation, not evaluation. |
| **passed** | test_finding_resolution_evaluation::test_evaluation_provider_failure_retains_source_and_stops_globally | 127 | Verifies that an evaluation provider failure retains source evidence and stops globally. |
| **passed** | test_finding_resolution_evaluation::test_unverified_current_provenance_cannot_support_decisive_evaluation | 110 | Verifies that unverified current provenance cannot support a decisive evaluation. |
| **passed** | test_finding_resolution_evaluation::test_return_requires_concrete_checks_not_an_empty_request | 124 | Verifies that returning to investigation requires concrete checks, not an empty request. |

##### verification_suite/test_finding_resolution_finalize.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_finalize::test_complete_finalization_reuses_decisions_without_extra_calls | 133 | Verifies that complete finalization reuses decisions without extra model calls. |
| **passed** | test_finding_resolution_finalize::test_missing_results_are_completed_in_original_order_without_mutation | 96 | Verifies that missing results are completed in original order without mutating the request. |
| **passed** | test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[historical] | 87 | Verifies that invalid decisions fall back without unverifiable citations. |
| **passed** | test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[duplicate] | 86 | Verifies that invalid decisions fall back without unverifiable citations. |
| **passed** | test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[blank] | 85 | Verifies that invalid decisions fall back without unverifiable citations. |
| **passed** | test_finding_resolution_finalize::test_invalid_decisions_fall_back_without_unverifiable_citations[no_source] | 89 | Verifies that invalid decisions fall back without unverifiable citations. |
| **passed** | test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[model_call_limit] | 92 | Verifies that global stops reach finalize and cover unstarted findings as inconclusive. |
| **passed** | test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[token_limit] | 92 | Verifies that global stops reach finalize and cover unstarted findings as inconclusive. |
| **passed** | test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[time_limit] | 101 | Verifies that global stops reach finalize and cover unstarted findings as inconclusive. |
| **passed** | test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[tool_call_limit] | 94 | Verifies that global stops reach finalize and cover unstarted findings as inconclusive. |
| **passed** | test_finding_resolution_finalize::test_global_stops_reach_finalize_and_cover_unstarted_findings[model_or_schema_error] | 93 | Verifies that global stops reach finalize and cover unstarted findings as inconclusive. |
| **passed** | test_finding_resolution_finalize::test_local_evaluation_error_still_finalizes_later_findings | 136 | Verifies that a local evaluation error still allows later findings to finalize. |
| **passed** | test_finding_resolution_finalize::test_empty_request_has_valid_empty_final_result | 91 | Verifies that an empty request produces a valid empty final result. |
| **passed** | test_finding_resolution_finalize::test_finalization_retains_only_current_finding_citations | 137 | Verifies that finalization retains citations only from the current finding. |
| **passed** | test_finding_resolution_finalize::test_missing_evaluation_retains_verifiable_source_without_deciding_resolution | 129 | Verifies that a missing evaluation retains verifiable source without deciding resolution. |

##### verification_suite/test_finding_resolution_investigation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_investigation::test_direct_close_records_a_limitation_without_unnecessary_queries | 109 | Verifies that a direct close records a limitation without unnecessary tool queries. |
| **passed** | test_finding_resolution_investigation::test_full_investigation_flow_and_visible_evidence[json] | 120 | Verifies that the full investigation flow collects visible evidence through tools to evaluation. |
| **passed** | test_finding_resolution_investigation::test_full_investigation_flow_and_visible_evidence[structured] | 133 | Verifies that the full investigation flow collects visible evidence through tools to evaluation. |
| **passed** | test_finding_resolution_investigation::test_repeated_query_reuses_current_finding_cache_and_provenance | 119 | Verifies that a repeated query reuses the current finding's cache and provenance. |
| **passed** | test_finding_resolution_investigation::test_missing_original_path_can_be_located_by_repository_search | 136 | Verifies that a missing original path can be located through repository text search. |
| **passed** | test_finding_resolution_investigation::test_evidence_and_history_are_isolated_across_findings | 136 | Verifies that evidence and history are isolated across findings. |
| **passed** | test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[historical] | 110 | Verifies that investigation validation rejects unverified or invalid-tool work. |
| **passed** | test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[unknown] | 108 | Verifies that investigation validation rejects unverified or invalid-tool work. |
| **passed** | test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[missing_source] | 111 | Verifies that investigation validation rejects unverified or invalid-tool work. |
| **passed** | test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[status] | 118 | Verifies that investigation validation rejects unverified or invalid-tool work. |
| **passed** | test_finding_resolution_investigation::test_investigation_validation_does_not_accept_unverified_work[invalid_tool] | 109 | Verifies that investigation validation rejects unverified or invalid-tool work. |
| **passed** | test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[iterations] | 116 | Verifies that investigation limits retain collected evidence without infinite loops. |
| **passed** | test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[tools] | 110 | Verifies that investigation limits retain collected evidence without infinite loops. |
| **passed** | test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[calls] | 112 | Verifies that investigation limits retain collected evidence without infinite loops. |
| **passed** | test_finding_resolution_investigation::test_limits_retain_collected_evidence_without_infinite_loops[no_progress] | 117 | Verifies that investigation limits retain collected evidence without infinite loops. |
| **passed** | test_finding_resolution_investigation::test_token_admission_after_retrieval_preserves_evidence | 114 | Verifies that token admission failure after retrieval preserves collected evidence. |
| **passed** | test_finding_resolution_investigation::test_other_finding_evidence_cannot_be_cited | 129 | Verifies that evidence from another finding cannot be cited in an investigation. |
| **passed** | test_finding_resolution_investigation::test_access_error_is_returned_to_model_and_retained_without_a_verdict | 119 | Verifies that an access error is returned to the model and retained without a verdict. |
| **passed** | test_finding_resolution_investigation::test_time_limit_after_retrieval_keeps_collected_source | 103 | Verifies that a time limit after retrieval keeps the collected source evidence. |

##### verification_suite/test_finding_resolution_patch_suite.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_patch_suite::test_isolated_patches_immediate_progress_reports_and_metadata | 172 | Verifies that isolated patch runs report immediate progress and preserve scenario metadata. |
| **passed** | test_finding_resolution_patch_suite::test_patch_and_agent_errors_are_distinct_and_do_not_stop_later_scenarios | 202 | Verifies that patch and agent errors are distinct and do not stop later scenarios. |
| **passed** | test_finding_resolution_patch_suite::test_validation_error_is_separate_from_status_matches | 23 | Verifies that validation errors are reported separately from status matches. |
| **passed** | test_finding_resolution_patch_suite::test_selection_always_includes_control_and_uses_suite_findings | 15 | Verifies that selection always includes the control scenario and uses suite findings. |
| **passed** | test_finding_resolution_patch_suite::test_real_oracle_all_34_patches_preserve_metadata_without_rewriting | 59 | Verifies that all 34 real oracle patches preserve metadata without rewriting the suite. |
| **passed** | test_finding_resolution_patch_suite::test_reports_cannot_overwrite_original_fixture | 16 | Verifies that patch-suite reports cannot overwrite the original fixture. |
| **passed** | test_finding_resolution_patch_suite::test_cli_selection_paths_and_exit_status[True-0] | 12 | Verifies that the patch-suite CLI selection, paths, and exit status are correct. |
| **passed** | test_finding_resolution_patch_suite::test_cli_selection_paths_and_exit_status[False-1] | 12 | Verifies that the patch-suite CLI selection, paths, and exit status are correct. |

##### verification_suite/test_finding_resolution_recovery.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_recovery::test_middle_finding_exhausts_retries_but_later_finding_is_processed[json] | 173 | Verifies that a middle finding exhausting retries still allows later findings to process. |
| **passed** | test_finding_resolution_recovery::test_middle_finding_exhausts_retries_but_later_finding_is_processed[citation] | 163 | Verifies that a middle finding exhausting retries still allows later findings to process. |
| **passed** | test_finding_resolution_recovery::test_call_limit_at_invalid_response_does_not_start_the_next_finding | 166 | Verifies that a call limit at an invalid response does not start the next finding. |
| **passed** | test_finding_resolution_recovery::test_provider_failure_after_invalid_response_is_not_cleared | 132 | Verifies that a provider failure after an invalid response is not cleared by retry handling. |
| **passed** | test_finding_resolution_recovery::test_cancellation_during_middle_finding_propagates | 126 | Verifies that cancellation during a middle finding propagates instead of continuing. |

##### verification_suite/test_finding_resolution_runner.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_runner::test_default_fixture_loads_all_original_findings_without_changes | 17 | Verifies that the default fixture loads all original findings unchanged. |
| **passed** | test_finding_resolution_runner::test_accepts_plain_findings_list_and_utf8_bom | 13 | Verifies that the runner accepts a plain findings list and UTF-8 BOM input. |
| **passed** | test_finding_resolution_runner::test_readable_plan_shows_checks_criteria_and_pending_findings | 14 | Verifies that the readable plan shows checks, criteria, and pending findings. |
| **passed** | test_finding_resolution_runner::test_readable_empty_input_is_not_reported_as_resolution | 11 | Verifies that readable empty input is not reported as a resolution. |
| **passed** | test_finding_resolution_runner::test_readable_investigation_shows_collected_source_not_a_resolution | 13 | Verifies that readable investigation output shows collected source without claiming resolution. |
| **passed** | test_finding_resolution_runner::test_readable_errors_identify_the_failed_phase[planificacion] | 15 | Verifies that readable runner errors identify the failed phase. |
| **passed** | test_finding_resolution_runner::test_readable_errors_identify_the_failed_phase[investigacion] | 13 | Verifies that readable runner errors identify the failed phase. |
| **passed** | test_finding_resolution_runner::test_readable_output_includes_structured_diagnostics_and_global_summary | 12 | Verifies that readable output includes structured diagnostics and the global summary. |
| **passed** | test_finding_resolution_runner::test_readable_output_displays_individual_evaluation | 12 | Verifies that readable output displays the individual evaluation per finding. |
| **passed** | test_finding_resolution_runner::test_runner_serializes_final_contract_and_preserves_diagnostics | 144 | Verifies that the runner serializes the final contract and preserves diagnostics. |

##### verification_suite/test_finding_resolution_scenarios.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_scenarios::test_comparison_is_by_id_status_not_order_reason_or_exact_citations | 144 | Verifies that scenario comparison matches by finding ID and status, not order or citations. |
| **passed** | test_finding_resolution_scenarios::test_comparison_validates_reason_and_local_current_citations_separately[blank_reason] | 174 | Verifies that comparison validates reason and local current citations separately from status. |
| **passed** | test_finding_resolution_scenarios::test_comparison_validates_reason_and_local_current_citations_separately[historical] | 163 | Verifies that comparison validates reason and local current citations separately from status. |
| **passed** | test_finding_resolution_scenarios::test_comparison_validates_reason_and_local_current_citations_separately[other_finding] | 136 | Verifies that comparison validates reason and local current citations separately from status. |
| **failed** | test_finding_resolution_scenarios::test_all_34_patches_and_control_run_independently_and_preserve_oracle | 760 | Verifies that all 34 patches and the control run independently and preserve the oracle. Error:  +    where {'C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-6iraf77a\\repository'} = set(['C:\\Users\\Duck\\AppData\\Local\\Temp\\finding-resolution-6iraf77a\\repository']) |
| **passed** | test_finding_resolution_scenarios::test_unknown_scenario_is_rejected_before_running | 12 | Verifies that an unknown scenario is rejected before running. |
| **passed** | test_finding_resolution_scenarios::test_different_valid_evidence_lists_do_not_change_status_comparison | 115 | Verifies that different valid evidence lists do not change the status comparison. |

##### verification_suite/test_finding_resolution_source_ranges.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments0-1] | 115 | Verifies that short files use actual valid ranges and return source to the model. |
| **passed** | test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments1-1] | 120 | Verifies that short files use actual valid ranges and return source to the model. |
| **passed** | test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments2-2] | 114 | Verifies that short files use actual valid ranges and return source to the model. |
| **passed** | test_finding_resolution_source_ranges::test_short_files_use_actual_valid_ranges_and_return_source_to_model[arguments3-1] | 115 | Verifies that short files use actual valid ranges and return source to the model. |
| **passed** | test_finding_resolution_source_ranges::test_shared_tool_still_rejects_invalid_ranges_but_agent_recovers | 115 | Verifies that the shared tool rejects invalid ranges while the agent recovers with valid ones. |
| **passed** | test_finding_resolution_source_ranges::test_empty_source_range_error_uses_text_search_then_inspects_current_consumer | 126 | Verifies that an empty source-range error falls back to text search then inspecting the consumer. |
| **passed** | test_finding_resolution_source_ranges::test_recovery_respects_tool_budget_and_does_not_claim_absence | 105 | Verifies that source-range recovery respects the tool budget and does not claim absence. |
| **passed** | test_finding_resolution_source_ranges::test_repeated_oversized_requests_reuse_corrected_range_cache | 118 | Verifies that repeated oversized requests reuse the corrected source-range cache. |
| **passed** | test_finding_resolution_source_ranges::test_fallback_attempt_is_bounded_when_range_errors_persist | 111 | Verifies that the source-range fallback attempt is bounded when range errors persist. |

##### verification_suite/test_testability_hierarchy_controllability.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_testability_hierarchy_controllability::test_hierarchy_wires_manager_testability_and_test_controllability | 302 | Verifies that the hierarchy wires manager testability through to test controllability. |
| **passed** | test_testability_hierarchy_controllability::test_dispatch_forwards_documented_architecture_and_keeps_internal_objective | 227 | Verifies that dispatch forwards documented architecture while keeping the internal objective. |

##### verification_suite/test_testability_hierarchy_isolation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_testability_hierarchy_isolation::test_hierarchy_wires_manager_testability_and_test_isolation | 302 | Verifies that the hierarchy wires manager testability through to test isolation. |
| **passed** | test_testability_hierarchy_isolation::test_registered_testability_path_flow_through_real_registry | 9 | Verifies that the registered testability path flows through the real registry to TestIsolationAgent. |

##### verification_suite/test_unified_verification_suite.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_unified_verification_suite::test_split_routes_by_subcharacteristic | 10 | Verifies that split routes findings by subcharacteristic into ftg, probe, and unsupported buckets. |
| **passed** | test_unified_verification_suite::test_group_of_falls_back_to_criterion_id | 8 | Verifies that group_of falls back to the criterion ID when no group is known. |
| **passed** | test_unified_verification_suite::test_audit_input_adapter_preserves_probe_fields | 8 | Verifies that the audit input adapter preserves probe fields such as criterion and evidence. |
| **passed** | test_unified_verification_suite::test_merge_assigns_groups_and_generators | 330 | Verifies that merge assigns groups, generators, and categories to each verification entry. |
| **passed** | test_unified_verification_suite::test_compose_flattens_categories_shares_identical_helpers_and_disambiguates_tests | 64 | Verifies that compose flattens categories, shares identical helpers, and disambiguates test paths. |
| **passed** | test_unified_verification_suite::test_compose_rejects_conflicting_helper_paths | 27 | Verifies that compose rejects conflicting helper file paths. |
| **passed** | test_unified_verification_suite::test_merged_runner_supports_group_selection | 4256 | Verifies that the merged runner supports selecting verifications by group. |
| **passed** | test_unified_verification_suite::test_validate_zip_supports_only_selection | 2003 | Verifies that validate-zip supports only-selection filtering by group. |
| **passed** | test_unified_verification_suite::test_endpoint_create_with_zero_findings_builds_empty_suite | 53 | Verifies that create with zero findings builds a valid empty suite without inventing checks. |
| **passed** | test_unified_verification_suite::test_endpoint_create_runs_both_agents_and_merges | 81 | Verifies that the create endpoint runs both agents and merges their suites into one ZIP. |

##### verification_suite/test_validate_test_isolation.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_validate_test_isolation::test_deterministic_checks_accept_grounded_finding | 9 | Verifies that deterministic checks accept a grounded finding across path, commit, and content. |
| **passed** | test_validate_test_isolation::test_deterministic_checks_reject_wrong_path | 9 | Verifies that deterministic checks reject a finding grounded in the wrong path. |
| **passed** | test_validate_test_isolation::test_violates_control_uses_components_and_evidence | 7 | Verifies that violates_control uses finding components and evidence against controls. |
| **passed** | test_validate_test_isolation::test_is_complete_rejects_inconclusive_and_provider_errors | 9 | Verifies that completeness rejects inconclusive investigations and provider errors. |
| **passed** | test_validate_test_isolation::test_cohen_kappa_perfect_and_disagreeing | 7 | Verifies that Cohen's kappa is 1.0 for perfect agreement and negative when disagreeing. |
| **passed** | test_validate_test_isolation::test_normalize_defects_accepts_list_evidence | 9 | Verifies that normalize_defects accepts list-style evidence in confirmed and negative cases. |
| **passed** | test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override0-True-None] | 7 | Verifies that the judge pair enforces the rubric and requires source quotes. |
| **passed** | test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override1-False-invalid_structured_response] | 9 | Verifies that the judge pair enforces the rubric and requires source quotes. |
| **passed** | test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override2-False-None] | 8 | Verifies that the judge pair enforces the rubric and requires source quotes. |
| **passed** | test_validate_test_isolation::test_judge_pair_enforces_rubric_and_source_quotes[override3-False-unverifiable_quote] | 8 | Verifies that the judge pair enforces the rubric and requires source quotes. |
| **passed** | test_validate_test_isolation::test_provider_failure_abstains_instead_of_rejecting | 8 | Verifies that a provider failure makes the judge abstain instead of rejecting. |
| **passed** | test_validate_test_isolation::test_semantic_aggregate_excludes_unjudged_runs | 8 | Verifies that the semantic aggregate excludes unjudged runs from precision metrics. |
| **passed** | test_validate_test_isolation::test_human_review_requires_explicit_opt_in | 9 | Verifies that human review exits unless explicitly opted in. |

##### verification_suite/test_verification_classification.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_verification_classification::test_classifier_assigns_one_category_per_generated_file | 11 | Verifies that the classifier assigns exactly one category per generated file. |
| **passed** | test_verification_classification::test_classification_without_model_is_explicitly_unclassified | 12 | Verifies that classification without a model is explicitly marked unclassified. |
| **passed** | test_verification_classification::test_category_registry_is_valid_and_extensible | 8 | Verifies that the category registry contains the standard categories and is extensible. |

##### verification_suite/test_verification_model_configuration.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_verification_model_configuration::test_explicit_access_never_reads_development_files[finding_test_generation-ProviderFindingLLMClient-FindingTestConfig] | 14 | Verifies that explicit production access never reads development credential files. |
| **passed** | test_verification_model_configuration::test_explicit_access_never_reads_development_files[testability_probe-ProviderProbeLLMClient-TestabilityProbeConfig] | 11 | Verifies that explicit production access never reads development credential files. |
| **passed** | test_verification_model_configuration::test_runner_defaults_still_use_dummy_and_environment_key[finding_test_generation-ProviderFindingLLMClient-FindingTestConfig] | 10 | Verifies that runner defaults still use the dummy model and environment API key. |
| **passed** | test_verification_model_configuration::test_runner_defaults_still_use_dummy_and_environment_key[testability_probe-ProviderProbeLLMClient-TestabilityProbeConfig] | 10 | Verifies that runner defaults still use the dummy model and environment API key. |
| **passed** | test_verification_model_configuration::test_generation_requires_configuration_but_execution_is_model_free | 10 | Verifies that generation requires model configuration while execution is model-free. |
| **passed** | test_verification_model_configuration::test_probe_keeps_oracle_contract_in_system_role_and_accounts_for_usage | 10 | Verifies that the probe keeps the oracle contract in the system role and accounts for usage. |
| **passed** | test_verification_model_configuration::test_suite_composition_supplies_production_access_to_each_generator[finding_test_generation-ProviderFindingLLMClient-_run_finding_test_generation] | 11 | Verifies that suite composition supplies production access to each generator. |
| **passed** | test_verification_model_configuration::test_suite_composition_supplies_production_access_to_each_generator[testability_probe-ProviderProbeLLMClient-_run_probe] | 13 | Verifies that suite composition supplies production access to each generator. |
| **passed** | test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[google-google_genai-None] | 9 | Verifies that provider mapping preserves the configured provider parameters. |
| **passed** | test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[OpenAI-openai-None] | 7 | Verifies that provider mapping preserves the configured provider parameters. |
| **passed** | test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[openrouter-openai-https://openrouter.ai/api/v1] | 9 | Verifies that provider mapping preserves the configured provider parameters. |
| **passed** | test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[groq-openai-https://api.groq.com/openai/v1] | 8 | Verifies that provider mapping preserves the configured provider parameters. |
| **passed** | test_verification_model_configuration::test_provider_mapping_keeps_configured_parameters[anthropic-anthropic-None] | 10 | Verifies that provider mapping preserves the configured provider parameters. |

##### verification_suite/test_verification_suite_recovery.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_verification_suite_recovery::test_create_publishes_attempt_identity_without_running_repository | 35 | Verifies that create publishes the attempt identity without running the repository. |

##### verification_suite/test_verification_suite_tracing.py

| estado | test | duración (ms) | descripción |
| --- | --- | --- | --- |
| **passed** | test_verification_suite_tracing::test_create_spans_wrap_both_generator_coroutines | 68 | Verifies that create spans wrap both generator coroutines. |
| **passed** | test_verification_suite_tracing::test_no_key_returns_coroutine_result_without_wrapping | 12 | Verifies that with no tracing key the coroutine result returns without wrapping. |

