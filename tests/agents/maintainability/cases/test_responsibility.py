"""Investigador V2 responsibility."""

from agent_contracts import (
    assert_cognitive_graph,
    assert_prompt_package,
    run_investigator_on_empty_candidate_menu,
)
from helpers import ScriptedV2Model, checkout, run


def test_responsibility_builds_its_cognitive_graph():
    assert_cognitive_graph("responsibility")


def test_responsibility_owns_its_prompt_package():
    assert_prompt_package("responsibility")


def test_responsibility_returns_no_finding_for_empty_candidate_menu(tmp_path):
    model, result = run_investigator_on_empty_candidate_menu("responsibility", tmp_path)

    assert not model.contexts
    assert result.plan.candidates == []
    assert result.findings == []


def test_manager_dispatches_the_responsibility_branch(tmp_path):
    model = ScriptedV2Model("modularity", "responsibility")
    result = run(checkout(tmp_path), model, "modularity", "responsibility")

    assert model.catalogs[-1] == ("investigator", ("responsibility",))
    assert result.coordinator_results[0].assignment.coordinator_id == "modularity"
    invocation = result.coordinator_results[0].result["invocations"][0]
    assert invocation["assignment"]["investigator_id"] == "responsibility"
    assert invocation["status"] == "completed", {
        key: invocation.get("result", {}).get(key)
        for key in (
            "status",
            "termination_reason",
            "limitations",
            "missing_information",
        )
    }
    assert invocation["result"]["tool_calls"] > 0
    assert invocation["result"]["termination_reason"] in {
        "investigations_completed",
        "sufficient_evidence",
    }
