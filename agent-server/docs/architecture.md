# Agent-server architecture map

See [`../AGENTS.md`](../AGENTS.md) for mandatory placement and configuration rules and
[`contracts.md`](contracts.md) for Fastify-facing behavior. This document is a navigation
map; implementation remains authoritative.

## Execution flow

```mermaid
flowchart TD
  Fastify --> API[api: HTTP adapters]
  API --> App[app: execution, audit and pipeline composition]
  App --> Attr[maintainability / functional adequacy / security]
  App --> Project[project_analysis]
  App --> Reporting[reporting]
  Attr --> Runtime[runtimes: graphs, budgets, repository tools]
  Runtime --> Contracts[contracts]
  Runtime --> Infra[infrastructure: model, quota, tracing]
  Runtime --> AgentServices[agent_services: execution tracking]
  Runtime --> Repo[services/repository_analysis]
  Attr --> Board[blackboard]
  Board --> Reporting
  App --> AgentServices
  AgentServices --> Callback[Fastify lifecycle and activity callbacks]
```

## Owners and entry points

| Need to change | Start here | Then consult |
| --- | --- | --- |
| ASGI startup, shutdown, router mounting, global 422 redaction | `src/server/main.py` | `src/server/api/` |
| Direct `/api/agents/run` execution and provider overrides | `src/server/api/executions.py`, `src/server/app/execution_service.py` | `src/server/app/{execution_config,model_configuration}.py`, `src/server/infrastructure/llm/` |
| A new/changed named workflow | `src/server/app/pipeline_contracts.py`, `pipeline_registry.py`, matching `*_definition.py` | `src/server/pipelines/`, `src/server/api/pipelines.py` |
| Audit acceptance, status, cancel, report-generation retention | `src/server/app/audit_service.py`, `audit_state.py` | `src/server/app/audit_resources.py`, `quality_audit_definition.py`, `src/server/blackboard/` |
| Maintainability policy or topology | `src/server/agents/maintainability/v2/` (integrated Manager → Modularity → documentary ArchitectureBoundary); `v1/` (historical compatibility) | `src/server/runtimes/{investigation,coordination}/` |
| Functional adequacy retrieval or verification | `src/server/agents/functional_adequacy/agent.py`, `audit.py`, local `schemas.py` | `repository_adapter.py`, `config.py`, `prompts/` |
| Security scanning/remediation | `src/server/agents/security/audit.py` and component package | `security/config.py`, `runtimes/repository/` |
| Project orientation/architecture/semantic pipeline | `src/server/project_analysis/` | `src/server/pipelines/`, `src/server/app/project_architecture_definition.py` |
| Report schema, traceability, presentation | `src/server/reporting/` | `src/server/blackboard/`, `src/server/services/audit_diagnostics.py` |
| Repository snapshot, source access or tools | `src/server/services/repository_analysis/`, `src/server/runtimes/repository/` | `tests/repository_runtime/` |
| Agent configuration panel/defaults | `config/agents/` | `src/server/agents/<participant>/config.py` only for real specialization |
| Agent budget switch, execution deadlines, resource metrics and ledgers | `src/server/agent_services/budgeting/` | `config/agents/`, agent service README |
| Provider/model construction, diagnostics, client cleanup, pacing, global RPM/TPM quotas | `src/server/infrastructure/llm/` | `src/server/runtimes/investigation/provider.py`, `src/server/runtimes/repository/model_runtime.py` |
| Agent lifecycle, events/history and callback payloads | `src/server/agent_services/execution_tracking/` | [`../src/server/agent_services/README.md`](../src/server/agent_services/README.md), [`contracts.md`](contracts.md), `../tests/units/agent-server/configuration/test_usage_callbacks.py` |

`agents/` has exactly three implementation folders. Project analysis, report generation,
the dummy example, neutral contracts and execution infrastructure are deliberately outside it.

## State and resource ownership

- Each LangGraph state belongs to its graph owner: investigator `state.py`, coordinator
  `state.py`, manager `state.py`, or the project/functional/report graph implementation.
  Preserve state keys, reducers, node names, static/conditional routes and finish rules.
- `AuditService` owns process-local run/task state and the server Blackboard is created and
  closed by FastAPI lifespan. One audit shares its retained snapshot and root token ledger;
  child/invocation toolsets remain fresh and read-only.
- `PipelineDefinition` owns optional request-context binding and cleanup callbacks. The generic
  service preserves Blackboard binding for legacy/custom definitions; built-in functional and
  project pipelines consume context explicitly. Project model stacks close even if a later
  stage, hook binding, or graph composition fails.
- The direct execution service is created lazily only for definitions marked as needing it
  (functional adequacy, or legacy custom definitions without an explicit declaration). Project
  and quality pipeline setup no longer constructs the direct-agent registry just to resolve a
  model.
- Direct model execution and access verification close their constructed provider clients after
  successful, invalid-input, failed, and timed-out runs. Audit client caching/toolset policy is
  shared in `app/audit_resources.py`; audit-specific execution policy remains in `AuditService`.
- `RepositoryToolset` owns access checks, tool limits, retrieved-character accounting and
  provenance receipts. Do not replace it with raw filesystem or Git reads in agents.
- `infrastructure/llm/quota.py` owns global process-shared provider admission. Retry attempts
  reacquire quota; usage helpers must not charge one generation twice.
- `infrastructure/llm/diagnostics.py`, `usage.py`, and `resources.py` are SDK-facing helpers;
  `ModelGateway` and provider admission remain in `runtimes/` because they enforce run budgets.
- `agent_services/execution_tracking/` owns the unified `ExecutionObserver`, event
  capture, volatile outbox and backend transport. Old callback/history paths are
  same-module aliases only. `agent_services/budgeting/` owns budget enforcement and
  resource metrics; provider pacing and RPM/TPM quotas remain independent.

## Dependency rules

```text
api/web → app composition → quality implementation → runtimes/contracts/infrastructure
                                      runtimes → contracts, shared config, deterministic services
```

`runtimes/`, `contracts/` and `infrastructure/` must not import `app/`, `api/` or concrete
agents. One quality implementation must not import another. Maintainability hierarchy is
manager → modularity/reusability/testability → investigators; shared coordinator runtime has no registry
of concrete agents. Catalogs may resolve module paths lazily, without constructing execution
resources. `contracts/legacy_schemes/` exists only as a same-object compatibility boundary;
production code uses `contracts/audit.py`, `runtimes/coordination/contracts.py` and local
specialist schemas.

## Verification by change

| Change | Focused checks |
| --- | --- |
| HTTP/discovery | `../tests/units/agent-server/http/test_openapi_contracts.py`, `../tests/units/agent-server/configuration/test_agent_catalog.py`, `../tests/units/agent-server/configuration/test_model_access.py` |
| Pipeline/callback | `../tests/units/agent-server/pipeline/test_generic_pipeline_service.py`, `../tests/units/agent-server/pipeline/test_pipeline_ports.py`, `../tests/units/agent-server/pipeline/test_quality_audit_pipeline.py`, `../tests/units/agent-server/configuration/test_usage_callbacks.py` |
| Audit/Blackboard | `../tests/units/agent-server/reporting/test_audits.py`, `../tests/units/agent-server/http/test_app_lifespan.py`, `../tests/units/agent-server/reporting/test_blackboard_publication.py`, `../tests/units/agent-server/configuration/test_audit_configuration.py` |
| Maintainability runtime/contracts | `src/test-agents/test_agent_schemes.py`, `test_shared_coordinator_runtime.py`, affected investigator/coordinator tests |
| Repository tools/providers | affected `tests/repository_runtime/` tests and `../tests/units/agent-server/configuration/test_global_provider_quotas.py` |
| Functional, security or reports | `../tests/units/agent-server/pipeline/test_functional_adequacy_integration.py`, `../tests/units/agent-server/pipeline/test_functional_adequacy_pipeline.py`, `../tests/units/agent-server/pipeline/test_functional_adequacy_deterministic.py`, `../tests/integration/agent-server/functional_adequacy/` (`make test-integration`), `../tests/units/agent-server/security/test_security_audit.py`, report/DOCX tests |
| Packaging/layout | `uv build`, then import and read prompts from a location outside the checkout |

For the four Functional Adequacy integration scenarios and their verified run, see
[Functional adequacy integration tests](../../docs/agent-server/functional-adequacy-integration.md).

Run Ruff on changed Python packages. `uv run --no-sync pytest ...` requires pytest to be
available in the environment; a missing executable is a blocked check, not a passing test.
SBERT retrieval may require cached model weights/network; do not trigger an implicit download.
