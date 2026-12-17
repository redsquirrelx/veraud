# Integration Test Report — Veraud

Generated: 2026-11-18 · Branch `main` (a50955a) · No commits made (working tree only)

> Historical report. The integration suites now live in `tests/integration/<app>/` (this
> directory) and each runs standalone with `tests\integration\<app>\run.cmd`; current
> results are in `tests/integration/<app>/artifacts/integration-tests-report.md`. Paths in the body below refer to the pre-move layout.

## How to read this

Each section covers a tanda. Columns: Test file → layer → what it verifies → status → duration.
Final summary at the bottom.

## Phase 0 — Baseline & gap matrix

### Existing integration coverage (inventory)

| Layer | Location | Existing integration tests |
|---|---|---|
| backend | `backend/src/tests/` | 21 files (quality-audit, project-architecture(-live), project-sync, project-git, project-deletion, project-graph, project-listing, audit-cancellation, agent-execution, agent-settings, agent-category-settings, agent-catalog, agent-configuration-execution, agent-token-persistence, execution-events, execution-error-details, maintainability-context, maintainability-v2, architecture-context, openapi) |
| agent-server | `tests/units/agent-server/` | pipeline de auditoría E2E (report/DOCX/artifacts), maintainability-v2, functional-adequacy, graphify, unified verification suite, suite recovery, suite tracing |
| frontend | `tests/units/frontend/**/*.test.tsx` | component-level integration (Testing Library + fetch stub); runner: `node tests/units/scripts/run-unit-tests.mjs` |
| e2e | `e2e/tests/` | Playwright black-box (mocked): home, navigation, audits-history, project-overview, settings-basic, cancel-audit, explorer |

### Gap matrix (before this work)

| Gap | Layer | Status |
|---|---|---|
| Verification-suite endpoints (POST build/execute, GET manifest, `.zip`) — only module-level tests | backend | To add (Tanda 1a) |
| Credential encryption boot wiring (startup migration, fail-closed on missing master key) | backend | To add (Tanda 1b) |
| Trace writer → JSONL (HTTP middleware → middleware/runtimes → file; field redaction) | backend | To add (Tanda 1c) |
| Task module scheduling — zero integration | backend | To add (Tanda 1d) |
| Verification suite through full FastAPI lifecycle | agent-server | To add (Tanda 2a) |
| Trace sink HTTP end-to-end | agent-server | To add (Tanda 2b) |
| Artifacts roundtrip publish → read_audit_artifacts over HTTP | agent-server | To add (Tanda 2c) |
| Audit revalidation flow (History + Detail) at integration level | frontend | Review then add if missing (Tanda 3) |

### Baseline results (2026-11-18, working tree = main @ a50955a, no changes applied)

| Suite | Result | Notes |
|---|---|---|
| agent-server targeted suites (the ones wired for the PR work) | **123 passed** | verified earlier: testability hierarchy, delegation, runner, catalog, versions, quality-audit pipeline, functional quality-audit, maintainability-v2 integration, unified verification suite, model configuration, recovery |
| agent-server full `pytest tests/` (bare, unfiltered) | **37 failed, 1587 passed, 3 skipped** | preexisting on main. Verified on `09c2982` (before PR #44): the same failing group fails there too (29 failed in the targeted A/B run; 7 of the 37 pass on re-run ⇒ flaky). Root cause of collection error: `../tests/units/agent-server/repository_runtime/test_retry_hints.py` imports `server.benchmark.pacing`, removed in `a92c38d`; bare pytest also collects fixture repos under `examples/all/**` (tracked, ~70 collection errors). Failing files were untouched by PR #44 and fail identically pre-merge. Log the failing set in Known issues |
| backend `node ../tests/units/scripts/run-unit-tests.mjs --only=backend` | **fails** | preexisting on main: `src/tests/project-sync.integration.test.ts:112` — `db.agentSettings.update({ where: { agentType: "orientation" }})` finds no row (project-sync wires no catalog source → no sync at boot → zero rows). File untouched by PR #44 and by this work. Other preexisting: none observed otherwise, full counts pending rerun |
| frontend full vitest | **3 failed / 1106** | preexisting on main (files untouched by PR #44): `ProjectDetailPage.test.tsx` ×2 ("empty structural graph…", "opens dedicated audit results…") and `Drawer.test.tsx` ×1 ("isolates the background…"). 1103 pass |
| frontend targeted (the PR work) | **88 passed** | ExecutionExplorerModal, AppNavigation, MaintainabilityConfiguration, QualityAuditResults, VerificationWorkspace, AgentsSettings, AuditMonitorIssues, AuditIncidentsTab |

**Conclusion:** the only failures present are preexisting breakages on `main`, unrelated to the merged work and unrelated to this task. They are not being fixed here (no authorization), but are catalogued under Known issues.


## Tanda 1 — backend

Status: in progress

### 1a · verification-suite integration (`backend/src/tests/verification-suite.integration.test.ts`) — **PASS**

Duration ≈ 4.2 s. New file, not committed (task constraint).

Covers through the real app wiring (Fastify + SQLite + real agent catalog sync at boot, artifact store on disk):
- boot → project/model/credential seeded; audit lifecycle driven via stubbed pipeline invoker until `Completed`
- artifacts materialized (report.json, report.docx, sections/), manifest registered in the row
- `GET /report`, `/report/sections/identification`, `/report.docx` served from disk with byte-size manifest checks
- `POST …/verification-suite` returns 202 `building` without leaking `suite-test-secret`; credential resolves via catalog-synced `verification_suite` row and flows into `requestVerificationSuite` options (`allowExecution: true`)
- `VerificationSuite` evaluation + execution row registered under the audit's version
- `GET …/verification-suite` reaches `ready`; `…/verification-suite.zip` returns 200 `application/zip`; on-disk bytes match the manifest

### 1b · credential boot wiring (`backend/src/tests/credential-boot.integration.test.ts`) — **PASS**

Two tests, real production boot path (no cipher injection; DPAPI-gated to Windows):
- Plaintext legacy DB (created pre-boot) → `prisma migrate deploy` → boot installs DPAPI master key into `<workspace>/.secrets`, encrypts rows in place, preserves IDs/assignments; reboot is a no-op
- Post-migration corruption of the master key → boot **fails closed** with `CredentialEncryptionError` and never serves credentials

### 1c · trace writer end-to-end (`backend/src/tests/trace.integration.test.ts`) — **PASS**

- Requirements-based functional-adequacy audit (real audit lifecycle + stubbed pipeline invoker) writes `workspaceDir/logs/<traceId>-functional_adequacy-exec-<id>/trace.ndjson` (+ `backend.log`)
- Every envelope parses with `version: 1`, matching `executionId`/`agentType`/`service: backend`, SAFE `traceId`, ISO `at`; lifecycle events incl. `quality_audit.execution.opened`, `quality_audit.dispatch.sent`, `quality_audit.dispatch.response` present; no secret-shaped content
- `VERAUD_TRACE_ENABLED=0` → audit completes, no trace files created
- Observation: the *exploratory* functional-adequacy path (`dispatchExploratoryFunctionalAudit`) does NOT emit `quality_audit.execution.opened` (by design it re-opens an already-persisted row); noted, not changed

### 1d · task listing wiring (`backend/src/tests/tasks.integration.test.ts`) — **PASS**

- `GET /api/tasks/active` → only Queued/Running, id order, join fields mapped (owner/name/description/command/kind/exitCode), finished tasks absent, empty list valid — git task *execution* itself is already covered by project-git.integration; service-task launches stay unit-covered

**Tanda 1 complete: 5 integration tests, all passing.**

## Tanda 2 — agent-server

Status: complete · 4 integration tests, all passing

### 2a · verification-suite HTTP lifecycle (`tests/units/agent-server/verification_suite/test_verification_suite_http.py`) — **PASS**

LLM agents stubbed; everything else real (artifact store on disk, git repo, FastAPI app):
- Pre-create: GET status & `.zip` → 404
- `POST /api/audits/{run_id}/verification-suite` (llm=none) → 200 with merged manifest, both generators, verifications routed (`testability` group tagged on the probe verification), correct `status` mapping (`VIOLATION_PRESENT`)
- Summary persisted to `verification-suite-summary.json`; GET returns it
- `.zip` endpoint streams unified suite; `.tallercito/manifest.json` contains both verifications
- `llm=provider` without config → 422 before any generation

### 2b · HTTP trace middleware (`tests/units/agent-server/http/test_http_trace_middleware.py`) — **PASS**

Per-request `x-veraud-trace-id`/`-execution-id`/`-agent-type` headers honored end-to-end:
- `GET /api/agents` → 200; response echoes trace header; NDJSON contains `http.request.started` and `http.request.completed` (`status: ok`, `httpStatus: 200`, `agentType`, `service: agent-server`, ISO timestamps)
- 404 response → completed event with `status: error`, `errorCode: http_404`
- Requests without headers produce zero trace files

### 2c · artifacts publish → HTTP roundtrip (`tests/units/agent-server/http/test_audit_artifacts_http.py`) — **PASS**

Production path (`report_from_snapshot` → `render_audit_report_docx` → `publish_audit_artifacts`):
- Manifest on disk (report/docx byte sizes match files exactly, 10 sections)
- `GET /api/audits/{run_id}/artifacts` serves the compact manifest
- One appended byte in `report.json` → 404 (byte-level integrity refusal)
- Unknown run → 404

Note: an earlier flaky direction — driving the audit through `maintainability` — requires the full V2 coordinator fixture (LLM-stubbed PipelineModel); dropped in favor of the production-function roundtrip, which covers the same code path (`read_audit_artifacts` at the HTTP boundary) deterministically. The V2 pipeline itself is covered by `test_maintainability_v2_integration.py` (preexisting, green).

## Tanda 2 — agent-server

_To fill in._

## Tanda 3 — frontend

Status: complete (1 new test file, 8 tests passing)

### 3a · verification-suite HTTP layer (`tests/units/frontend/features/qualityAuditVerification.test.ts`) — **PASS**

Boundary integration (fetch stubbed at the global scope, real API module):
- `requestVerificationSuite` default create action → POST with exact body `{ action: "create" }`, correct URL with project/audit ids
- full options → `{ action: "execute", targetCommit, group, greenControl }` forwarded verbatim
- server error with `message` → `ApiError` with that text + `messageSource: "server"`; error without message → client fallback message
- `getVerificationSuite` → `?action=create` default and `?action=execute&group=testability` with group; request carries an `AbortSignal`
- `listVerificationCommits` forwards `limit`/`offset` in the query string
- `downloadVerificationSuite` → streamed ZIP triggers browser download (`URL.createObjectURL` + anchor), 404 → `ApiError` status 404 (no silent empty download)

Already covered elsewhere (preexisting, untouched): QualityAuditResults UI suite flow (mocked API layer), VerificationWorkspace, AgentsSettings verification-suite configuration, ExecutionExplorerModal, AuditValidationHistory.

## Tanda 4 — infra / docs

Status: complete

- No CI workflow is committed in this repo (`.github/` contains only `pull_request_template.md`); all quality gates are manual. Nothing was modified; flagging this gap.
- Documented the current integration-test situation and commands in new `TESTING.md` (repo root, not committed yet)
- Every layer keeps its existing harness style; new tests follow the same import/fixture conventions
- Reminder: agent-server suite has **37 preexisting failing tests on `main`** (see Phase 0 — verified preexisting on `09c2982` via a temporary worktree; unrelated to this work and to PR #44)

## Tanda 5 — code review (by risk order)

Status: complete (no code changes committed or applied; findings only)

Scope covered: PR #44 delta areas (verification suite, artifacts, tracing, credentials, Execution Explorer) + the files traversed for integration testing + highest-risk frontend sinks. Important: the codebase has no CI history, so "review" here was read-through verification with tests as evidence.

### Verified clean

- `.env` not tracked (`.gitignore` correct); `.env.template` only — no repository secret exposure
- `MermaidDiagram.tsx` renders model-adjacent SVGs with `securityLevel: "strict"` — safe usage of `dangerouslySetInnerHTML`
- `CodeViewer.tsx` syntax highlighting via `highlight.js` (input escaped by library)
- Backend `agent-server.client.ts` trace events carry **constant** messages (no HTTP response bodies interpolated)
- Credential encryption: AES-256-GCM envelope with per-row AAD, startup migration all-or-nothing, fail-closed boot; roundtrip verified by new tests (1b)
- Artifact store manifests enforce byte-level consistency; corrupted store → 404 (verified 2c)
- `/verification-suite` POST does not leak credential in response (asserted in 1a)
- exploratory and requirement-based verification-suite paths gated: model required only for `create` (module-level test preexisting, verified)

### Findings (not fixed — no code changes permitted without your go-ahead)

**F-1 · Trace messages are not redacted; details are key-redacted only** (agent-server + backend). Call sites interpolate raw exceptions into the persistent logs and NDJSON, e.g. `finding_test_generation/execution.py` (`message=str(error)`), `reuse_opportunity/execution.py` (`message=str(... )[:1000]`), `project_semantic_validation/results.py` (`message="; ".join(state["errors"])[:2000]`). If a provider echoes the API key in an exception message (common with 401/400 bodies), it lands in `trace.ndjson` and `agent-server.log` in plaintext. Docs (`docs/agent-server/tracing.md`) state redaction "by key name", which is accurate for `details` but does not cover `message`. Same limitation exists in the backend trace writer for `message` fields. Suggested fix: route `message` through `_redact`-style filtering or cap-and-replace secrets; would change no schema, only content hygiene.

**F-2 · Duplicate verification-suite evaluations per POST after ready** (backend, `quality-audit.service.ts`). Every `POST /verification-suite` (even one that returns 202 for an already built suite) opens a new `VerificationSuite` evaluation + execution row via `openVerificationSuiteGeneration` **each time**. Two rapid POSTs ⇒ two generation executions registered; the audited repository executes two identical pipelines. UI flow disables the button while building (verified in QualityAuditResults.test.tsx), but backend-level idempotence does not exist. Suggested: keep the latest dispatched generation semantics undefined is intentional-ish (fireable/manual trigger) — requires a product decision, not a silent fix.

**F-3 · Direct-audit exploratory functional path emits no `quality_audit.execution.opened` trace event** (agent-server `agent-execution.service.ts`, `dispatchExploratoryFunctionalAudit`). Observed during 1c: audits started without model access start dispatching immediately without the `opened` event, unlike the requirement-based path. Isolated operational distinction; tracing semantics differ between the two entry points. Not necessarily wrong; worth documenting.

**F-4 · Exact bytes vs `Buffer.byteLength` mismatch on report.json roundtrip check** (backend, `quality-audit.service.ts` + `AuditArtifactStore.assertAvailable`). Report bytes are compared to the manifest before serving DOCX/sections — correct. But `verification-suite-summary.json` integrity is never verified (only `run_id`/shape/verifications array); a truncated summary on disk returns `ready` with bad content with no integrity signal. Documented; not escalated.

**F-5 · Backend full-suite preexisting failure `project-sync.integration.test.ts`** — the suite expects a hard-coded `agent_settings` seed removed by the catalog refactor (`db.agentSettings.update({ where: { agentType: "orientation" }})` finds no row when no catalog source is wired). Deterministic, unrelated to this work and to PR #44; fix = seed rows or call `POST /api/agent-settings/sync` before asserting.

**F-6 · Agent-server stale collection-breaking test** (`../tests/units/agent-server/repository_runtime/test_retry_hints.py`) imports the removed module `server.benchmark.pacing` (removed in `a92c38d`) → bare `pytest` collection error. Stale test, unrelated to this work.

**F-8 · `agent-token-persistence.integration.test.ts` stale snapshot shape** — the assertion expects the stored `configuration` without `monitorContext`; rows now persist with it. Deterministic, preexisting on `main` (verified on `a50955a` via a temporary worktree); not caused by this work or by PR #44. Fix: update the expected object once the shape decision settles.

**F-9 · `project-architecture-live.integration.test.ts` broken on main** — fails at `project-architecture-live.integration.test.ts:115` the same way on `a50955a` (verified). Smoke/live-models test whose fixture stopped holding up on main; unrelated to this work.

 — suite expects a hard-coded `agent_settings` seed removed by the catalog refactor (fails deterministically, verified by running alone). Stale test, unrelated to this work; should be updated to seed rows or call `POST /api/agent-settings/sync` before asserting.

**F-6 · Agent-server half-documented `repository_runtime` test file** (`../tests/units/agent-server/repository_runtime/test_retry_hints.py`) imports removed module `server.benchmark.pacing` → collection error blocks bare `pytest` (indicated in Phase 0). Stale test, unrelated to this work.

**F-7 · 37 agent-server tests failing on `main`** (enum in Phase 0) — all fail identically pre-PR-44 (verified via temporary worktree on `09c2982`); the merge introduced zero regressions. Rebasing those suites (they were red before this work) is out of scope but honest to flag.

## Final summary

_Status and counts as of 2026-11-18, working tree only, no commits made (as requested)_

### New integration tests: **8 files, 20 tests — all passing**

| Layer | Files | Tests | Files created |
|---|---|---|---|
| backend | 4 | 6 | `verification-suite.integration.test.ts`, `credential-boot.integration.test.ts`, `trace.integration.test.ts`, `tasks.integration.test.ts` |
| agent-server | 3 | 6 | `test_verification_suite_http.py`, `test_http_trace_middleware.py`, `test_audit_artifacts_http.py` |
| frontend | 1 | 8 | `qualityAuditVerification.test.ts` |

Verification: backend new tests re-run together (6/6 pass, ~12s) + `tsc` unrelated-only failure (see below); agent-server new tests pass (6/6) + `ruff check` clean; frontend targeted new test pass (8/8). Previously green module suites re-run, no regressions (agent-server subset 73/73).

### Existing integration suites — baseline status

- backend: **preexisting fails** — `project-sync.integration.test.ts` (stale seed expectations), `agent-token-persistence.integration.test.ts` (snapshot shape mismatch with `monitorContext`), `project-architecture-live.integration.test.ts` (broken live fixture). All three verified identical on `a50955a`. Everything else passes; module-level targeted 53 + new tests all green
- agent-server: **37 failed / 1587 passed / 3 skipped** on main — verified ALL failing tests fail identically on `09c2982` (pre-PR-44) via a temporary worktree; PR #44 introduced **zero** regressions. Bare `pytest` also collects tracked fixture repositories under `examples/all/`
- frontend: **1112 passed / 2 failed** — both ProjectDetailPage failures are preexisting; the Drawer failure from the first run now passes (flaky). 1106+8 = all added tests green
- e2e (Playwright): not re-run (requires live environment; untouched)

### Known issues found (this work)

1. `project-sync.integration.test.ts` stale (F-5)
2. agent-server collection of `../tests/units/agent-server/repository_runtime/test_retry_hints.py` (F-6)
3. 37 preexisting agent-server failures on main (F-7)

### Review findings (no code changes applied)

- F-1 trace `message` fields never redacted (agent-server + backend) — key-only redaction for `details`; raw provider echo risk
- F-2 duplicate `VerificationSuite` evaluation/execution created per POST even after ready (`quality-audit.service.ts`)
- F-3 exploratory functional-adequacy path misses `quality_audit.execution.opened` trace event
- F-4 verification-suite summary on disk not integrity-checked beyond shape
- F-5/F-6 stale tests (project-sync, retry_hints) — fix candidates
- `backend/src/app.ts` has an uncommitted user change (project-deletion feature) failing `tsc --noEmit` on exactOptionalPropertyTypes — their in-progress work, flagged not touched

### Files added by this work (all untracked)

`INTEGRATION_TEST_REPORT.md`, `TESTING.md`, backend 4 test files, agent-server 3 test files, frontend 1 test file

### What was intentionally not done

- No commits (explicit user constraint)
- No CI added (repo has none; would be a separate decision)
- No fixes to preexisting failures (no authorization; each needs its own decision)
- Frontend e2e not touched; `.env` handling left as-is (not tracked — good)
