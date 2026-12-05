"""Investigador V2 test_isolation."""

from agent_contracts import (
    assert_cognitive_graph,
    assert_prompt_package,
    run_investigator_on_empty_candidate_menu,
)
from helpers import ScriptedV2Model, checkout, run


def test_test_isolation_builds_its_cognitive_graph():
    assert_cognitive_graph("test_isolation")


def test_test_isolation_owns_its_prompt_package():
    assert_prompt_package("test_isolation")


def test_test_isolation_returns_no_finding_for_empty_candidate_menu(tmp_path):
    model, result = run_investigator_on_empty_candidate_menu("test_isolation", tmp_path)

    assert not model.contexts
    assert result.plan.candidates == []
    assert result.findings == []


def test_manager_executes_the_test_isolation_branch(tmp_path):
    model = ScriptedV2Model("testability", "test_isolation")
    result = run(checkout(tmp_path), model, "testability", "test_isolation")

    assert model.catalogs[-1] == ("investigator", ("test_isolation",))
    invocation = result.coordinator_results[0].result["invocations"][0]
    assert invocation["assignment"]["investigator_id"] == "test_isolation"
    assert invocation["status"] == "completed", invocation.get("result")
    assert invocation["result"]["tool_calls"] > 0
