# Functional adequacy

`agent.py` owns the direct four-node graph (`prepare → code_mapping → verify → build_results`).
`schemas.py` defines requirement, fragment, evidence and result contracts; `repository_adapter.py`
selects code fragments for snapshot-backed audits; `audit.py` publishes findings/evidence to
the shared Blackboard. Prompt files are local to this package.

Retrieval uses cached SentenceTransformer embeddings and `util.cos_sim`; verification is a
separate LLM step. Preserve retrieval top-k, deterministic ordering, the explicit `app.get`
hint, CPU offloading with `asyncio.to_thread`, and the insufficient-evidence fallback. A
similarity score does not itself establish functional compliance.

`FunctionalAdequacyConfig.verifier="deterministic"` replaces the LLM step with the explicit
rules in `deterministic_verifier.py` (acceptance terms as whole words outside test files, or
SBERT similarity thresholds). SBERT runs on CPU with a pinned revision, similarities are
rounded before ranking and ties break by fragment position, so the same input yields the same
bytes. The reproducible delivery command lives in `scripts/functional_adequacy/` (see the root
README).

`max_fragments` (default 500) bounds the 80-line fragments taken from the snapshot; raise it
through `functional_config` for large repositories so package code is not left out.

Both modes publish the same Blackboard shape for the shared report (`finding_details.py`):

| | Requirements mode | Exploratory mode |
|---|---|---|
| `Finding.severity` | `no_cumple`→`high`, `evidencia_insuficiente`→`medium`, `cumple`→`info` | `no_verificado`→`medium`, `probable`→`low`, `confirmado`→`info` |
| `details.validation_status` | `source_backed` only for `cumple` with published evidence | `source_backed` only for `confirmado` with published evidence |
| Mode payload | `details.functional_requirement` | `details.functional_finding` |

Common `details` keys: `quality_attribute`, `subcharacteristic`, `audit_mode`,
`functional_status`, `severity_basis` (EP-004 label: alta/media/baja/informativa),
`validation_status`, `documentary_references`, `limitations`. A noncompliance or partial
classification rests on missing evidence, which static analysis cannot prove, so it stays
`insufficient_evidence`.

Every evidence item carries `evidence_role` (`evidence_roles.py`), derived only from the cited
path: `test` for test files, `documentation` for `docs/`, `docs_src/`, `examples/`, `.md` and
`.rst`, and `implementation` otherwise. It appears in the agent output (`CodeEvidence`,
`EvidenceLocation`) and in the published `Evidence.details`, so the report can tell
implementation apart from behavior (tests) and usage examples. The deterministic verifier keeps
its rules: it ignores test fragments, as before, and still accepts documentation fragments. The
LLM prompt receives the role and is told that only `implementation` is enough for `cumple`.

## Known errors in the reference cases

The deterministic verifier misclassifies 2 of the 45 labeled requirements
(`expected/summary_metrics.json`). Both requirements were kept on purpose as hard cases,
and neither their ground-truth labels nor their acceptance terms were tuned to make them
pass: that would fit the rules to the dataset instead of measuring them.

| Requirement | Expected | Predicted | Cause |
|---|---|---|---|
| `REQ-FL-009` (Flask: serve static files from the `static` folder) | `implementado` | `parcial` (`evidencia_insuficiente`) | The only requirement in the dataset without `acceptance_terms`, so it falls back to SBERT similarity. The best fragment, `src/flask/blueprints.py:81-128` (`send_static_file`), scores 0.4084: above the partial threshold (0.3) but below the fulfilled threshold (0.5). Similarity alone does not prove compliance, which is why the verifier refuses to report `cumple`. |
| `REQ-ITS-009` (itsdangerous: sign JWS tokens and reject invalid headers) | `no_implementado` | `parcial` (`evidencia_insuficiente`) | 1 of 3 acceptance terms found: `BadHeader`, a leftover exception in `src/itsdangerous/exc.py:66`. JWS support was removed in 2.1.0 (`CHANGES.rst:37-45`); `JSONWebSignatureSerializer` and `alg` are absent. Term matching cannot tell a residual symbol from a partial implementation. |

Both errors come from static verification without an LLM: the first from a missing explicit
criterion, the second from term matching. Neither affects the deterministic guarantees, and
both reproduce byte for byte across runs.

## Known limitations of the exploratory mode

`evidence_role` made two limitations visible. Both are left unchanged in the reference outputs,
because fixing them would change the number of exploratory findings.

- **Routes and entry points in test files become capabilities.** Only symbol capabilities skip
  test files (`is_test_path` in `exploratory.py`). HTTP routes and entry points that the analyzer
  finds in `tests/` are evaluated like product code. In the reference outputs this gives 7092
  evidence items with role `test` in FastAPI (4263 of 6861 exploratory findings, 1421
  capabilities, 243 files) and 1539 in Flask (909 of 1140 findings, 303 capabilities, 28 files).
  Many of them are classified `confirmado` (3216 in FastAPI, 707 in Flask), so the exploratory
  counts for those two cases overstate the product's own capabilities.
- **`django/test/` is labeled `test`.** The path rule treats any `/test/` directory as tests, but
  `django/test/` is Django's test framework, shipped as product code. It affects one capability
  (3 findings, `probable`) in Django.

See [`../../../../docs/architecture.md`](../../../../docs/architecture.md) for ownership and
[`../../../../docs/contracts.md`](../../../../docs/contracts.md) for HTTP/workflow contracts.
Focused tests: `../tests/units/agent-server/pipeline/test_functional_adequacy.py`,
`../tests/units/agent-server/pipeline/test_functional_adequacy_repository_adapter.py`,
`../tests/units/agent-server/pipeline/test_functional_adequacy_integration.py`,
`../tests/units/agent-server/pipeline/test_functional_adequacy_pipeline.py` and
`../tests/units/agent-server/pipeline/test_functional_adequacy_deterministic.py`. See
[integration test documentation](../../../../../docs/agent-server/functional-adequacy-integration.md)
for the scenarios, execution command and verified result. End-to-end integration tests
(CLI and quality-audit orchestrator, no network or LLM) live in
`../tests/integration/agent-server/functional_adequacy/` and run with `make test-integration`.
The direct SBERT test may require cached weights; do not trigger a download implicitly.
