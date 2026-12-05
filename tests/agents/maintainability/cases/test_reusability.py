"""Coordinador V2 de reusability y sus investigadores registrados."""

from agent_contracts import assert_cognitive_graph, assert_prompt_package
from helpers import ScriptedV2Model, checkout, run


def test_reusability_uses_its_own_langgraph():
    assert_cognitive_graph("reusability")


def test_reusability_owns_its_prompt_package():
    assert_prompt_package("reusability")


def test_reusability_rejects_unregistered_investigator(tmp_path):
    result = run(
        checkout(tmp_path),
        ScriptedV2Model("reusability", "not_registered_investigator"),
        "reusability",
        "not_registered_investigator",
    )

    record = result.coordinator_results[0]
    assert record.status == "failed"
    assert not record.result.get("invocations")
    assert "unknown_investigator" in record.result["limitations"][0]
    assert not result.findings


def test_reusability_executes_both_registered_investigator_branches(tmp_path):
    selected = ["abstraction", "reuse_parametrization_doc_driven"]
    model = ScriptedV2Model("reusability", selected)
    result = run(checkout(tmp_path), model, "reusability", selected)

    invocations = result.coordinator_results[0].result["invocations"]
    assert {item["assignment"]["investigator_id"] for item in invocations} == set(
        selected
    )
    assert all(item["status"] == "completed" for item in invocations)
    assert all(item["result"]["tool_calls"] > 0 for item in invocations)
