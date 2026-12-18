# Controlled extraction evaluation

This evaluation does not change the production agent, provider configuration,
retrieval policy, prompts, or persisted historical results.

## Fixed inputs and execution

`tests/fixtures/architecture_context_extraction_sample.json` defines eight original
sections and 28 expected facts covering all seven categories. Source commit,
section hashes and original line ranges must match before evaluation. The sample
includes layers, ADR rationale, a port-contract table, workflow inputs and defaults,
and runtime collaborations. It is intentionally small and not an exhaustive corpus.

From the repository root:

```powershell
uv run --directory agent-server python ../scripts/evaluate-architecture-context-extraction.py --source-result <diagnostic-result.json> --output <new-directory>
```

Without `--real`, this only checks sources and inspects existing claims. Additional
diagnostic results can be supplied with repeated `--inspect-result` options.
Output directories must be new; historical evidence is not overwritten.

Add `--real --repetitions 2` to compare, in alternating order:

1. Batches of up to 12 sections without detail reviews.
2. Batches of up to 12 with the current maximum of two detail reviews.
3. Batches of up to 4 without detail reviews.

Only extraction calls reach the real provider. Coverage responses are explicitly
offline stubs and are **not** measured or reported as real category coverage.
The existing extractor, schema, evidence validation, retries, token accounting and
provider pacing are reused. Batch-size overrides exist only in the experiment
process and are restored after each case. Production files are never edited.

Artifacts retain the manifest, exact sample, individual claims, token usage,
provider attempts, elapsed time, section status and per-fact matches/misses.
Provider failures remain failures and stop further submissions after shared
recovery is exhausted.

## Interpretation

The automatic score requires statement/subject terms and a correct citation to
the expected original line, including exact reconstructed source text. Duplicate
claims do not multiply fact matches. It separates information found in another
category from absent retrieval and absent lexical matches in processed sources.

This is a conservative **candidate-match** score, not semantic recall or precision.
Paraphrases and equivalent evidence elsewhere can be missed. Citation correctness
alone does not establish semantic faithfulness. Inspect claim text and evidence
before interpreting apparent omissions or comparing quality. Counts of extra
claims can also include useful facts outside the 28 annotated facts.

## Observed experiment: 2026-11-29

Artifact identifier: `archctx-fixed-extraction-20261129-124857`.
All six cases completed extraction with no stop reason.

| Variant | Real calls per repetition | Accepted claims | Candidate matches / 28 | Output tokens |
| --- | --- | --- | --- | --- |
| Without reviews, batch 12 | 1 / 1 | 14 / 14 | 12 / 12 | 4,436 / 4,451 |
| Current reviews, batch 12 | 2 / 2 | 23 / 24 | 13 / 15 | 6,864 / 7,180 |
| Without reviews, batch 4 | 2 / 2 | 23 / 28 | 20 / 21 | 6,238 / 6,752 |

Elapsed times were respectively 42.7/10.8, 24.8/19.1 and 35.3/50.6 seconds;
503 retries occurred, so these timings do not establish a latency ranking.

Review of the saved claim texts supports these narrower conclusions:

- The large-batch initial extraction retained a read-only guarantee for
  `SampleCatalog`, but omitted its explicit methods and most other port operations.
- The smaller-batch cases retained method details for all seven table ports.
- Detail reviews added substitution and ownership guarantees, including facts not
  annotated in this sample. The modest candidate-score gain does not imply those
  additional claims are useless.
- Smaller batches still summarized ride and settlement collaborations too broadly,
  losing intermediate participants or exact operations. They did not solve all
  relationship-detail omissions.
- Some valid composition-role paraphrases were missed by the lexical matcher.
  Conversely, a domain-independence description was strengthened into a normative
  obligation in an extracted claim. The scorer does not establish semantic quality.

The evidence favors testing **structure-aware batching of dense tables** next,
not globally lowering batch size or increasing rounds. A wider sample, preserved
runtime-flow detail, semantic faithfulness and full-run costs must be checked
before changing the production defaults. The established agent remains unchanged.
