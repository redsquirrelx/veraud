"""Investigador V2 abstraction."""

from agent_contracts import (
    assert_cognitive_graph,
    assert_prompt_package,
    run_investigator_on_empty_candidate_menu,
)
from helpers import ScriptedV2Model, checkout, run


def test_abstraction_builds_its_cognitive_graph():
    assert_cognitive_graph("abstraction")


def test_abstraction_owns_its_prompt_package():
    assert_prompt_package("abstraction")


def test_abstraction_returns_no_finding_for_empty_candidate_menu(tmp_path):
    model, result = run_investigator_on_empty_candidate_menu("abstraction", tmp_path)

    assert not model.contexts
    assert result.plan.candidates == []
    assert result.findings == []


def test_manager_executes_the_abstraction_branch(tmp_path):
    model = ScriptedV2Model("reusability", "abstraction")
    result = run(checkout(tmp_path), model, "reusability", "abstraction")

    assert model.catalogs[-1] == ("investigator", ("abstraction",))
    invocation = result.coordinator_results[0].result["invocations"][0]
    assert invocation["assignment"]["investigator_id"] == "abstraction"
    assert invocation["status"] == "completed", invocation.get("result")
    assert invocation["result"]["tool_calls"] > 0
