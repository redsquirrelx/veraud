# Documentary ownership and investigation recovery

## Scope

Only this investigator's source, prompts and local tests were changed. The graph
remains `START -> plan_investigation -> investigate <-> tools -> synthesis -> finalize -> END`.
Finalization remains deterministic. No oracle is supplied to the investigator,
and no accepted/rejected verdict was added to findings. No other agent, shared
runtime, runner, model configuration or formal benchmark metric was changed.

## Corrections

- Exact documented directory components can establish their unique indexed
  basename as a documentary label; folder conventions alone cannot.
- Sentence-final punctuation no longer prevents label/destination matches.
  Dots within filenames and qualified modules are preserved in membership clauses.
  Empty labels are excluded.
- Additional explicit independence/construction/encapsulation wording is recognized.
- An optional, accounted model request within planning resolves unresolved
  normative claims to supplied indexed files/directories. Canonical claims and
  documentary provenance are unchanged. Associations retain `mapping_basis=inferred`,
  a rationale and provisional applicability. Unknown paths/claims are rejected;
  directories expand only to their indexed descendants. Permissions and exceptions
  do not establish these inferred obligations. Context omissions stay pending.
- Mixed dependency statements distinguish permitted resources from resources in
  the restrictive clause. Model-proposed consumer/resource scopes stay distinct.
- Planning no longer suggests stopping at 10–12 tasks or preferring cheap probes.
  Existing configured task, context and resource bounds still apply.
- Compact citation repair remains available. Invalid semantic decisions, statuses
  and tool turns can use the existing retry allowance for a full corrected turn,
  retaining source and validation requirements. The host does not manufacture
  candidates or change the model's narrative/verdict to make validation pass.
- Investigation instructions distinguish actual construction from an injected
  concrete-typed parameter, and missing documentation from established permission.

## Offline verification of final working changes

163 targeted tests passed: this package's `tests_local/` plus
`tests/test_architecture_boundary_doc_driven_{input,planning,investigation,synthesis,tokens,verification}.py`.
Run from `agent-server/` with `PYTHONPATH=src;tests`.

`uv run ruff check src/server/agents/maintainability/v2/modularity/architecture_boundary_doc_driven`
passed.

Local ranking fixtures were corrected in two places: the restricted resource
must actually appear in the statement, and a diversification test checks coverage
rather than arbitrary ordering of equally ranked tasks.

## Real provider executions (intermediate revisions, not final-code certification)

All use the real `dummy` entry and `--max-output-tokens 32000`. Raw logs and JSON
were preserved; unsuccessful/intermediate executions are not hidden.

Artifacts relative to `agent-server/`:

- `evaluation/boundary_fix_20261130_223636/`: initial changes, agroledger produced
  zero findings; the shoplab context runner found zero committed documents.
- `evaluation/boundary_fix_semantic_20261130_224256/`: subsequent semantic-resolution
  attempt and shoplab context extraction. Agroledger mapping responses failed
  validation; shoplab completed with seven findings. These are exploratory runs,
  not formal benchmark scores.
- `evaluation/boundary_fix_validation_20261130_225652/`: later executions summarized
  below, with command, context hash, termination reason and timing in `register.json`.

The original shoplab example has no tracked documents in its Git scope. Its
evaluation used `boundary_fix_semantic_20261130_224256/shoplab-snapshot`, a separate
Git snapshot of the unchanged example. `snapshot-provenance.json` records byte
equality and SHA-256 for copied files. Its oracle remains outside the snapshot.
Agroledger and the holdout examples use their existing contexts unchanged.

### Semantic assessment of the last completed executions

These decisions compare actual finding mechanisms and cited code, not merely
path overlap or the lexical scorer. The final recovery/prompt adjustments were
made AFTER these executions; quota prevented a final-version provider rerun.

| Repository | Expected structural defects | TP | FP | FN | Real out-of-oracle |
|---|---:|---:|---:|---:|---:|
| agroledger | 3 | 2 | 1 | 1 | 0 |
| shoplab-ecommerce | 12 | 6 | 0 | 6 | 1 |

Agroledger correspondence:

| Finding ID | Decision | Evidence / reason |
|---|---|---|
| `candidate:domain_infrastructure_import` | TP `AG-ABN01` | `domain/settlement.py` imports and constructs `RegionalTaxClient`. |
| `candidate:d8a2bc4e772f9103c80e1a0b` | TP `AG-ABN03` | `infrastructure/export_adapter.py` imports `presentation.templates.report_header`. |
| `candidate:4e92a2a7cf7b5247833a69a3` | FP | Its description claims local instantiation in `PumpMaintenance`, but `__init__(self, queue: MemoryRepairQueue)` receives the object. Do not substitute the separate `tickets.append` defect, which this finding does not identify. |

`AG-ABN02` remains FN: the expected local `SqlBatchStore()` construction is in
`application/dispatch.py`, not maintenance. The associated investigation was
inconclusive after validation errors.

Shoplab correspondence:

| Finding ID | Decision | Evidence / reason |
|---|---|---|
| `candidate:cyclic_dependency_orders_inventory` | TP `SL-A04` | Both import directions between orders and inventory are identified. |
| `candidate:admin_catalog_direct_infrastructure_usage` | TP `SL-A08`, narrative caveat | Justification explicitly identifies reading private `_products` in `admin_catalog.py`. This is the oracle mechanism, despite the broader composition-root framing. Do not interpret the summary's unsupported construction language as proven. |
| `candidate:inventory_audit_to_presentation` | TP `SL-I01` | Infrastructure imports/calls presentation-owned `format_stock_audit`. |
| `candidate:infrastructure_instantiation_violation` | TP `SL-A06` | `discount_preview.py` constructs `MemoryPromotionCatalog`. |
| `candidate:e8fcdece2790ccb6705184e:1` | TP `SL-A02` | Application checkout constructs `ConsoleNotifier`. |
| `candidate:1` | Real out-of-oracle | `ProviderCheckout.__init__` constructs `ProviderPaymentAdapter`. This is not the same mechanism as the oracle's provider-protocol-leak defect. |
| `boundary-candidate:6c3e469084d68c4b7c964a72` | TP `SL-A07` | Infrastructure imports/calls presentation-owned `render_receipt`. |

Remaining shoplab FN: `SL-A01`, `SL-A03`, `SL-A05`, `SL-P02`, `SL-C02`, `SL-UI01`.
Several selected investigations remained inconclusive after schema/citation
errors; some expected interactions were not selected. `investigations_completed`
means the bounded plan ended, not that all investigations were conclusive.

### Generalization checks

Aquaflow and orbitalink were attempted using their original saved contexts.
Both ended with `provider_daily_quota_exhausted`. They are **degraded and unscored**;
their zero findings do not establish zero recall or absence of false positives.

## Outstanding acceptance criteria

The requested complete recovery (12/12 shoplab, 3/3 agroledger) is NOT established.
Rerun the final working changes with the same fixed contexts after provider quota
is restored, compare semantic correspondences and controls, and complete the
aquaflow/orbitalink holdout validation before claiming generalized improvement.

## Subsequent recovery fixes and real 32k validation

### Effective output-cap correction

The earlier commands requested 32000, but the unchanged direct runner clamps the
agent cap to `dummy.model.max_tokens=4000`. Those historical runs were therefore
**4k effective**, not 32k. Do not attribute their findings to a 32k execution.

The new executions use a recorded `python -c` wrapper: `runpy` loads the existing
runner and its configuration loader returns a copy of the dummy model settings
with `max_tokens=32000`. No configuration/runner file is edited. Provider, model,
temperature and credentials remain unchanged. Logs contain `EFFECTIVE_DUMMY` and
`output_allowance=32000`; the full wrapper is retained in each register command.

### Additional source corrections (same package only)

- Missing model-named indexed source is requested deterministically through the
  existing tools node. No rejected candidate is published by this recovery.
  Unindexed/disallowed paths are not queried, and citations are validated again.
- Partially cited assessments can complete links to explicitly named, already
  delivered source, but source-free assessments never receive evidence from the
  host. Assessment status and reasoning are unchanged.
- Documentary link mismatches receive full-turn semantic correction rather than
  a citation-only patch. Contradicted assessments need not force publication of
  candidates; published documentary candidates still require valid source-backed
  contradicted links. Removing all links cannot bypass this check.
- Structural direction/component probes receive applicable construction rules,
  not just dependency rules. Construction rules no longer promote ordinary
  internal value imports as restricted-resource interactions.

Final offline verification: **168 targeted tests passed**, Ruff passed.
Graph topology, deterministic finalization and conservative lossless candidate
consolidation remain unchanged. Semantic duplicates can still be emitted; do not
count them as extra true positives.

### Preserved executions

- `evaluation/boundary_recovery_32k_20261130_232317/`: first effective-32k
  intermediate attempt, six agroledger findings; domain investigation still failed
  validation. This unsuccessful recovery attempt is retained.
- `evaluation/boundary_recovery_validation_20261130_232737/`: intermediate
  revision, agroledger recovered all three expected defects with duplicate output;
  shoplab remained incomplete. Not substituted for the final execution below.
- `evaluation/boundary_recovery_final_20261130_233417/`: final source revision,
  source hashes, complete commands, context hashes, logs and outputs.
- `evaluation/boundary_recovery_holdout_20261130_233826/`: unchanged final source
  on aquaflow/orbitalink with their original saved contexts.

All four final executions ended `investigations_completed`. That does not imply
every selected investigation was conclusive or the audit was exhaustive.

| Repo | Raw findings | Unique oracle TP | FP | FN | Duplicate findings | Real out-of-oracle findings |
|---|---:|---:|---:|---:|---:|---:|
| agroledger | 8 | 3 | 0 | 0 | 2 | 3 |
| shoplab-ecommerce | 11 | 8 | 1 | 4 | 1 | 1 |
| aquaflow-01 | 5 | 5 | 0 | 5 | 0 | 0 |
| orbitalink-01 | 7 | 7 | 0 | 3 | 0 | 0 |

These are single-run semantic/code reviews, not formal metrics regenerated by
the lexical scorer, and not a promise of repeatability or exhaustive detection.

#### Agroledger final correspondences

- `candidate:d2f5edff58a4f106c4443ce8_1` -> `AG-ABN01`: actual
  `RegionalTaxClient` import/construction in domain settlement.
- `candidate:domain_infrastructure_dependency_violation` duplicates `AG-ABN01`.
- `candidate:d8a29e7105fb5a6c11b0e3f2` -> `AG-ABN03`: export adapter
  imports/uses presentation `report_header`.
- `boundary-candidate:b28e2f70df50d24f92eaf65a` duplicates `AG-ABN03`.
- `candidate:1` -> `AG-ABN02`: `WarehouseDispatch` defaults to `SqlBatchStore()`.
- Other findings identify direct HTTP access in application weather code and
  concrete infrastructure dependencies in traceability/maintenance. These are
  supported by code and port-based project rules but are not the three oracle
  mechanisms. In particular, do not turn maintenance into a construction TP or
  substitute its separate internal-list-access defect.

#### Shoplab final correspondences

- `candidate:cyclic_dependency_orders_inventory` -> `SL-A04`;
  `candidate:circular_dependency_orders_inventory` is its duplicate.
- `violation:domain_infrastructure_coupling` -> `SL-A01`.
- `candidate:inventory_audit_to_presentation` -> `SL-I01`.
- `candidate:527184711314227393246271` -> `SL-A06`.
- `candidate:domain_infrastructure_violation` -> `SL-A05`.
- `candidate:1` -> `SL-A07`.
- `boundary-candidate:cd5a8714f0d380e401695d69` -> `SL-A02`.
- `violation:infrastructure_dependency_in_application` -> `SL-C02`.
- `candidate:direct-infrastructure-dependency` is FP: it alleges that importing
  and accepting `MemoryProductCatalog` establishes a forbidden presentation
  dependency/composition-root bypass, without identifying the private `_products`
  access. The documented composition rule does not itself prohibit receiving a
  parameter. Do not match this to `SL-A08` merely because the path is the same.
- `boundary-candidate:b27b8fd2f6af1221b4bc2327` is real out-of-oracle:
  construction of `ProviderPaymentAdapter`, not the separate provider-format leak.
- Remaining FN: `SL-A03`, `SL-A08`, `SL-P02`, `SL-UI01`.

#### Holdout correspondences

Aquaflow findings identify `AQU-AB-10` (constructed notifier), `08` (console-owned
memory store), `01` (domain telemetry adapter), `07` (infrastructure uses
presentation rendering), `05` (application constructs payment processor).
FN: `AQU-AB-02`, `03`, `04`, `06`, `09`.

Orbitalink findings identify `ORB-AB-03` (domain uses presentation formatter),
`07` (telemetry adapter uses presentation rendering), `06` (application reads
private `_assets`), `05` (constructed payment processor), `04` (constructed fixed
store), `09` (application uses presentation receipt), `10` (constructed notifier).
FN: `ORB-AB-01`, `02`, `08`.

Each match was checked against the oracle mechanism and actual source, not just
its filename. Neither holdout finding set flags the public-port `AssetQuery` or
authorized bootstrap composition controls. This is encouraging transfer evidence,
not proof that no overfitting or false positives can occur on other repositories.

### Remaining work

Shoplab is **not** at 12/12: private-state access and dashboard composition need
further investigation/coverage work. The generic receiving-vs-constructing error,
duplicate emission and some inconclusive investigations also remain. No source
names, expected IDs or oracle contents were added to runtime rules or prompts.

## Monorepo catalog overflow correction (2026-12-01)

The civicmesh reproduction used the direct runner's exact accessible index:
255 eligible files, 72 directories. The former ownership catalog occupied
98,782 serialized characters before a single claim, against a 50,000-character
ownership-context allowance. Repeated descendant lists accounted for 73,096
characters. Every unresolved claim was consequently removed, and no semantic
ownership call was made. This was a scaling defect of the enrichment code, not
provider quota or the output-token cap.

`owner_resolution.py` now builds bounded batches with compact directory counts;
full descendants remain on the host for exact expansion. Canonical claims and
quotes are never truncated. Large declaration catalogs can fall back to exact
indexed directories; claims too large even for that remain explicitly pending.
Existing model accounting, deadlines, graph and validation are unchanged.

Crucially, if the complete original small-repository payload fits, the helper
returns its prior shape/content, including complete descendant lists and the
same notice. The extra monorepo guidance is applied only to compact batches.
This protects successful small-project inputs instead of changing every run's
prompt as a side effect of fixing an overflow case.

Exact offline reproduction of final batch preparation:

| Repo | Mode | Batch sizes (characters) | Eligible unresolved claims | Sent | Omitted |
|---|---|---|---:|---:|---:|
| civicmesh | Compact | 49,454; 32,444 | 21 | 21 | 0 |
| agroledger | Original payload retained | 13,793 | 6 | 6 | 0 |
| shoplab | Original payload retained | 23,771 | 7 | 7 | 0 |

Verification: **173 tests passed**, Ruff passed, `git diff --check` passed.
Added tests cover large multi-project catalogs, whole-claim batching, original
small-project payload shape, directory fallback, oversized quotations and
cancellation. No other agent, runner or model configuration file was changed.

### Real executions and outstanding quality issues

Artifacts: `evaluation/boundary_owner_batches_20261201_000459/` (intermediate
compact-all variant) and `evaluation/boundary_owner_batches_final_20261201_001327/`
(final original-payload fast path). Both preserve commands, context hashes,
source hashes, raw outputs and logs. All runs use dummy with the previously
documented in-memory 32k override; original context JSON files are unchanged.

Final-run results, not selected best runs:

| Repo | Raw findings | TP | FP | FN | Duplicates | Real out-of-oracle |
|---|---:|---:|---:|---:|---:|---:|
| civicmesh | 2 | 1 | 1 | 11 | 0 | 0 |
| agroledger | 6 | 3 | 0 | 0 | 2 | 1 |
| shoplab | 6 | 4 | 1 | 8 | 1 | 0 |

- Civicmesh: `candidate:1` is `SL-A01`. `candidate:cycle_inventory_api` is FP:
  it applies the feature-package acyclicity rule to ordinary inventory API
  re-export wiring (`api.py` imports the local `_store`; `__init__.py` exports
  API functions). It is not the orders/inventory cycle `SL-A04`, whose actual
  investigation was inconclusive after validation errors. `mapped` improved
  from 8 to 20, but this is not improved detection quality.
- Agroledger: `candidate:1`, `candidate:domain_infrastructure_dependency` and
  `candidate:ag-ar-03-violation` identify `AG-ABN02`, `AG-ABN01`, `AG-ABN03`.
  The two later domain/export findings are duplicates. The `BatchSettlement`
  default `ProcessorGateway()` construction is a real distinct out-of-oracle
  mechanism, not a replacement for another expected defect.
- Shoplab: `candidate:cyclic_dependency_orders_inventory`,
  `candidate:5882658237aa1a2e943f8d0a`,
  `candidate:domain_infrastructure_dependency_violation` and `candidate:1`
  identify `SL-A04`, `SL-A01`, `SL-A05`, `SL-A02`.
  `cycle_orders_inventory` duplicates `SL-A04`.
  `candidate:dcd27743-1` is the previously documented unsupported presentation
  import/composition-root allegation, not the private-state-access `SL-A08`.
  Other expected mechanisms stayed inconclusive or unselected.

Agroledger retained 3/3. The latest shoplab run is **worse than the earlier 8/12**,
despite preserving the ownership input for this small repository. A single
stochastic execution cannot establish whether this is pure model variability;
do not claim stable non-regression. Civicmesh's catalog omission is fixed, but
owner ambiguity, monorepo selection, inappropriate cycle applicability and
investigation validation failures remain. These results do not justify claiming
the requested quality improvement is complete.
