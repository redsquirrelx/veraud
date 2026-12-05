# Fastify and execution contracts

The backend owns execution-row IDs and treats agent results as opaque JSON. Keep the
following routes, field spellings, catalog identities and lifecycle semantics stable.
Implementation owners are listed in [`architecture.md`](architecture.md).

## Agent-server HTTP

### Verification at an immutable commit

`POST /api/audits/{run_id}/verification-suite` accepts `action: "execute"`,
`target_commit` (a full 40-character Git hash), `allow_execution: true`, and an
optional `attempt_id`. If omitted, the target is the recorded audit commit, never
the working tree. Unknown commits fail explicitly; this operation does not fetch.

The recorded repository's Git objects are read into a bounded temporary snapshot
of regular tracked files. Working-tree changes, hooks, filters, symlinks and
submodules are not used; unsupported trees fail rather than fall back. The same
ZIP bytes are frozen for execution and no LLM is called. This is local execution,
not a security sandbox.

Results include `suite_id`, `suite_sha256`, `baseline_commit`, `target_commit`,
`checkout_commit` and `attempt_id`. Completed attempt summaries are retained under
`verification-executions/{attempt_id}.json`; the existing summary GET still returns
the latest published result. The backend project route accepts camel-case
`targetCommit` and returns HTTP 202 for background dispatch. Creating and downloading
remain independent of the selected execution commit.

| Operation | Contract |
| --- | --- |
| `GET /api/status` | `{ "status": "ok", "service": "agent-server" }`; does not probe providers or callbacks |
| `GET /api/agents` | Directly executable registered agents only |
| `GET /api/agents/catalog` and `/{agent_id}` | Catalog schema version `1.0`; IDs/aliases, roles, hierarchy, execution modes, attributes, availability and user-only config descriptors. Discovery creates no model or repository toolset |
| `GET /api/agents/{agent_type}/schema` | The direct agent's existing typed input/output schemas |
| `POST /api/agents/run` | Request contains `agent_type`, `config`, `input`, optional `execution_id`; response `{agent_type, result}` with object result |
| `POST /api/agents/verify-access` | Explicit selected model/credential check; no server-key fallback |
| `GET /api/pipelines` | Names remain `functional-adequacy`, `project-architecture`, `quality-audit` |
| `POST /api/pipelines/{name}/run` | Preserve `input`, `config`, `stage_configs`, `execution_ids`, `timeout_seconds` and stage-keyed result |
| `POST /api/audits` | Accepted asynchronous lifecycle remains HTTP 202; do not change validation-before-acceptance order |
| `POST /api/audits/{run_id}/cancel` | HTTP 202, idempotent; rejects new audit work before requesting task cancellation. Returns `cancelling` while owned work/cleanup remains, then `cancelled`; terminal runs are unchanged, unknown runs return 404. Evidence and usage already recorded are retained. |
| `GET /api/audits/{run_id}` | Current lifecycle and Blackboard snapshot; terminal states are completed, partial, failed or cancelled |
| `GET /api/audits/{run_id}/report[.docx]` | Canonical report and DOCX; generations remain separately retrievable |
| `POST /api/audits/reports/from-snapshot[.docx]` | Offline deterministic report from same-run evidence/findings/assessments; does not import into active Blackboard |

The pipeline stage IDs remain `orientation`, `architecture`, `semantic_validation` for the
project pipeline. The quality workflow keeps its existing `audit_root(attributes)` callback
selection and exact model-configuration groups. Internal participants do not become direct
HTTP agents. DAST remains `not_executed`; proposed patches and heuristic findings are not
advertised as technically verified.

The 422 handler strips `input` and `ctx` because config input can contain credentials. Preserve
safe domain errors and do not return exception/provider payloads containing secrets.

## Outgoing Fastify callbacks

| Event | Request |
| --- | --- |
| Running | `POST /api/agent-executions/{id}/running`, `{}` or `{ "runId": "..." }` |
| Progress | `POST .../{id}/progress`, camelCase `inputTokens`, `outputTokens`, `estimatedTokens`; cumulative; unknown counts remain null |
| Completion | `POST .../{id}/completion`; `Completed`/`Failed`; `result` is a **JSON-serialized string**, never a nested object; usage fields remain camelCase |
| Invocation | `POST .../{id}/invocations`; current snake_case receipt, lineage, phase sequence and timestamps; no prompts, evidence or credentials |

Backend-created execution IDs are only updated, never created, by the callback client. A
callback transport failure must not discard successful agent work. `X-Agent-Secret` remains
optional and is not authorization unless the backend separately implements it.

### Structured execution errors

Public descriptions are reconstructed from host-owned error codes; raw/historical
messages are not trusted. See [execution error privacy](../../backend/docs/execution-error-privacy.md)
for callback, persistence, event, logging and UI protection with code references.

Completion callbacks optionally carry `errorDetail`; invocation receipts and audit
state/snapshots carry `error_detail`. Callback detail objects use `agentId`,
`invocationId`, `occurredAt` (UTC ISO 8601), `code`, `exceptionType` and `message`.
Identity and incident time belong to the original failing child, not a parent
forwarding its failure. A parent exposes the first captured child incident as a
representative cause; individual child receipts remain available separately.
Generic exceptions produce safe host-defined descriptions, never raw provider text.
Failed/timeout results without an exception also produce an incident; partial
coverage and requested cancellation alone do not. Existing `error` fields and
execution status semantics are preserved. Legacy payloads need not contain details.
Agent-server keeps audit state in memory; durable storage and monitor projections
require backend support for the new optional fields before end-to-end rollout.

## `quality-audit` artifact and reconciliation

The project audit endpoint and `quality-audit` pipeline accept optional
`maintainability_selection`, a map from registered maintainability coordinator IDs to
their enabled investigator IDs (for example, `{"modularity": ["responsibility"],
"testability": ["test_isolation", "test_controllability"]}`).
It requires the `maintainability` attribute and at least one selected coordinator.
An empty investigator list is allowed for a selected coordinator; it cannot establish
successful coverage without investigator evidence. Omission preserves the existing full
hierarchy. The manager and selected coordinators are implicit, not individual toggles.
Unknown, cross-coordinator and duplicate investigator IDs are rejected. Deselected
dimensions and investigators are not dispatched, including during follow-up rounds;
successful work with reduced coverage is reported as partial, not complete.

Fastify stores a versioned, credential-free scope snapshot with each new project audit
at execution creation: branch, full commit, attributes, selected subcharacteristics,
techniques, investigators and implicit manager/coordinator IDs and names. The default
maintainability selection is resolved from the synchronized catalog and forwarded
explicitly, so dispatch matches the saved scope. This metadata is independent of report
completion and later catalog/model-setting changes; it requires no new database column.
`GET /api/projects/{project_id}/audits/{execution_id}/configuration` returns
`{configuration, invocations}` for history inspection. Older runs return
`configuration: null`, never a reconstruction from current settings. Recorded invocation
statuses are separate from selected scope: selecting a participant does not prove it ran.
The dedicated results view reads `GET /api/projects/{project_id}/audits/{execution_id}`
for compact metadata, then `GET .../{execution_id}/report/sections/{section}` for each
expanded report section. The section allowlist follows `SoftwareAuditReport`; responses
are `{section, data}`, with null for an absent section. Stored JSON is projected in
SQLite instead of materializing the full result envelope in the backend. Word and
Blackboard artifacts are not included. Existing complete-report and DOCX endpoints
remain available for explicit callers. The frontend initially opens only the executive
summary, caches loaded sections, retries failures independently and renders long lists
in batches of 50; batching the rendering does not paginate a section's HTTP payload.
History reuse reads this endpoint and copies selections into a new form only. It keeps
the currently selected branch/commit and current model/credential/operating settings;
it never updates or restarts the source audit. Missing participants are omitted with
a review notice. Scopes whose technique selection cannot be reproduced are disabled
rather than silently substituted with today's defaults.

The pipeline artifact remains `{"audit": {"attributes", "status", "run_id",
"error_detail", "artifacts": {"format": "veraud.audit.artifacts.v1", "report_bytes", "docx_bytes", "sections"}[, "blackboard"]}}`.
Report JSON and DOCX bytes are published once in the shared artifact directory keyed by the
audit `run_id`; they are never embedded in the pipeline's HTTP response. The full Blackboard
snapshot is only delivered when the pipeline input sets `include_blackboard: true`.
Internal pipelines and tests can request it; production callers use the on-demand
endpoints (`GET /api/audits/{run_id}/summary` for compact state, `GET /api/audits/{run_id}/artifacts` for remote reconciliation and `GET /api/audits/{run_id}/report[.docx]` for the artifacts), so the backend's restart path keeps the
same contract with the Fastify side. Fastify prefers the compact summary/artifacts endpoints and must not replay the POST after an uncertain
transport result. Do not move large report artifacts into each invocation receipt.

## Agent, graph and config extension checklist

1. Put an attribute-specific graph, state, policies, prompts and request/result schemas in
   that implementation's existing package. Add a manager/coordinator/registry entry only when
   the topology genuinely has that role.
2. Put cross-agent execution in `runtimes/`; pass contracts and callbacks as dependencies.
   Reuse snapshot, fresh toolset, deadlines, pacing, quotas and accounting.
3. Add shared config fields only in their owning `config/agents/` class. Local `config.py`
   needs real unique specialization. New fields are developer-level unless explicitly approved.
4. Preserve typed schemas, identity, evidence provenance, uncertainty, partial results and
   route/termination reasons. A missing citation or failed tool call must not become success.
5. If an API field, stage ID, alias, callback body or catalog descriptor changes, treat that
   as a coordinated contract change; this refactor does not require Fastify changes.

Focused contract checks: `../tests/units/agent-server/http/test_openapi_contracts.py`, `../tests/units/agent-server/configuration/test_agent_catalog.py`,
`../tests/units/agent-server/pipeline/test_pipeline_ports.py`, `../tests/units/agent-server/configuration/test_usage_callbacks.py` and `../tests/units/agent-server/reporting/test_audits.py`.
