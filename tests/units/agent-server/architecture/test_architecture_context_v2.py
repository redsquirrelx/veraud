"""V2 behavior: continuation past limits, bounded context and assessment reuse."""

import asyncio
import json
from types import SimpleNamespace
from typing import get_args

from server.agents.architecture_context.routing import (
    route_after_extraction as route_v1,
)
from server.agents.architecture_context.schemas import (
    CategoryAssessment,
    KnowledgeClaim,
    KnowledgeExtraction,
    KnowledgeIssue,
    RetrievalCategory,
    RetrievalPlan,
    RetrievalRecord,
)
from server.agents.architecture_context.v2.config import ArchitectureContextV2Config
from server.agents.architecture_context.v2.extraction import (
    _compact_sources,
    _native_structured,
    _prompt_v2,
    _select_claims,
    extract_knowledge,
)
from server.agents.architecture_context.v2.planning import plan_retrieval
from server.agents.architecture_context.v2.routing import (
    route_after_extraction,
    route_after_plan_v2,
)
from server.agents.architecture_context.v2.workflow import refresh_coverage
from server.services.document_indexing import DocumentRecord, DocumentSection


def document(path="architecture.md", line_count=1):
    return DocumentRecord(
        index_id="i", repository_id="r", commit="c", path=path,
        content_hash="h", line_count=line_count,
    )


def section(section_id="s1", content="The gateway routes requests."):
    line_count = max(1, len(content.splitlines()))
    return DocumentSection(
        **document(line_count=line_count).model_dump(),
        section_id=section_id, start_line=1, end_line=line_count,
        headings=(), content=content,
    )


def record(status):
    return RetrievalRecord.model_construct(status=status)


def test_routing_continues_after_a_limited_retrieval():
    state = {
        "coverage_assessment_status": "completed",
        "retrieval_round": 1,
        "pending_categories": ["components"],
        "retrieval_plan": SimpleNamespace(tasks=[1]),
        "retrieval_history": [record("ok"), record("limited")],
    }
    assert route_v1(state) == "__end__"
    assert route_after_extraction(state) == "plan_retrieval"


def test_routing_stops_when_a_round_adds_nothing():
    trace = []
    state = {
        "coverage_assessment_status": "completed",
        "retrieval_round": 2,
        "pending_categories": ["relationships"],
        "new_assertions_by_category": {"relationships": 0},
        "round_new_sections": 0,
    }
    assert route_after_extraction(state, trace=lambda *a, **k: trace.append(k)) == "__end__"
    assert trace[0]["reason"] == "no_progress"


def test_compact_sources_bounds_unretrieved_catalog():
    state = {
        "documents": [document("architecture.md")]
        + [document(f"doc{index}.md") for index in range(499)],
        "retrieved_sections": [section()],
    }
    payload, aliases = _compact_sources(
        state, {"s1": "completed"}, referenced={"s1"}, allowance=2_000
    )
    serialized = json.dumps(payload, ensure_ascii=False)
    assert len(serialized) <= 2_100
    assert aliases == {"s1": "s1"}
    assert payload["referenced_sections"] == {"s1": ["architecture.md", 1, 1]}
    assert payload["unretrieved_document_count"] == 499
    assert payload["unretrieved_paths_omitted"] > 0
    assert payload["documents"][0][0] == "architecture.md"


class OfflineModel:
    limits = SimpleNamespace(
        max_context_characters=100_000,
        maximize_claim_diversity=True,
        max_detail_reviews=0,
        reuse_unchanged_assessments=True,
        max_coverage_catalog_characters=16_000,
        max_coverage_issues=200,
    )
    output_limit = 4_000

    def __init__(self):
        self.schemas = []
        self.categories = []

    async def call(self, prompt, *, schema):
        self.schemas.append(schema)
        if schema is KnowledgeExtraction:
            return SimpleNamespace(content=json.dumps({"sections": [{
                "section_id": "s1",
                "claims": [{
                    "category": "components", "subject": "Gateway",
                    "statement": "Routes requests", "certainty": "explicit",
                    "reasoning": "Documented", "section_ids": ["s1"],
                    "evidence": [{
                        "section_id": "s1", "start_line": 1, "end_line": 1,
                    }],
                }],
                "issues": [],
            }]}))
        payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
        self.categories.append(payload["category"])
        return SimpleNamespace(content=json.dumps({
            "category": payload["category"],
            "sufficient": False,
            "rationale": "More contract detail is needed.",
        }))


def test_unchanged_coverage_is_reused_without_model_calls():
    state = {"retrieved_sections": [section()], "documents": [document()]}
    first_model = OfflineModel()
    first = asyncio.run(extract_knowledge(state, model=first_model))
    assert len(first["coverage_assessments"]) == 7
    assert first["coverage_reused"] == []

    second_model = OfflineModel()
    second = asyncio.run(extract_knowledge({**state, **first}, model=second_model))
    assert second["coverage_reused"] == list(get_args(RetrievalCategory))
    assert second_model.schemas == []


def test_oversized_coverage_context_degrades_instead_of_aborting():
    class Trimmed(OfflineModel):
        limits = SimpleNamespace(
            max_context_characters=12_000,
            maximize_claim_diversity=True,
            max_detail_reviews=0,
            reuse_unchanged_assessments=False,
            max_coverage_catalog_characters=100_000,
            max_coverage_issues=200,
        )

    state = {
        "documents": [document("architecture.md")]
        + [document(f"doc{index}.md") for index in range(600)],
        "retrieved_sections": [section()],
    }
    model = Trimmed()
    result = asyncio.run(extract_knowledge(state, model=model))
    assert result["coverage_assessment_status"] == "completed"
    assert len(result["coverage_assessments"]) == 7


def test_truncated_extraction_batch_is_split_not_failed():
    class Model:
        limits = SimpleNamespace(
            max_context_characters=100_000, maximize_claim_diversity=False
        )
        output_limit = 4_000

        def __init__(self):
            self.batch_sizes = []

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                sources = json.loads(prompt.split("Retrieved sections:\n", 1)[1])
                self.batch_sizes.append(len(sources))
                if len(sources) > 1:
                    raise ValueError("output_token_limit_reached")
                return SimpleNamespace(content=json.dumps({
                    "sections": [
                        {"section_id": item["section_id"], "claims": [], "issues": []}
                        for item in sources
                    ]
                }))
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"],
                "sufficient": False,
                "rationale": "Fixture remains incomplete.",
            }))

    model = Model()
    result = asyncio.run(extract_knowledge(
        {"retrieved_sections": [section("s1"), section("s2")]}, model=model
    ))
    assert model.batch_sizes[0] == 2
    assert 1 in model.batch_sizes
    assert result["extraction_section_status"] == {
        "s1": "completed",
        "s2": "completed",
    }


def test_schema_text_is_omitted_when_the_provider_enforces_it():
    native = SimpleNamespace(
        model=SimpleNamespace(with_structured_output=lambda schema, **kwargs: None)
    )
    assert _native_structured(native)
    prompt = _prompt_v2(
        "Instructions",
        CategoryAssessment,
        "Accumulated knowledge",
        {"category": "components"},
        "coverage_assessment",
        include_schema=False,
    )
    assert "contracts" not in {part.category for part in prompt.measurement.context}

    custom = SimpleNamespace(model=SimpleNamespace())
    assert not _native_structured(custom)
    fallback = _prompt_v2(
        "Instructions",
        CategoryAssessment,
        "Accumulated knowledge",
        {"category": "components"},
        "coverage_assessment",
    )
    assert "contracts" in {part.category for part in fallback.measurement.context}


def test_invalid_plan_keeps_its_individually_valid_tasks():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.prompts = []

        async def call(self, prompt, *, schema):
            self.prompts.append(str(prompt))
            return SimpleNamespace(content=json.dumps({"tasks": [
                {"category": "components", "operation": "read", "path": "a.md"},
                {"category": "components", "operation": "read", "path": "missing.md"},
            ]}))

    model = Model()
    result = asyncio.run(plan_retrieval(
        {
            "documents": [document("a.md")],
            "pending_categories": ["components"],
        },
        model=model,
    ))
    assert [(task.operation, task.path) for task in result["retrieval_plan"].tasks] == [
        ("read", "a.md")
    ]
    assert "context_stop_reason" not in result
    assert "Operations already used" in model.prompts[1]
    assert "Invalid tasks" in model.prompts[1]


def test_double_invalid_plan_falls_back_to_a_catalog_read():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            return SimpleNamespace(content=json.dumps({"tasks": [
                {"category": "components", "operation": "read", "path": "missing.md"},
            ]}))

    result = asyncio.run(plan_retrieval(
        {
            "documents": [document("a.md"), document("b.md")],
            "pending_categories": ["components"],
        },
        model=Model(),
    ))
    assert [(task.operation, task.path) for task in result["retrieval_plan"].tasks] == [
        ("read", "a.md")
    ]
    assert not result.get("planning_stopped")
    assert "context_stop_reason" not in result


def test_no_fallback_marks_planning_stopped_without_aborting():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            return SimpleNamespace(content=json.dumps({"tasks": [
                {"category": "components", "operation": "read", "path": "missing.md"},
            ]}))

    result = asyncio.run(plan_retrieval(
        {
            "documents": [document("architecture.md")],
            "retrieved_sections": [section()],
            "pending_categories": ["components"],
        },
        model=Model(),
    ))
    assert result["retrieval_plan"].tasks == []
    assert result["planning_stopped"] is True
    assert "context_stop_reason" not in result


def test_claim_cap_is_off_by_default():
    config = ArchitectureContextV2Config()
    assert config.max_claims_per_category is None
    assert config.max_output_tokens == 32_000


def test_batch_size_follows_the_output_allowance():
    from server.agents.architecture_context.v2.extraction import _sections_per_batch

    assert _sections_per_batch(4_000) == 6
    assert _sections_per_batch(32_000) == 12


def test_no_progress_route_refreshes_stale_pending_rationale():
    state = {
        "coverage_assessment_status": "completed",
        "retrieval_round": 2,
        "pending_categories": ["architectural_style"],
        "new_assertions_by_category": {"architectural_style": 0},
        "round_new_sections": 0,
        "coverage_reused": ["architectural_style"],
    }
    assert route_after_extraction(state) == "refresh_coverage"
    assert route_after_extraction({**state, "coverage_reused": []}) == "__end__"


def test_empty_plan_refreshes_stale_pending_rationale_before_closing():
    state = {
        "retrieval_plan": RetrievalPlan(tasks=[]),
        "pending_categories": ["components"],
        "coverage_reused": ["components"],
    }
    assert route_after_plan_v2(state) == "refresh_coverage"
    assert route_after_plan_v2({**state, "coverage_reused": []}) == "__end__"
    assert route_after_plan_v2({**state, "context_stop_reason": "planning_stopped"}) == "__end__"


def test_refresh_reassesses_only_reused_pending_categories():
    state = {"retrieved_sections": [section()], "documents": [document()]}
    first = asyncio.run(extract_knowledge(state, model=OfflineModel()))
    model = OfflineModel()
    refreshed = asyncio.run(refresh_coverage(
        {
            **state,
            **first,
            "pending_categories": list(get_args(RetrievalCategory)),
            "coverage_reused": ["components"],
        },
        model=model,
    ))
    assert model.categories == ["components"]
    assert refreshed["coverage_assessment_status"] == "completed"


def test_failed_coverage_keeps_previous_valid_assessments():
    class Sufficient(OfflineModel):
        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                return await super().call(prompt, schema=schema)
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"],
                "sufficient": payload["category"] == "components",
                "rationale": "Fixture rationale.",
            }))

    state = {"documents": [document()], "retrieved_sections": [section()]}
    first = asyncio.run(extract_knowledge(state, model=Sufficient()))
    assert "components" in first["covered_categories"]

    class Stopped(OfflineModel):
        gateway = SimpleNamespace(stopped=False)
        limits = SimpleNamespace(
            max_context_characters=100_000,
            maximize_claim_diversity=True,
            max_detail_reviews=0,
            reuse_unchanged_assessments=False,
            max_coverage_catalog_characters=16_000,
            max_coverage_issues=200,
        )

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                return await super().call(prompt, schema=schema)
            raise RuntimeError("provider unavailable")

    second = asyncio.run(extract_knowledge({**state, **first}, model=Stopped()))
    assert second["coverage_assessment_status"] == "failed"
    assert len(second["coverage_assessments"]) == 7
    assert "components" in second["covered_categories"]


def test_issue_with_unknown_document_reference_is_sanitized_not_rejected():
    from server.agents.architecture_context.v2.finalization import validate_and_finalize
    from server.services.document_indexing import IndexReference

    claim = KnowledgeClaim(
        category="components",
        subject="Gateway",
        statement="Routes requests",
        certainty="explicit",
        section_ids=["s1"],
        reasoning="Documented",
        evidence=[{
            "section_id": "s1",
            "start_line": 1,
            "end_line": 1,
            "quote": "The gateway routes requests.",
        }],
    )
    issue = KnowledgeIssue(
        category="components",
        kind="unknown",
        question="Which contract?",
        section_ids=["s1"],
        document_references=["architecture.md", "missing.md"],
    )
    state = {
        "document_index": IndexReference(index_id="i", repository_id="r", commit="c"),
        "documents": [document()],
        "retrieved_sections": [section()],
        "knowledge": [claim],
        "knowledge_issues": [issue],
        "extraction_section_status": {"s1": "completed"},
        "processed_section_ids": ["s1"],
        "coverage_assessment_status": "completed",
        "coverage_assessments": [
            CategoryAssessment(category=category, sufficient=True, rationale="Fixture")
            for category in get_args(RetrievalCategory)
        ],
        "covered_categories": ["components"],
        "pending_categories": [],
    }
    result = validate_and_finalize(state)["result"]
    assert len(result.knowledge_issues) == 1
    assert result.knowledge_issues[0].document_references == ["architecture.md"]
    assert result.validation_errors == []
    assert result.execution_status == "complete"
    assert any("discarded" in comment for comment in result.comments)


def test_claim_selection_is_stratified_by_document():
    claims = [
        KnowledgeClaim(
            category="components",
            subject=f"Subject {index}",
            statement=f"Statement {index}",
            certainty="explicit",
            section_ids=[f"s{index}"],
            reasoning="Fixture",
            evidence=[{"section_id": f"s{index}", "start_line": 1, "end_line": 1}],
        )
        for index in range(10)
    ]
    paths = {f"s{index}": ("alpha.md" if index < 5 else "beta.md") for index in range(10)}
    selected, omitted = _select_claims(claims, 4, paths, {})
    assert len(selected) == 4
    assert omitted == 6
    assert {paths[item.evidence[0].section_id] for item in selected} == {
        "alpha.md",
        "beta.md",
    }


def test_claim_cap_bounds_coverage_view_but_keeps_retained_knowledge():
    class Model:
        limits = SimpleNamespace(
            max_context_characters=100_000,
            maximize_claim_diversity=True,
            max_detail_reviews=0,
            reuse_unchanged_assessments=False,
            max_coverage_catalog_characters=16_000,
            max_coverage_issues=200,
            max_claims_per_category=8,
        )
        output_limit = 4_000

        def __init__(self):
            self.payloads = []

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                sources = json.loads(prompt.split("Retrieved sections:\n", 1)[1])
                return SimpleNamespace(content=json.dumps({
                    "sections": [
                        {
                            "section_id": item["section_id"],
                            "claims": [
                                {
                                    "category": "components",
                                    "subject": f"Subject {number}",
                                    "statement": f"Fact {number} of {item['section_id']}",
                                    "certainty": "explicit",
                                    "reasoning": "Fixture",
                                    "section_ids": [item["section_id"]],
                                    "evidence": [{
                                        "section_id": item["section_id"],
                                        "start_line": 1,
                                        "end_line": 1,
                                    }],
                                }
                                for number in range(3)
                            ],
                            "issues": [],
                        }
                        for item in sources
                    ]
                }))
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            self.payloads.append(payload)
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"],
                "sufficient": False,
                "rationale": "Fixture remains incomplete.",
            }))

    model = Model()
    state = {
        "documents": [document()],
        "retrieved_sections": [
            section(f"s{index}", content="line one\nline two\nline three\n")
            for index in range(3)
        ],
        "knowledge_issues": [
            KnowledgeIssue(
                category="relationships",
                kind="unknown",
                question="Which flow?",
                section_ids=["s0"],
            )
        ],
    }
    result = asyncio.run(extract_knowledge(state, model=model))
    assert len(result["knowledge"]) == 9
    components = next(item for item in model.payloads if item["category"] == "components")
    assert len(components["claims"]) == 8
    assert components["claims_total"] == 9
    assert components["claims_omitted"] == 1
    assert "claim_selection_note" in components
    assert components["issues"] == []
    assert components["other_issues_by_category"] == {"relationships": 1}
