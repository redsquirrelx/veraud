"""Investigador V2 reuse_parametrization_doc_driven."""

from agent_contracts import (
    assert_cognitive_graph,
    assert_prompt_package,
    run_investigator_on_empty_candidate_menu,
)
from helpers import ScriptedV2Model, checkout, run


def test_reuse_parametrization_builds_its_cognitive_graph():
    assert_cognitive_graph("reuse_parametrization")


def test_reuse_parametrization_owns_its_prompt_package():
    assert_prompt_package("reuse_parametrization")


def test_reuse_parametrization_returns_no_finding_for_empty_candidate_menu(tmp_path):
    model, result = run_investigator_on_empty_candidate_menu(
        "reuse_parametrization", tmp_path
    )

    assert not model.contexts
    assert result.plan.candidates == []
    assert result.findings == []


def test_manager_executes_the_reuse_parametrization_branch(tmp_path):
    model = ScriptedV2Model("reusability", "reuse_parametrization_doc_driven")
    result = run(
        checkout(tmp_path),
        model,
        "reusability",
        "reuse_parametrization_doc_driven",
    )

    assert model.catalogs[-1] == (
        "investigator",
        ("reuse_parametrization_doc_driven",),
    )
    invocation = result.coordinator_results[0].result["invocations"][0]
    assert (
        invocation["assignment"]["investigator_id"]
        == "reuse_parametrization_doc_driven"
    )
    assert invocation["status"] == "completed", invocation.get("result")
    assert invocation["result"]["tool_calls"] > 0
