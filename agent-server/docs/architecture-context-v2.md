# Architecture Context V2

`architecture_context_v2` is a specialization of the documentary agent, not a
quality audit. It returns the same canonical `ArchitectureContextResult` as V1;
only exploration, context compaction and finalization change.

## Where it lives

- Package: `src/server/agents/architecture_context/v2/` (inside the authorized
  `architecture_context/` agent package).
- Direct agent: `ArchitectureContextV2Agent`, registered as
  `architecture_context_v2` in the agent registry.
- Runner: `run_architecture_context.py --workflow v2` (default remains `v1`).

## What changes

| Concern | V1 | V2 |
| --- | --- | --- |
| A retrieval task ends `limited`/`error` | The whole exploration stops after extraction | Recorded as a limitation; planning continues for unread sources |
| A read is stopped by a response/character allowance | Remaining sections are lost | `next_offset` is recorded and the read resumes in a later round |
| Oversized sections | Omitted silently from the catalog | Explicit `skipped_sections` visible to planning and coverage |
| Coverage request | Full catalog serialized for each of seven categories | Merged read intervals per document, status counts, and section aliases only for cited sections |
| Issues in a coverage request | Every issue repeated in all seven calls | Only that category's issues, plus counts of the others |
| Planning | Uses task slots when useful | Fills slots with distinct unread documents before repeating a source |
| Oversized coverage request | Category is abandoned | Optional metadata is dropped progressively; claims are only trimmed with an explicit omitted count |
| Unchanged category | Re-assessed every round | Assessment reused when its claims, issues and cited unresolved sections did not change |
| Extraction response format | `{"line_number": N, "text": ...}` per line | `[N, text]` per line |
| Response schema in prompt | Full Pydantic JSON schema | Provider-lean schema, omitted entirely when the provider enforces it natively |
| Claim reasoning | Unconstrained prose | One short sentence naming the explicit support |
| Batch size | Fixed at up to 12 sections | Derived from the output allowance (`(max_output_tokens - 600) / 500`; 32k default) |
| Truncated extraction response | Whole batch failed | Batch is split and each half retried |
| Failed section across rounds | Retried every round | At most two attempts, then the gap stays explicit |
| Invalid plan | Round 0 raises; later rounds get one correction | One correction always; individually valid tasks are salvaged from a rejected plan |
| Iteration ceiling | 3 | 100 (backstop only; natural stops end the run earlier) |
| Finalization | A malformed assessment aborts the node | Every assessment and item is diagnosed independently |

Termination is reached by an empty plan, a round with neither new assertions nor
newly processed sections, or the iteration backstop. Individual limits do not
terminate the run.

## Pending rationales

Every category left pending carries an explanation in `comments`:

- the model's own `rationale` when it assessed the category as insufficient;
- otherwise a deterministic reason (coverage not completed, claims rejected in
  finalization, evidence from partial sections, or no accepted claim remained).

## Verification

- Unit and white-box suites: `tests/units/agent-server/architecture/`.
- Offline workspace runs (scripted model, real git index and graph) over four
  repositories in `appdata/workspace`: all reached `complete` with 8-33 rounds;
  a repository with a `limited` retrieval continued to completion. On the same
  repository, V1 stopped after one round (`partial`, 58 claims) while V2
  completed nine rounds (104 claims) with the same scripted model.
- Real provider run (Gemini) on a three-document repository after compaction:
  coverage input fell from 32,058 to 18,309 tokens (-43%) and total usage from
  74,360 to 66,650 tokens, still ending `complete` with every section extracted.
- Measured prompt sizes on the real polleria state: one coverage request fell
  from ~47.5k to ~21.5k characters (-55%); an extraction batch payload fell 19%;
  the lean schema fell 12%.

A full-fidelity provider run on the polleria repository (99 documents) before and
after the recall changes, both with the same model and configuration:

| Measure | Before | After |
| --- | ---: | ---: |
| Accepted claims | 107 | **564** |
| Documentary issues | 6 | 34 |
| Sections completed / partial / failed | 96 / 2 / 128 | **224 / 2 / 0** |
| Rounds | 3 | 5 |
| Detail reviews | 2 | 12 |
| Coverage input tokens | 448 369 | 331 487 |
| Extraction input tokens | 382 569 | 297 349 |
| Total tokens | 1 050 515 | 1 017 617 |
| Final status | `partial` (plan rejected) | `partial` (two issues rejected) |

The after-run spent essentially the same tokens for 5.3x the claims and no failed
sections. The two remaining rejected issues cite document paths absent from the
trusted catalog; every section was extracted.

The two remaining efficiency changes (omitting the schema text when the
provider enforces structured output, and one-sentence claim reasoning) are
covered by unit tests for prompt construction; a live re-validation was blocked
by provider quota exhaustion (HTTP 429), so it is not claimed as measured.

