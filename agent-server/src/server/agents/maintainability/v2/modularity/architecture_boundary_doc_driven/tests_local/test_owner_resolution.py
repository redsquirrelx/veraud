"""Regression coverage for owner resolution on small and multi-project indexes."""

import json
from types import SimpleNamespace

from server.agents.architecture_context.schemas import KnowledgeClaim
from server.agents.maintainability.v2.modularity.architecture_boundary_doc_driven.owner_resolution import (
    expand_owners,
    ownership_batches,
)


def record(index, quote_size=100):
    claim = KnowledgeClaim.model_validate({
        "category": "constraints", "subject": f"Owner {index}",
        "statement": "The owner must not instantiate outbound adapters.",
        "related_subjects": [], "certainty": "explicit", "constraint": "prohibited",
        "section_ids": ["section"], "reasoning": "Explicit documentary requirement.",
        "evidence": [{"section_id": "section", "start_line": 1, "end_line": 1, "quote": "x" * quote_size}],
    })
    return SimpleNamespace(claim=claim, reason="Owner unresolved.", section_paths={"section": f"systems/project-{index % 7}/docs/rules.md"})


def snapshot(count, symbol_size=8):
    files = [SimpleNamespace(id=str(index), path=f"systems/project-{index % 7}/src/engine/components/component_{index % 5}/module_{index}.py")
             for index in range(count)]
    symbols = [SimpleNamespace(file_id=file.id, name="C" * symbol_size) for file in files]
    return SimpleNamespace(files=files, symbols=symbols)


def test_monorepo_claims_are_batched_without_repeated_descendant_lists():
    index = snapshot(255)
    records = {f"claim-{i}": record(i, 2500) for i in range(18)}
    batches, directories, omitted = ownership_batches(index, {file.id for file in index.files}, records, 50_000, lambda: None)
    assert not omitted
    assert len(batches) > 1
    keys = [key for batch in batches for key in batch["unmapped_claims"]]
    assert len(keys) == len(set(keys)) == len(records)
    assert set(keys) == set(records)
    for batch in batches:
        assert len(json.dumps(batch)) <= 50_000
        assert batch["indexed_files"]  # Full file/declaration detail fits.
        assert all(isinstance(count, int) for count in batch["indexed_directories"].values())
        for key, payload in batch["unmapped_claims"].items():
            assert payload["claim"] == records[key].claim.model_dump(mode="json")
            assert payload["section_paths"] == records[key].section_paths
    assert set(directories["systems"]) == {file.path for file in index.files}


def test_small_repository_retains_all_file_declarations_and_claims():
    index = snapshot(3)
    records = {"claim": record(1)}
    batches, _, omitted = ownership_batches(index, {file.id for file in index.files}, records, 50_000, lambda: None)
    assert not omitted and len(batches) == 1
    assert batches[0]["indexed_files"] == {file.path: ["C" * 8] for file in index.files}
    assert batches[0]["unmapped_claims"]["claim"]["claim"] == records["claim"].claim.model_dump(mode="json")
    assert set(batches[0]) == {"phase", "indexed_files", "indexed_directories", "unmapped_claims", "notice"}
    assert all(isinstance(paths, list) for paths in batches[0]["indexed_directories"].values())


def test_large_declarations_can_fall_back_to_indexed_directories():
    index = snapshot(3, symbol_size=10_000)
    batches, directories, omitted = ownership_batches(index, {file.id for file in index.files}, {"claim": record(0)}, 5000, lambda: None)
    assert not omitted and len(batches) == 1
    assert batches[0]["catalog_detail"] == "directories_only"
    assert batches[0]["indexed_files"] == {}
    assert set(batches[0]["indexed_directories"]) == set(directories)
    assert len(json.dumps(batches[0])) <= 5000


def test_oversized_whole_quote_stays_pending_not_truncated():
    index = snapshot(1)
    batches, _, omitted = ownership_batches(index, {"0"}, {"claim": record(0, 10_000)}, 5000, lambda: None)
    assert batches == []
    assert omitted == ["claim"]


def test_cancellation_checks_are_not_bypassed_by_batch_preparation():
    import pytest

    def cancelled():
        raise TimeoutError("cancelled")

    with pytest.raises(TimeoutError, match="cancelled"):
        ownership_batches(snapshot(1), {"0"}, {"claim": record(0)}, 5000, cancelled)


def test_expansion_preserves_distinct_indexed_owners_without_changing_model_schema():
    from server.agents.maintainability.v2.modularity.architecture_boundary_doc_driven.schemas import (
        DocumentaryOwnerMapping,
    )

    proposal = DocumentaryOwnerMapping(claim_id="claim", subject_paths=["src/red", "src/blue"],
        resource_paths=[], rationale="Documented peers.")
    directories = {"src/red": ["src/red/api.py", "src/red/state.py"], "src/blue": ["src/blue/api.py"]}
    result = expand_owners(proposal, directories)
    assert result.owner_groups == directories
    assert set(result.subject_paths) == {"src/red/api.py", "src/red/state.py", "src/blue/api.py"}
    assert proposal.subject_paths == ["src/red", "src/blue"]


def test_every_requested_owner_needs_mapping_or_explicit_abstention():
    import pytest

    from server.agents.maintainability.v2.modularity.architecture_boundary_doc_driven.execution import (
        BoundaryExecution,
    )
    from server.agents.maintainability.v2.modularity.architecture_boundary_doc_driven.schemas import (
        DocumentaryOwnerMappings,
    )

    host = SimpleNamespace(_planning_context={"unmapped_claims": {"one": {}, "two": {}},
        "indexed_files": {"src/one.py": []}})
    partial = DocumentaryOwnerMappings.model_validate({"mappings": [{"claim_id": "one",
        "subject_paths": ["src/one.py"], "resource_paths": [], "rationale": "Indexed owner."}]})
    with pytest.raises(ValueError, match="EVERY"):
        BoundaryExecution.prepare_structured_result(host, "plan_investigation", partial, {})
    explicit = DocumentaryOwnerMappings.model_validate(partial.model_dump() | {
        "unresolved": [{"claim_id": "two", "reason": "Two indexed owners are equally plausible."}]})
    assert BoundaryExecution.prepare_structured_result(host, "plan_investigation", explicit, {}) is explicit
    duplicate = DocumentaryOwnerMappings.model_validate(explicit.model_dump() | {
        "unresolved": [{"claim_id": "one", "reason": "Contradictory second decision."}]})
    with pytest.raises(ValueError, match="unique"):
        BoundaryExecution.prepare_structured_result(host, "plan_investigation", duplicate, {})
