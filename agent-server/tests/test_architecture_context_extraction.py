"""Deterministic evidence checks and extraction state transitions."""

import asyncio
import json
from copy import deepcopy
from functools import partial
from types import SimpleNamespace
from typing import get_args

import pytest
from langgraph.graph import END, START, StateGraph

from server.agents.architecture_context import extract_knowledge
from server.agents.architecture_context.extraction import (
    _section_payload,
    _validate_section,
)
from server.agents.architecture_context.routing import route_after_extraction
from server.agents.architecture_context.schemas import (
    KnowledgeClaim,
    KnowledgeExtraction,
    KnowledgeIssue,
    RetrievalCategory,
)
from server.services.document_indexing import DocumentRecord, DocumentSection


def section(section_id="s1", content="The gateway routes requests."):
    line_count = max(1, len(content.splitlines()))
    return DocumentSection(
        index_id="i", repository_id="r", commit="c", path="architecture.md",
        content_hash="h", line_count=line_count, section_id=section_id,
        start_line=1, end_line=line_count, headings=(), content=content,
    )


def claim(quote, subject):
    return {
            "category": "components", "subject": subject,
            "statement": f"{subject} routes requests", "related_subjects": [],
            "certainty": "explicit", "section_ids": ["s1"],
            "reasoning": "Documented", "constraint": "unspecified",
            "evidence": [{
                "section_id": "s1", "start_line": 99 if quote == "fabricated" else 1,
                "end_line": 99 if quote == "fabricated" else 1,
            }],
         }


def coverage_sources(context):
    """Decode both prompt formats so provenance assertions remain equally strict."""
    sources = context["documentary_sources"]
    if context["category"] != "relationships":
        return sources, context["section_processing"]
    documents = [{
        "path": path, "line_count": line_count,
        "retrieved_sections": [dict(zip(
            ("section_id", "start_line", "end_line", "processing_status"), item, strict=True,
        )) for item in sections],
    } for path, line_count, sections in sources["documents"]]
    statuses = dict(sources["other_section_processing"])
    statuses.update({
        section["section_id"]: section["processing_status"]
        for document in documents for section in document["retrieved_sections"]
    })
    return {
        "catalog_available": sources["catalog_available"], "documents": documents,
        "unretrieved_document_paths": [item["path"] for item in documents if not item["retrieved_sections"]],
    }, statuses


def test_empty_section_is_processed_and_coverage_is_assessed_once():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.schemas = []

        async def call(self, prompt, *, schema):
            self.schemas.append(schema)
            if schema is KnowledgeExtraction:
                value = {"sections": [{"section_id": "s1", "claims": [], "issues": []}]}
            else:
                value = {"categories": [
                    {"category": category, "sufficient": False, "rationale": "Insufficient evidence"}
                    for category in get_args(RetrievalCategory)
                ]}
            return SimpleNamespace(content=json.dumps(value))

    model = Model()
    graph = StateGraph(dict)
    graph.add_node("extract_knowledge", partial(extract_knowledge, model=model))
    graph.add_edge(START, "extract_knowledge")
    graph.add_edge("extract_knowledge", END)
    state = {"retrieved_sections": [section()]}
    result = asyncio.run(graph.compile().ainvoke(state))
    assert result["processed_section_ids"] == ["s1"]
    assert result["knowledge"] == []
    assert result["covered_categories"] == [] and len(result["pending_categories"]) == 7
    assert model.schemas == [KnowledgeExtraction]
    assert result["coverage_assessment_status"] == "not_run"
    assert "processed_section_ids" not in state


def test_adr_navigation_metadata_is_processed_without_inventing_claims():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            pytest.fail("Navigation metadata needs no architectural extraction call")

    result = asyncio.run(extract_knowledge({"retrieved_sections": [section(
        content="# ADR-0001: Clean Architecture\n\n**Status:** Accepted\n",
    )]}, model=Model()))
    assert result["extraction_section_status"] == {"s1": "completed"}
    assert result["knowledge"] == []
    assert result["covered_categories"] == []
    assert result["coverage_assessment_status"] == "not_run"


def test_adr_prose_below_metadata_still_requires_extraction():
    from server.agents.architecture_context.extraction import _metadata_only

    assert not _metadata_only(section(content=(
        "# ADR-0001\n**Status:** Accepted\nDomain must not depend on infrastructure."
    )))


def test_rejected_section_is_retried_once_with_original_evidence():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)
        extractions = 0

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                self.extractions += 1
                payload = json.loads(prompt.split("Retrieved sections:\n", 1)[1])
                assert payload[0]["lines"][0]["line_number"] == 1
                value = {"sections": [{
                    "section_id": "s1", "issues": [],
                    "claims": [claim("fabricated" if self.extractions == 1 else "valid", "Gateway")],
                }]}
            else:
                payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
                value = {"category": payload["category"], "sufficient": False, "rationale": "Fixture"}
            return SimpleNamespace(content=json.dumps(value))

    model = Model()
    result = asyncio.run(extract_knowledge({"retrieved_sections": [section()]}, model=model))
    assert model.extractions == 2
    assert result["extraction_section_status"] == {"s1": "completed"}
    assert len(result["knowledge"]) == 1
    assert result["knowledge"][0].evidence[0].quote == "The gateway routes requests."


@pytest.mark.parametrize(("updates", "destination"), [
    ({}, "plan_retrieval"),
    ({"pending_categories": []}, END),
    ({"context_stop_reason": "extraction_failed"}, END),
    ({"coverage_assessment_status": "failed"}, END),
])
def test_extraction_route_continues_only_with_pending_needs_and_no_failure(updates, destination):
    state = {
        "pending_categories": ["interfaces_and_contracts"],
        "coverage_assessment_status": "completed", **updates,
    }
    assert route_after_extraction(state) == destination


def test_diversity_continuation_respects_iteration_limit_and_information_gain():
    state = {
        "pending_categories": [], "coverage_assessment_status": "completed", "retrieval_round": 2,
        "documents": [SimpleNamespace(path="unread.md")], "retrieved_sections": [],
        "new_assertions_by_category": {"components": 1},
    }
    assert route_after_extraction(state, max_iterations=3) == END
    assert route_after_extraction(state, max_iterations=3, maximize_claim_diversity=True) == "plan_retrieval"
    assert route_after_extraction({**state, "retrieval_round": 3}, max_iterations=3, maximize_claim_diversity=True) == END
    assert route_after_extraction({**state, "new_assertions_by_category": {"components": 0}},
                                  max_iterations=3, maximize_claim_diversity=True) == END


def test_workflow_explores_unread_sources_after_complete_coverage():
    from server.agents.architecture_context.config import ArchitectureContextConfig
    from server.agents.architecture_context.schemas import ReadTask, RetrievalPlan
    from server.agents.architecture_context.workflow import build_workflow

    sources = [section(f"s{i}").model_copy(update={"path": f"doc-{i}.md"}) for i in range(2)]
    documents = [DocumentRecord.model_validate({key: getattr(item, key) for key in DocumentRecord.model_fields}) for item in sources]
    plans = []

    def discover(state, **kwargs):
        return {"documents": documents, "document_discovery_status": "ready"}

    async def plan(state, *, maximize_claim_diversity, **kwargs):
        assert maximize_claim_diversity is True
        index = state.get("retrieval_round", 0)
        plans.append(sources[index].path)
        return {"retrieval_round": index + 1, "retrieval_plan": RetrievalPlan(tasks=[ReadTask(
            category="components", operation="read", path=sources[index].path,
        )])}

    def retrieve(state, **kwargs):
        return {"retrieved_sections": sources[:state["retrieval_round"]]}

    async def extract(state, **kwargs):
        return {"pending_categories": [], "covered_categories": list(get_args(RetrievalCategory)),
                "coverage_assessment_status": "completed", "new_assertions_by_category": {"components": 1}}

    graph = build_workflow(None, SimpleNamespace(limits=ArchitectureContextConfig(), timing=None), None, nodes={
        "discover_documents": discover, "plan_retrieval": plan, "retrieve_documents": retrieve,
        "extract_knowledge": extract, "validate_and_finalize": lambda state: {},
    })
    result = asyncio.run(graph.ainvoke({}))
    assert plans == ["doc-0.md", "doc-1.md"]
    assert result["retrieval_round"] == 2  # No third round once there are no unread sources.


def test_extraction_exception_is_logged_and_empty_knowledge_skips_coverage(caplog):
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                raise ValueError("provider unavailable")
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"], "sufficient": True, "rationale": "Claimed",
            }))

    result = asyncio.run(extract_knowledge(
        {"retrieved_sections": [section()]}, model=Model()
    ))
    assert result["processed_section_ids"] == []
    assert result["covered_categories"] == []
    assert len(result["pending_categories"]) == 7
    assert result["context_stop_reason"] == "extraction_failed"
    assert result["coverage_assessment_status"] == "not_run"
    assert "ValueError" in caplog.text and "provider unavailable" in caplog.text


def test_invalid_citation_does_not_discard_valid_claim_or_prior_knowledge(caplog):
    original = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1",
        "claims": [claim("The gateway routes", "Gateway"), claim("fabricated", "Invented")],
        "issues": [],
    }]})
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.schemas = []

        async def call(self, prompt, *, schema):
            self.schemas.append(schema)
            if schema is KnowledgeExtraction:
                return SimpleNamespace(content=original.model_dump_json())
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"], "sufficient": True,
                "rationale": "Claims appear sufficient",
            }))

    prior_data = claim("Prior evidence", "Prior component")
    prior_data["section_ids"] = ["old"]
    prior_data["evidence"] = [{
        "section_id": "old", "start_line": 1, "end_line": 1,
        "quote": "Prior evidence",
    }]
    prior = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "old", "claims": [prior_data], "issues": [],
    }]}).sections[0].claims[0]
    result = asyncio.run(extract_knowledge(
        {"retrieved_sections": [section()], "knowledge": [prior]}, model=Model()
    ))
    assert len(result["knowledge"]) == 2
    assert result["knowledge"][0] == prior
    assert result["knowledge"][1].subject == "Gateway"
    assert result["processed_section_ids"] == []
    assert "context_stop_reason" not in result
    assert result["extraction_section_status"]["s1"] == "partial"
    assert result["covered_categories"] == []
    assert "section_id=s1" in caplog.text
    assert "lines=99-99" in caplog.text
    assert result["evaluated_categories"] == ["components"]


def test_malformed_category_does_not_discard_other_category_assessments():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.categories = []

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                return SimpleNamespace(content=json.dumps({"sections": [{
                    "section_id": "s1", "claims": [claim("valid", "Gateway")], "issues": [],
                }]}))
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            category = payload["category"]
            self.categories.append(category)
            if category == "architectural_style":
                return SimpleNamespace(content="not JSON")
            return SimpleNamespace(content=json.dumps({
                "category": category, "sufficient": category == "components", "rationale": "Fixture",
            }))

    model = Model()
    result = asyncio.run(extract_knowledge({"retrieved_sections": [section()]}, model=model))
    assert model.categories == list(get_args(RetrievalCategory))
    assert result["coverage_assessment_status"] == "failed"
    assert result["context_stop_reason"] == "coverage_assessment_failed"
    assert len(result["coverage_assessments"]) == 6
    assert result["evaluated_categories"] == ["components"]


def test_partial_section_recovers_without_losing_accepted_claims():
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)
        calls = 0

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                self.calls += 1
                claims = [claim("valid", "Gateway")]
                if self.calls == 1:
                    claims.append(claim("fabricated", "Invented"))
                return SimpleNamespace(content=json.dumps({"sections": [{
                    "section_id": "s1", "claims": claims, "issues": [],
                }]}))
            category = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])["category"]
            return SimpleNamespace(content=json.dumps({
                "category": category, "sufficient": False, "rationale": "Fixture",
            }))

    model = Model()
    result = asyncio.run(extract_knowledge({"retrieved_sections": [section()]}, model=model))
    assert model.calls == 2
    assert result["processed_section_ids"] == ["s1"]
    assert result["extraction_section_status"] == {"s1": "completed"}
    assert [item.subject for item in result["knowledge"]] == ["Gateway"]


@pytest.mark.parametrize("already_used", [0, 1])
def test_dense_detail_review_is_additive_and_budgeted_across_rounds(already_used):
    content = "| Operation | Result |\n|---|---|\n| route | response |\n| validate | decision |"

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000, maximize_claim_diversity=True, max_detail_reviews=1)

        def __init__(self):
            self.stages = []

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                self.stages.append(prompt.measurement.stage)
                payload = json.loads(prompt.split("Retrieved sections:\n", 1)[1])[0]
                reviewed = prompt.measurement.stage == "section_reexamination"
                if reviewed:
                    assert payload["accepted_claims"][0]["statement"] == "route returns response"
                else:
                    assert "accepted_claims" not in payload
                item = {
                    **claim("valid", "validate" if reviewed else "route"),
                    "statement": "validate returns decision" if reviewed else "route returns response",
                    "evidence": [{"section_id": "s1", "start_line": 4 if reviewed else 3, "end_line": 4 if reviewed else 3}],
                }
                return SimpleNamespace(content=json.dumps({"sections": [{
                    "section_id": "s1", "claims": [item], "issues": [],
                }]}))
            category = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])["category"]
            return SimpleNamespace(content=json.dumps({"category": category, "sufficient": False, "rationale": "Fixture"}))

    model = Model()
    result = asyncio.run(extract_knowledge({
        "retrieved_sections": [section(content=content)], "detail_reviews_used": already_used,
    }, model=model))
    assert result["detail_reviews_used"] == 1
    assert model.stages == (["initial_extraction", "section_reexamination"] if already_used == 0 else ["initial_extraction"])
    assert [item.statement for item in result["knowledge"]] == (
        ["route returns response", "validate returns decision"] if already_used == 0 else ["route returns response"]
    )
    assert result["knowledge"][0].evidence[0].quote == "| route | response |\n"
    assert result["processed_section_ids"] == ["s1"]


@pytest.mark.parametrize("recover", [True, False])
def test_omitted_section_is_retried_alone_once_without_reprocessing_accepted_peer(recover):
    first = section()
    omitted = section("s2", "Policy validates requests.").model_copy(update={
        "path": "policy.md", "line_count": 42, "start_line": 42, "end_line": 42,
    })

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.batches = []

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                sources = json.loads(prompt.split("Retrieved sections:\n", 1)[1])
                self.batches.append([item["section_id"] for item in sources])
                if len(self.batches) == 1:
                    outputs = [{"section_id": "s1", "claims": [claim("valid", "Gateway")], "issues": []}]
                else:
                    assert [item["section_id"] for item in sources] == ["s2"]
                    assert sources[0]["lines"] == [{"line_number": 42, "text": "Policy validates requests."}]
                    repaired = {
                        **claim("valid", "Policy"), "section_ids": ["s2"],
                        "statement": "Policy validates requests.",
                        "evidence": [{"section_id": "s2", "start_line": 42, "end_line": 42}],
                    }
                    outputs = [{"section_id": "s2", "claims": [repaired], "issues": []}] if recover else []
                return SimpleNamespace(content=json.dumps({"sections": outputs}))
            category = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])["category"]
            return SimpleNamespace(content=json.dumps({
                "category": category, "sufficient": False, "rationale": "Fixture remains incomplete",
            }))

    model = Model()
    result = asyncio.run(extract_knowledge({"retrieved_sections": [first, omitted]}, model=model))
    assert model.batches == [["s1", "s2"], ["s2"]]
    assert result["extraction_section_status"]["s1"] == "completed"
    assert result["knowledge"][0].subject == "Gateway"
    assert sum(item.subject == "Gateway" for item in result["knowledge"]) == 1
    if recover:
        assert result["extraction_section_status"]["s2"] == "completed"
        assert result["processed_section_ids"] == ["s1", "s2"]
        assert result["knowledge"][1].evidence[0].quote == "Policy validates requests."
        assert "context_stop_reason" not in result
    else:
        assert result["extraction_section_status"]["s2"] == "failed"
        assert result["processed_section_ids"] == ["s1"]
        assert result["context_stop_reason"] == "extraction_failed"
        assert len(result["knowledge"]) == 1


def test_relationship_support_excludes_unprocessed_evidence_and_keeps_categories():
    from server.agents.architecture_context.extraction import _relationship_support

    responsibility = KnowledgeClaim.model_validate({
        **claim("valid", "Gateway"), "category": "responsibilities",
        "statement": "Gateway calculates a tariff.",
    })
    partial = responsibility.model_copy(update={
        "evidence": [responsibility.evidence[0].model_copy(update={"section_id": "partial"})],
        "section_ids": ["partial"],
    })
    result = _relationship_support([responsibility, partial], {"s1": "completed", "partial": "partial"})
    assert len(result) == 1
    assert result[0]["category"] == "responsibilities"
    assert result[0]["statement"] == "Gateway calculates a tariff."
    assert result[0]["related_subjects"] == []  # No collaborator or edge is inferred.
    assert result[0]["references"] == [["s1", 1, 1]]


def test_relationship_source_compaction_preserves_catalog_ranges_and_statuses():
    from server.agents.architecture_context.extraction import _relationship_sources

    original = {
        "catalog_available": True,
        "documents": [
            {"path": "flows.md", "line_count": 20, "retrieved_sections": [{
                "section_id": "s1", "start_line": 3, "end_line": 6, "processing_status": "completed",
            }]},
            {"path": "unread.md", "line_count": 40, "retrieved_sections": []},
        ],
        "unretrieved_document_paths": ["unread.md"],
    }
    compact = _relationship_sources(original, {"s1": "completed", "unavailable": "failed"})
    rebuilt = [{
        "path": path, "line_count": lines,
        "retrieved_sections": [dict(zip(
            ("section_id", "start_line", "end_line", "processing_status"), item, strict=True,
        )) for item in sections],
    } for path, lines, sections in compact["documents"]]
    assert rebuilt == original["documents"]
    assert [path for path, _, sections in compact["documents"] if not sections] == original["unretrieved_document_paths"]
    assert compact["other_section_processing"] == {"unavailable": "failed"}


def test_relationship_context_does_not_change_other_assessments_or_force_coverage():
    responsibility = KnowledgeClaim.model_validate({
        **claim("valid", "Gateway"), "category": "responsibilities",
        "statement": "Gateway calls Policy.check.",
    })
    relationship = KnowledgeClaim.model_validate({
        **claim("valid", "Gateway"), "category": "relationships",
        "related_subjects": ["Policy"], "statement": "Gateway calls Policy.check.",
    })
    original = [responsibility, relationship]

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            assert schema is not KnowledgeExtraction  # Reuse the same accepted corpus.
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            if payload["category"] == "relationships":
                support = dict(zip(payload["supporting_claim_fields"], payload["supporting_claims"][0], strict=True))
                assert support["category"] == "responsibilities"
                assert payload["claims"][0]["related_subjects"] == ["Policy"]
                assert "do not demand or invent cross-system integration" in prompt.lower()
            else:
                assert set(payload) == {"category", "claims", "issues", "section_processing", "documentary_sources"}
                assert "Additional scope for the relationships category only" not in prompt
                assert all("related_subjects" not in item for item in payload["claims"])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"], "sufficient": False,
                "rationale": "Not enough evidence for this fixture",
            }))

    result = asyncio.run(extract_knowledge({
        "knowledge": original, "retrieved_sections": [section()], "processed_section_ids": ["s1"],
    }, model=Model()))
    assert result["knowledge"] == original
    assert result["covered_categories"] == []  # Neither support count nor collaborators force sufficiency.


def test_original_line_ranges_reconstruct_markdown_table_and_mermaid_verbatim():
    content = "# Gateway\n\n| Operation | Result |\n|---|---|\n| route | response |\n\n```mermaid\ngraph TD\n  A-->B\n```"
    source = section(content=content)
    result = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1",
        "claims": [
            {**claim("", "Table"), "evidence": [{"section_id": "s1", "start_line": 3, "end_line": 5}]},
            {**claim("", "Diagram"), "evidence": [{"section_id": "s1", "start_line": 7, "end_line": 10}]},
        ],
        "issues": [],
    }]})

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                return SimpleNamespace(content=result.model_dump_json())
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"], "sufficient": False, "rationale": "Not enough",
            }))

    extracted = asyncio.run(extract_knowledge({"retrieved_sections": [source]}, model=Model()))
    assert [e.quote for c in extracted["knowledge"] for e in c.evidence] == [
        "| Operation | Result |\n|---|---|\n| route | response |\n",
        "```mermaid\ngraph TD\n  A-->B\n```",
    ]
    assert extracted["extraction_section_status"]["s1"] == "completed"


@pytest.mark.parametrize("content", [
    "A paragraph describes the gateway.\r\nAnother paragraph.\r\n",
    "| Operation | Result |\n|---|---|\n| route | response |\n",
    "```mermaid\ngraph TD\n  A-->B\n```",
])
def test_absolute_line_payload_and_literal_reconstruction(content):
    source = section(content=content)
    source = source.model_copy(update={
        "start_line": 42, "end_line": 41 + source.end_line,
        "line_count": 41 + source.line_count,
    })
    payload = _section_payload(source)
    assert payload["lines"] == [
        {"line_number": number, "text": text}
        for number, text in enumerate(content.splitlines(keepends=True), start=42)
    ]
    data = claim("", "Gateway")
    data["evidence"] = [{
        "section_id": "s1", "start_line": 42, "end_line": source.end_line,
    }]
    item = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1", "claims": [data], "issues": [],
    }]}).sections[0]
    accepted, _, errors = _validate_section(item, source, {"s1": source})
    assert not errors
    assert accepted[0].evidence[0].quote == content
    data["evidence"][0].update(start_line=1, end_line=1)
    item = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1", "claims": [data], "issues": [],
    }]}).sections[0]
    accepted, _, errors = _validate_section(item, source, {"s1": source})
    assert not accepted and errors  # Never auto-offset relative line numbers.


@pytest.mark.parametrize("content", ["   \n\t\n", "## Gateway\n", "Gateway\n=======\n"])
def test_empty_or_heading_only_evidence_is_rejected(content):
    source = section(content=content)
    data = claim("", "Gateway")
    data["evidence"] = [{"section_id": "s1", "start_line": 1, "end_line": source.end_line}]
    item = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1", "claims": [data], "issues": [],
    }]}).sections[0]
    accepted, _, errors = _validate_section(item, source, {"s1": source})
    assert not accepted and errors


def test_coverage_receives_full_catalog_and_pending_sources_not_just_generic_claims():
    documents = [DocumentRecord(
        index_id="i", repository_id="r", commit="c", path=f"doc-{number}.md",
        content_hash="h", line_count=20,
    ) for number in range(23)]
    sections = [section(f"s{number}", "A CLI and HTTP interface are available.").model_copy(
        update={"path": documents[number].path, "line_count": 20}
    ) for number in range(4)]

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.calls = []

        async def call(self, prompt, *, schema):
            self.calls.append(prompt.measurement.stage)
            if schema is KnowledgeExtraction:
                generic = []
                for number in range(3):
                    item = claim("", f"Interface {number}")
                    item.update(category="interfaces_and_contracts", statement="Provides an interface")
                    item["evidence"][0]["section_id"] = "s0"
                    item["section_ids"] = ["s0"]
                    generic.append(item)
                payload = {"sections": [
                    {"section_id": source.section_id,
                     "claims": generic if source.section_id == "s0" else [], "issues": []}
                    for source in sections
                ]}
            else:
                assert "orient a later architecture investigator" in prompt
                context = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
                sources, _ = coverage_sources(context)
                assert sources["catalog_available"] is True
                assert len(sources["documents"]) == 23
                assert sources["unretrieved_document_paths"] == [doc.path for doc in documents[4:]]
                assert sources["documents"][0] == {
                    "path": "doc-0.md", "line_count": 20,
                    "retrieved_sections": [{
                        "section_id": "s0", "start_line": 1, "end_line": 1,
                        "processing_status": "completed",
                    }],
                }
                assert all(doc["retrieved_sections"] == [] for doc in sources["documents"][4:])
                assert len(context["claims"]) == (3 if context["category"] == "interfaces_and_contracts" else 0)
                payload = {
                    "category": context["category"],
                    "sufficient": False,
                    "rationale": "General interface descriptions lack operations and schemas; potential sources remain.",
                }
            return SimpleNamespace(content=json.dumps(payload))

    model = Model()
    result = asyncio.run(extract_knowledge(
        {"documents": documents, "retrieved_sections": sections}, model=model
    ))
    assert model.calls == ["initial_extraction"] + ["coverage_assessment"] * len(get_args(RetrievalCategory))
    assert len(result["knowledge"]) == 3
    assert len(result["processed_section_ids"]) == 4
    assert result["coverage_assessment_status"] == "completed"
    assert "interfaces_and_contracts" not in result["covered_categories"]
    assert "interfaces_and_contracts" in result["pending_categories"]


@pytest.mark.parametrize(("text", "constraint"), [
    ("aims to keep modules independent", "unspecified"),
    ("requests are routed through the gateway", "unspecified"),
    ("HTTP is not implemented", "unspecified"),
    ("the server does not expose HTTP", "unspecified"),
    ("all clients MUST authenticate", "required"),
    ("clients MUST NOT bypass authentication", "prohibited"),
])
def test_extraction_prompt_distinguishes_normative_rules_from_goals_and_behavior(text, constraint):
    """Guard the model's instructions and enum preservation, not real LLM accuracy."""
    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                assert "Separate architectural goals from obligations" in prompt
                assert "behavioral descriptions from rules" in prompt
                assert f'"{text}"' in prompt
                assert "do not strengthen descriptive language into normative language" in prompt
                item = claim("", "Gateway")
                item.update(statement=text, constraint=constraint)
                payload = {"sections": [{"section_id": "s1", "claims": [item], "issues": []}]}
            else:
                payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
                payload = {"category": payload["category"], "sufficient": False, "rationale": "Only one fact"}
            return SimpleNamespace(content=json.dumps(payload))

    result = asyncio.run(extract_knowledge({"retrieved_sections": [section(content=text)]}, model=Model()))
    assert result["knowledge"][0].constraint == constraint
    assert result["knowledge"][0].evidence[0].quote == text


def test_normative_prompt_separates_permissions_and_prohibitions_without_rewriting_evidence():
    text = "clients may read public data but must not modify it"

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                assert "normatively atomic" in prompt
                assert "separate allowed/read and prohibited/modify claims" in prompt
                assert '"the server does not expose HTTP" is still descriptive' in prompt
                claims = []
                for action, constraint in [("read public data", "allowed"), ("modify public data", "prohibited")]:
                    item = claim("", "Clients")
                    item.update(statement=action, constraint=constraint)
                    claims.append(item)
                payload = {"sections": [{"section_id": "s1", "claims": claims, "issues": []}]}
            else:
                payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
                payload = {"category": payload["category"], "sufficient": False, "rationale": "Only one rule"}
            return SimpleNamespace(content=json.dumps(payload))

    result = asyncio.run(extract_knowledge({"retrieved_sections": [section(content=text)]}, model=Model()))
    assert [(c.statement, c.constraint) for c in result["knowledge"]] == [
        ("read public data", "allowed"), ("modify public data", "prohibited"),
    ]
    assert all(c.evidence[0].quote == text for c in result["knowledge"])


def test_compact_coverage_across_rounds_preserves_all_claims_and_large_evidence():
    prior = []
    for number in range(120):
        data = claim("", f"Component {number}")
        data["reasoning"] = "Full extraction reasoning. " * 50
        data["evidence"][0]["quote"] = "Long source excerpt. " * 500
        prior.append(KnowledgeClaim.model_validate(data))
    issue = KnowledgeIssue(
        category="interfaces_and_contracts", kind="unknown",
        question="Which error guarantees apply?", section_ids=["s1"],
        document_references=["pending.md"],
    )
    original = deepcopy(prior)
    source = section()
    document = DocumentRecord.model_validate({
        name: getattr(source, name) for name in DocumentRecord.model_fields
    })
    pending = document.model_copy(update={"path": "pending.md"})
    state = {
        "knowledge": prior, "knowledge_issues": [issue],
        "retrieved_sections": [source], "processed_section_ids": ["s1"],
        "documents": [document, pending],
    }

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.coverage_counts = []
            self.extractions = 0

        async def call(self, prompt, *, schema):
            assert len(prompt) <= self.limits.max_context_characters
            if schema is KnowledgeExtraction:
                self.extractions += 1
                sources = json.loads(prompt.split("Retrieved sections:\n", 1)[1])
                item = claim("", f"New component {self.extractions}")
                item["section_ids"] = [sources[0]["section_id"]]
                item["evidence"][0]["section_id"] = sources[0]["section_id"]
                payload = {"sections": [{
                    "section_id": sources[0]["section_id"], "claims": [item], "issues": [],
                }]}
            else:
                context = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
                self.coverage_counts.append(len(context["claims"]))
                assert all(c["category"] == context["category"] for c in context["claims"])
                expected_components = 121 if self.extractions == 1 else 122
                assert len(context["claims"]) == (expected_components if context["category"] == "components" else 0)
                if context["claims"]:
                    assert all(set(item) == {
                        "category", "subject", "statement", "certainty", "constraint", "references"
                    } for item in context["claims"])
                    assert context["claims"][0]["references"] == [["s1", 1, 1]]
                    assert "Long source excerpt" not in prompt
                    assert "Full extraction reasoning" not in prompt
                assert context["issues"] == [issue.model_dump(mode="json")]
                sources, statuses = coverage_sources(context)
                assert statuses["s1"] == "completed"
                assert sources["unretrieved_document_paths"] == ["pending.md"]
                payload = {"category": context["category"], "sufficient": False, "rationale": "Needs more documentation"}
            return SimpleNamespace(content=json.dumps(payload))

    assert len(json.dumps([item.model_dump() for item in prior])) > 100_000
    model = Model()
    for number in range(2):
        new_source = section(f"new-{number}")
        state = {**state, "retrieved_sections": [*state["retrieved_sections"], new_source]}
        before = deepcopy(state)
        result = asyncio.run(extract_knowledge(state, model=model))
        assert state == before
        assert result["coverage_assessment_status"] == "completed"
        assert result["knowledge"][:120] == original
        assert result["knowledge_issues"] == [issue]
        assert result["new_assertions_by_category"]["components"] == 1
        state = {**state, **result}
    expected_components = [121 if category == "components" else 0 for category in get_args(RetrievalCategory)]
    assert model.coverage_counts == expected_components + [count + 1 if count else 0 for count in expected_components]
    assert len(state["knowledge"]) == 122
    assert prior == original


def test_compact_coverage_overflow_is_explicit_and_does_not_truncate(caplog):
    data = claim("", "Component")
    data["statement"] = "Architectural fact. " * 6000
    original = KnowledgeClaim.model_validate(data)

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"], "sufficient": False, "rationale": "No evidence sufficient",
            }))

    result = asyncio.run(extract_knowledge({"knowledge": [original]}, model=Model()))
    assert result["knowledge"] == [original]
    assert result["context_stop_reason"] == "coverage_context_exhausted"
    assert result["coverage_assessment_status"] == "failed"
    assert len(result["coverage_assessments"]) == 6  # Other categories were still assessed.
    assert result["evaluated_categories"] == result["covered_categories"] == []
    assert "compact coverage context exceeds limit" in caplog.text
    assert "max_context_characters=100000" in caplog.text
    assert "no claims omitted" in caplog.text


def test_cross_section_evidence_ids_are_rejected_and_section_is_failed(caplog):
    data = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1", "claims": [{
            **claim("", "Gateway"), "section_ids": ["s1", "s2"],
            "evidence": [
                {"section_id": "s1", "start_line": 1, "end_line": 1},
                {"section_id": "s2", "start_line": 1, "end_line": 1},
            ],
        }], "issues": [],
    }]})

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                return SimpleNamespace(content=data.model_dump_json())
            raise AssertionError("No accepted claims; coverage must not run")

    result = asyncio.run(extract_knowledge(
        {"retrieved_sections": [section()]}, model=Model()
    ))
    assert result["knowledge"] == []
    assert result["extraction_section_status"]["s1"] == "failed"
    assert "outside its batch" in caplog.text


def test_extraction_batches_twelve_sections_without_truncating():
    sections = [section(f"s{index}", f"Section {index} complete text.") for index in range(9)]

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.batch_sizes = []

        async def call(self, prompt, *, schema):
            payload = json.loads(prompt.split("Retrieved sections:\n", 1)[1])
            self.batch_sizes.append(len(payload))
            return SimpleNamespace(content=json.dumps({"sections": [
                {"section_id": item["section_id"], "claims": [], "issues": []}
                for item in payload
            ]}))

    model = Model()
    result = asyncio.run(extract_knowledge({"retrieved_sections": sections}, model=model))
    assert model.batch_sizes == [9]
    assert len(result["processed_section_ids"]) == 9
    assert all(status == "completed" for status in result["extraction_section_status"].values())


def test_quote_accepts_original_lines_not_model_reformatted_text(caplog):
    extracted = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1",
        "claims": [claim("reformatted quote is ignored", "Gateway")],
        "issues": [],
    }]})

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            if schema is KnowledgeExtraction:
                return SimpleNamespace(content=extracted.model_dump_json())
            payload = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            return SimpleNamespace(content=json.dumps({
                "category": payload["category"], "sufficient": True, "rationale": "Documented",
            }))

    result = asyncio.run(extract_knowledge({"retrieved_sections": [section()]}, model=Model()))
    assert len(result["knowledge"]) == 1
    assert result["processed_section_ids"] == ["s1"]
    assert result["extraction_section_status"]["s1"] == "completed"
    assert result["knowledge"][0].evidence[0].quote == "The gateway routes requests."


def test_model_none_preserves_accumulated_knowledge_and_categories():
    prior = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "old", "claims": [claim("The gateway routes", "Gateway")], "issues": [],
    }] }).sections[0].claims[0]
    result = asyncio.run(extract_knowledge({
        "knowledge": [prior], "covered_categories": ["components"],
        "pending_categories": ["relationships"], "processed_section_ids": ["old"],
    }, model=None))
    assert result["knowledge"] == [prior]
    assert result["covered_categories"] == ["components"]
    assert result["pending_categories"] == ["relationships"]


def test_coverage_exception_is_logged_and_call_has_coverage_stage(caplog):
    data = KnowledgeExtraction.model_validate({"sections": [{
        "section_id": "s1", "claims": [claim("The gateway routes", "Gateway")],
        "issues": [],
    }]})

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        def __init__(self):
            self.stages = []

        async def call(self, prompt, *, schema):
            self.stages.append(prompt.measurement.stage)
            if schema is KnowledgeExtraction:
                return SimpleNamespace(content=data.model_dump_json())
            raise RuntimeError("coverage provider unavailable")

    model = Model()
    result = asyncio.run(extract_knowledge(
        {"retrieved_sections": [section()]}, model=model
    ))
    assert result["knowledge"]
    assert result["covered_categories"] == []
    assert result["context_stop_reason"] == "coverage_assessment_failed"
    assert model.stages == ["initial_extraction", "coverage_assessment"]
    assert "RuntimeError" in caplog.text and "coverage provider unavailable" in caplog.text


def test_category_coverage_splits_large_corpus_without_dropping_claims():
    prior = []
    for category in get_args(RetrievalCategory):
        data = claim("", category)
        data.update(category=category, statement="Documented architectural fact. " * 800)
        prior.append(KnowledgeClaim.model_validate(data))
    assert len(json.dumps([item.model_dump() for item in prior])) > 100_000
    seen = []

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            assert len(prompt) <= self.limits.max_context_characters
            context = json.loads(prompt.split("Accumulated knowledge:\n", 1)[1])
            category = context["category"]
            seen.append(category)
            expected = [c for c in prior if c.category == category]
            assert [c["statement"] for c in context["claims"]] == [c.statement for c in expected]
            return SimpleNamespace(content=json.dumps({
                "category": category, "sufficient": True, "rationale": "Specific documentary evidence",
            }))

    result = asyncio.run(extract_knowledge({"knowledge": prior}, model=Model()))
    assert seen == list(get_args(RetrievalCategory))
    assert result["knowledge"] == prior
    assert result["coverage_assessment_status"] == "completed"
    assert result["pending_categories"] == []
    assert len(result["coverage_assessments"]) == 7
    assert all(item.rationale == "Specific documentary evidence" for item in result["coverage_assessments"])


def test_category_coverage_rejects_response_for_different_category():
    prior = KnowledgeClaim.model_validate(claim("", "Gateway"))

    class Model:
        limits = SimpleNamespace(max_context_characters=100_000)

        async def call(self, prompt, *, schema):
            return SimpleNamespace(content=json.dumps({
                "category": "components", "sufficient": True, "rationale": "Wrong requested category",
            }))

    result = asyncio.run(extract_knowledge({"knowledge": [prior]}, model=Model()))
    assert result["coverage_assessment_status"] == "failed"
    assert result["covered_categories"] == ["components"]  # Only the matching request may succeed.
    assert [item.category for item in result["coverage_assessments"]] == ["components"]
    assert result["knowledge"] == [prior]


def test_architecture_context_stops_after_one_round_with_budgets_disabled(monkeypatch):
    from config.agents import InvestigationConfig
    from config.agents.budgets import BudgetPolicy
    from server.agent_services.budgeting import policy
    from server.agents.architecture_context.config import ArchitectureContextConfig

    monkeypatch.setattr(policy, "token_budget_policy", lambda: BudgetPolicy(budgets_enabled=False))
    assert InvestigationConfig().max_iterations == 3
    assert ArchitectureContextConfig().max_iterations == 3
    state = {"retrieval_round": 1, "pending_categories": ["interfaces_and_contracts"],
             "coverage_assessment_status": "completed"}
    assert route_after_extraction(state, max_iterations=1) == END
    assert route_after_extraction(state, max_iterations=2) == "plan_retrieval"
