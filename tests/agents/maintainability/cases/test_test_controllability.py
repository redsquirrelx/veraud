"""Investigador V2 test_controllability."""

from agent_contracts import (
    assert_cognitive_graph,
    assert_prompt_package,
    run_investigator_on_empty_candidate_menu,
)
from helpers import ScriptedV2Model, checkout, run


def test_test_controllability_builds_its_cognitive_graph():
    assert_cognitive_graph("test_controllability")


def test_test_controllability_owns_its_prompt_package():
    assert_prompt_package("test_controllability")


def test_test_controllability_returns_no_finding_for_empty_candidate_menu(tmp_path):
    model, result = run_investigator_on_empty_candidate_menu(
        "test_controllability", tmp_path
    )

    assert not model.contexts
    assert result.plan.candidates == []
    assert result.findings == []


def test_manager_executes_the_test_controllability_branch(tmp_path):
    model = ScriptedV2Model("testability", "test_controllability")
    result = run(checkout(tmp_path), model, "testability", "test_controllability")

    assert model.catalogs[-1] == ("investigator", ("test_controllability",))
    invocation = result.coordinator_results[0].result["invocations"][0]
    assert invocation["assignment"]["investigator_id"] == "test_controllability"
    assert invocation["status"] == "completed", invocation.get("result")
    assert invocation["result"]["tool_calls"] > 0
