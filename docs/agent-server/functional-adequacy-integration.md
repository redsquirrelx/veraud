# Functional adequacy integration tests

The EP-004 integration suites check how Functional Adequacy connects to the
execution service and its domain pipeline. They use small inline inputs and
controlled substitutes for generation or execution; they are not end-to-end
tests of a repository audit.

The existing suites live in:

- [`tests/units/agent-server/pipeline/test_functional_adequacy_integration.py`](../../tests/units/agent-server/pipeline/test_functional_adequacy_integration.py)
- [`tests/units/agent-server/pipeline/test_functional_adequacy_pipeline.py`](../../tests/units/agent-server/pipeline/test_functional_adequacy_pipeline.py)

Each suite contains two tests. They were moved with `git mv`; no new tests were
introduced as part of their organization. The repository-wide test layout keeps them
with the unit suites under `tests/units/agent-server/pipeline/`; the end-to-end
integration tests (CLI and quality-audit orchestrator) are in
[`tests/integration/agent-server/functional_adequacy/`](../../tests/integration/agent-server/functional_adequacy/README.md). See [EP-004](../EP-004-functional-adequacy.md)
for the agent's broader behavior and historical validation results.

## Execution Service

`test_functional_adequacy_runs_through_execution_service` constructs
`AgentExecutionService` and checks that `functional_adequacy` is registered.
Its descriptor must expose the input schema title `FunctionalAdequacyInput`
and output schema title `FunctionalAdequacyOutput`.

The test runs the agent through `AgentExecutionService.run` with one requirement
and no code fragments. It checks the evaluated attribute, one total requirement,
zero fulfilled requirements, `evidencia_insuficiente` and a score of `0.0`.
`traced_generate` is replaced with a function that raises if called, so the
scenario also checks that missing code evidence does not trigger unnecessary
LLM generation.

## Missing Requirements

`test_functional_adequacy_accepts_missing_requirements` submits a code fragment
through `AgentExecutionService.run` without a `requirements` field. The input
is accepted and the result contains zero total and fulfilled requirements
and an empty requirement-results list (`results == []`).
This does not assert that every other output field is empty.

The test replaces `traced_generate` with a function that raises if invoked,
checking that this input does not call LLM generation. The service tests still
use the real execution-service construction path; suppressing generation does
not assert that a provider client is never constructed.

## Exploratory Pipeline

`test_pipeline_runs_exploratory_without_building_a_model` invokes
`GenericPipelineService.run` for `functional-adequacy` with a code fragment and
no requirements. The supplied executor is a substitute whose asynchronous
`run` method raises if awaited.

The test checks that the result has `audit_mode == "exploratory"`,
`score_applicable is False` and a nonempty capabilities collection. It also
checks that the injected executor was not invoked, using
`executor.run.assert_not_awaited()`.

## Requirements Pipeline

`test_pipeline_requirements_mode_uses_main_executor_contract_and_blackboard`
passes an explicit requirement through the domain pipeline's parsing,
agent-building, pipeline-creation and execution adapters. An `AsyncMock`
stands in for the main executor and returns a prepared
`FunctionalAdequacyOutput`.

The test checks that delegation preserves exactly the execution keyword names
`agent_type`, `config`, `payload` and `blackboard`. It also checks the identity
of the configuration and Blackboard objects, and that the requirement ID
`REQ-001` reaches the payload. The Blackboard is a sentinel object: this
scenario verifies propagation, not evidence publication or persistence.

## Execution and verified result

Run from the repository root with the existing agent-server environment:

```bash
cd agent-server

.venv/bin/python -m pytest -v -s \
  ../tests/units/agent-server/pipeline/test_functional_adequacy_integration.py \
  ../tests/units/agent-server/pipeline/test_functional_adequacy_pipeline.py
```

Recorded verified environment and result:

- Python **3.13.16**.
- pytest **9.1.1**.
- **4 passed**, **0 failed**.
- Elapsed time: **1.45 seconds**.

```text
4 passed in 1.45s
```

This result belongs only to the two integration suites above. The historical
**83 passed** result in EP-004 belongs to the broader five-suite focused run
and remains a separate record. The integration result was supplied as verified
execution evidence for this documentation update; the suites were not rerun
as part of the documentation-only change.

## Scope and limitations

These four tests do not demonstrate:

- A complete audit of a real repository.
- A real Gemini provider generation request or response.
- Complete generation of a final audit report.
- Validation of every Functional Adequacy feature.

The `gemini` provider configuration in the execution-service tests does not
establish live provider execution. The checks cover the specific component
interactions and controlled scenarios described above, not an end-to-end flow.
