"""Coordinador V2 de testability y sus investigadores registrados."""

from agent_contracts import assert_cognitive_graph, assert_prompt_package
from helpers import ScriptedV2Model, checkout, run


def test_testability_uses_its_own_langgraph():
    assert_cognitive_graph("testability")


def test_testability_owns_its_prompt_package():
    assert_prompt_package("testability")


def test_testability_selection_dispatches_only_test_isolation(tmp_path):
    model = ScriptedV2Model("testability", "test_isolation")
    result = run(checkout(tmp_path), model, "testability", "test_isolation")

    assert [row.coordinator_id for row in result.plan.assignments] == ["testability"]
    assert model.catalogs == [
        ("coordinator", ("testability",)),
        ("investigator", ("test_isolation",)),
    ]


def test_testability_rejects_unregistered_investigator(tmp_path):
    result = run(
        checkout(tmp_path),
        ScriptedV2Model("testability", "not_registered_investigator"),
        "testability",
        "not_registered_investigator",
    )

    record = result.coordinator_results[0]
    assert record.status == "failed"
    assert not record.result.get("invocations")
    assert "unknown_investigator" in record.result["limitations"][0]
    assert not result.findings


def test_testability_executes_both_registered_investigator_branches(tmp_path):
    selected = ["test_isolation", "test_controllability"]
    model = ScriptedV2Model("testability", selected)
    result = run(checkout(tmp_path), model, "testability", selected)

    invocations = result.coordinator_results[0].result["invocations"]
    assert {item["assignment"]["investigator_id"] for item in invocations} == set(
        selected
    )
    assert all(item["status"] == "completed" for item in invocations)
    assert all(item["result"]["tool_calls"] > 0 for item in invocations)
