"""Investigador V2 architecture_boundary."""

from agent_contracts import (
    assert_cognitive_graph,
    assert_prompt_package,
    run_investigator_on_empty_candidate_menu,
)


def test_architecture_boundary_builds_its_cognitive_graph():
    assert_cognitive_graph("architecture_boundary")


def test_architecture_boundary_owns_its_prompt_package():
    assert_prompt_package("architecture_boundary")


def test_architecture_boundary_returns_no_finding_for_empty_candidate_menu(tmp_path):
    model, result = run_investigator_on_empty_candidate_menu(
        "architecture_boundary", tmp_path
    )

    assert not model.contexts
    assert result.plan.hypotheses == []
    assert result.findings == []
