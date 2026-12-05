"""Coordinador V2 de modularidad: selección e investigator boundary/responsibility."""

from agent_contracts import assert_cognitive_graph, assert_prompt_package
from helpers import ScriptedV2Model, checkout, run


def test_modularity_uses_its_own_langgraph():
    assert_cognitive_graph("modularity")


def test_modularity_owns_its_prompt_package():
    assert_prompt_package("modularity")


def test_modularity_selection_dispatches_only_architecture_boundary(tmp_path):
    model = ScriptedV2Model("modularity", "architecture_boundary")
    result = run(checkout(tmp_path), model, "modularity", "architecture_boundary")

    assert [row.coordinator_id for row in result.plan.assignments] == ["modularity"]
    assert model.catalogs == [
        ("coordinator", ("modularity",)),
        ("investigator", ("architecture_boundary",)),
    ]


def test_modularity_rejects_unregistered_investigator(tmp_path):
    result = run(
        checkout(tmp_path),
        ScriptedV2Model("modularity", "not_registered_investigator"),
        "modularity",
        "not_registered_investigator",
    )

    record = result.coordinator_results[0]
    assert record.status == "failed"
    assert not record.result.get("invocations")
    assert "unknown_investigator" in record.result["limitations"][0]
    assert not result.findings


def test_modularity_executes_both_registered_investigator_branches(tmp_path):
    model = ScriptedV2Model("modularity", ["architecture_boundary", "responsibility"])
    result = run(
        checkout(tmp_path),
        model,
        "modularity",
        ["architecture_boundary", "responsibility"],
    )

    record = result.coordinator_results[0]
    invocations = record.result["invocations"]
    assert {item["assignment"]["investigator_id"] for item in invocations} == {
        "architecture_boundary",
        "responsibility",
    }
    assert all(item["status"] == "completed" for item in invocations)
    assert all(item["result"]["tool_calls"] > 0 for item in invocations)
