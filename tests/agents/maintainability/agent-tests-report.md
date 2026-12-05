# Informe de tests de agentes — Veraud

Generado: 2026-12-05T16:17:36.498Z

Suite de nivel agente: el sistema bajo prueba es el agente `maintainability_manager` y su jerarquía V2, con LLM simulado y sin red.

Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.

## Resultado final

**47 tests · 47 passed (100.0 %) · 0 failed · 0 skipped.**

| suite | total | passed | failed | skipped | duración (s) | log | json | crudo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agents | 47 | 47 | 0 | 0 | 16.1 | [agents.log](./agents.log) | [agents.json](./agents.json) | [agents.junit.xml](./agents.junit.xml) |

## Capturas reales de Windows Terminal

Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):

![Resumen de la corrida](./summary-all.png)

| suite | captura final | metadatos |
| --- | --- | --- |
| agents | [agents-screenshot.png](./agents-screenshot.png) | [agents-metadata.json](./agents-metadata.json) |

## agents

Comando: `uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10`

Captura de consola: [agents.log](./agents.log) · Resultado crudo: [agents.junit.xml](./agents.junit.xml)

![agents](./agents-screenshot.png)

### Por categoría

| categoría | total | passed | failed | skipped |
| --- | --- | --- | --- | --- |
| abstraction | 4 | 4 | 0 | 0 |
| architecture-boundary | 3 | 3 | 0 | 0 |
| manager | 9 | 9 | 0 | 0 |
| modularity-coordinator | 5 | 5 | 0 | 0 |
| responsibility | 4 | 4 | 0 | 0 |
| reusability-coordinator | 4 | 4 | 0 | 0 |
| reuse-parametrization | 4 | 4 | 0 | 0 |
| shared-contracts | 1 | 1 | 0 | 0 |
| test-controllability | 4 | 4 | 0 | 0 |
| test-isolation | 4 | 4 | 0 | 0 |
| testability-coordinator | 5 | 5 | 0 | 0 |

### Fallos: 0

Sin fallos.

## Inventario de tests

Resultados: `{passed: 47, failed: 0, skipped: 0, total: 47}`

Un test por línea. Los no-passed incluyen el último mensaje de error.

### tests/agents/maintainability/cases/test_abstraction.py

[passed] test_abstraction::test_abstraction_builds_its_cognitive_graph (84 ms)
[passed] test_abstraction::test_abstraction_owns_its_prompt_package (4 ms)
[passed] test_abstraction::test_abstraction_returns_no_finding_for_empty_candidate_menu (284 ms)
[passed] test_abstraction::test_manager_executes_the_abstraction_branch (924 ms)

### tests/agents/maintainability/cases/test_architecture_boundary.py

[passed] test_architecture_boundary::test_architecture_boundary_builds_its_cognitive_graph (20 ms)
[passed] test_architecture_boundary::test_architecture_boundary_owns_its_prompt_package (3 ms)
[passed] test_architecture_boundary::test_architecture_boundary_returns_no_finding_for_empty_candidate_menu (237 ms)

### tests/agents/maintainability/cases/test_manager.py

[passed] test_manager::test_full_v2_hierarchy_is_repeatable_with_one_scripted_transcript (848 ms)
[passed] test_manager::test_manager_rejects_unregistered_coordinator (261 ms)
[passed] test_manager::test_manager_without_selection_delegates_to_registered_coordinators (1277 ms)
[passed] test_manager::test_manager_keeps_findings_grounded_in_repository_snapshot (568 ms)
[passed] test_manager::test_manager_runs_keep_different_investigator_selections_isolated (642 ms)
[passed] test_manager::test_manager_executes_real_v2_cognitive_hierarchy_with_tools (463 ms)
[passed] test_manager::test_manager_executes_all_three_coordinators_and_six_investigators (1238 ms)
[passed] test_manager::test_manager_uses_its_own_langgraph (21 ms)
[passed] test_manager::test_manager_owns_its_prompt_package (4 ms)

### tests/agents/maintainability/cases/test_modularity.py

[passed] test_modularity::test_modularity_uses_its_own_langgraph (10 ms)
[passed] test_modularity::test_modularity_owns_its_prompt_package (5 ms)
[passed] test_modularity::test_modularity_selection_dispatches_only_architecture_boundary (484 ms)
[passed] test_modularity::test_modularity_rejects_unregistered_investigator (286 ms)
[passed] test_modularity::test_modularity_executes_both_registered_investigator_branches (573 ms)

### tests/agents/maintainability/cases/test_prompt_catalog.py

[passed] test_prompt_catalog::test_each_v2_participant_uses_a_distinct_prompt_directory (3 ms)

### tests/agents/maintainability/cases/test_responsibility.py

[passed] test_responsibility::test_responsibility_builds_its_cognitive_graph (15 ms)
[passed] test_responsibility::test_responsibility_owns_its_prompt_package (3 ms)
[passed] test_responsibility::test_responsibility_returns_no_finding_for_empty_candidate_menu (254 ms)
[passed] test_responsibility::test_manager_dispatches_the_responsibility_branch (405 ms)

### tests/agents/maintainability/cases/test_reusability.py

[passed] test_reusability::test_reusability_uses_its_own_langgraph (25 ms)
[passed] test_reusability::test_reusability_owns_its_prompt_package (3 ms)
[passed] test_reusability::test_reusability_rejects_unregistered_investigator (291 ms)
[passed] test_reusability::test_reusability_executes_both_registered_investigator_branches (633 ms)

### tests/agents/maintainability/cases/test_reuse_parametrization.py

[passed] test_reuse_parametrization::test_reuse_parametrization_builds_its_cognitive_graph (15 ms)
[passed] test_reuse_parametrization::test_reuse_parametrization_owns_its_prompt_package (3 ms)
[passed] test_reuse_parametrization::test_reuse_parametrization_returns_no_finding_for_empty_candidate_menu (309 ms)
[passed] test_reuse_parametrization::test_manager_executes_the_reuse_parametrization_branch (500 ms)

### tests/agents/maintainability/cases/test_test_controllability.py

[passed] test_test_controllability::test_test_controllability_builds_its_cognitive_graph (13 ms)
[passed] test_test_controllability::test_test_controllability_owns_its_prompt_package (4 ms)
[passed] test_test_controllability::test_test_controllability_returns_no_finding_for_empty_candidate_menu (239 ms)
[passed] test_test_controllability::test_manager_executes_the_test_controllability_branch (423 ms)

### tests/agents/maintainability/cases/test_test_isolation.py

[passed] test_test_isolation::test_test_isolation_builds_its_cognitive_graph (14 ms)
[passed] test_test_isolation::test_test_isolation_owns_its_prompt_package (3 ms)
[passed] test_test_isolation::test_test_isolation_returns_no_finding_for_empty_candidate_menu (248 ms)
[passed] test_test_isolation::test_manager_executes_the_test_isolation_branch (399 ms)

### tests/agents/maintainability/cases/test_testability.py

[passed] test_testability::test_testability_uses_its_own_langgraph (22 ms)
[passed] test_testability::test_testability_owns_its_prompt_package (4 ms)
[passed] test_testability::test_testability_selection_dispatches_only_test_isolation (402 ms)
[passed] test_testability::test_testability_rejects_unregistered_investigator (286 ms)
[passed] test_testability::test_testability_executes_both_registered_investigator_branches (512 ms)

## Notas

- Los IDs generados por ejecución se normalizan al comparar repetibilidad; no forman parte del contrato del agente.
- No hay CI configurada: los quality gates son manuales.
