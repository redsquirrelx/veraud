"""MaintainabilityManager V2: planificación, selección y jerarquía de auditoría."""

import json

from agent_contracts import assert_cognitive_graph, assert_prompt_package
from helpers import LEGACY_IDENTIFIERS, ScriptedV2Model, checkout, projection, run


def test_full_v2_hierarchy_is_repeatable_with_one_scripted_transcript(tmp_path):
    tools = checkout(tmp_path)
    first_model, second_model = ScriptedV2Model(), ScriptedV2Model()
    first = run(tools, first_model)
    second = run(tools, second_model)

    expected_catalogs = [
        ("coordinator", ("modularity",)),
        ("investigator", ("architecture_boundary",)),
    ]
    assert first_model.catalogs == second_model.catalogs == expected_catalogs
    assert projection(first) == projection(second)
    assert first.status == second.status == "completed"


def test_manager_rejects_unregistered_coordinator(tmp_path):
    model = ScriptedV2Model(coordinator="reuse_opportunity", investigator="abstraction")
    result = run(checkout(tmp_path), model, use_selection=False)

    assert not result.coordinator_results
    assert result.plan is None
    assert result.status in {"failed", "not_applicable"}
    assert model.catalogs == [
        ("coordinator", ("modularity", "reusability", "testability"))
    ]
    assert "reuse_opportunity" not in json.dumps(result.model_dump(mode="json"))


def test_manager_without_selection_delegates_to_registered_coordinators(tmp_path):
    model = ScriptedV2Model(coordinators=["modularity", "reusability", "testability"])
    result = run(checkout(tmp_path), model, use_selection=False)

    assert {item.coordinator_id for item in result.plan.assignments} == {
        "modularity",
        "reusability",
        "testability",
    }
    assert {item.assignment.coordinator_id for item in result.coordinator_results} == {
        "modularity",
        "reusability",
        "testability",
    }
    assert not any(
        identifier in json.dumps(result.model_dump(mode="json"))
        for identifier in LEGACY_IDENTIFIERS
    )


def test_manager_keeps_findings_grounded_in_repository_snapshot(tmp_path):
    result = run(checkout(tmp_path), ScriptedV2Model())
    assert result.findings
    for finding in result.findings.values():
        assert set(finding.evidence_refs) <= result.evidence.keys()
    for reference in result.evidence.values():
        assert reference.snapshot_hash == result.snapshot_hash
        assert reference.commit == result.commit
        assert reference.path in {"app/api.py", "app/store.py"}


def test_manager_runs_keep_different_investigator_selections_isolated(tmp_path):
    tools = checkout(tmp_path)
    architecture = run(tools, ScriptedV2Model())
    testability = run(
        tools,
        ScriptedV2Model("testability", "test_isolation"),
        "testability",
        "test_isolation",
    )

    architecture_json = json.dumps(architecture.model_dump(mode="json"))
    testability_json = json.dumps(testability.model_dump(mode="json"))
    assert "test_isolation" not in architecture_json
    assert "architecture_boundary" not in testability_json


def test_manager_executes_real_v2_cognitive_hierarchy_with_tools(tmp_path):
    result = run(checkout(tmp_path), ScriptedV2Model())

    assert result.node_transitions == [
        "plan_audit",
        "delegate_coordinators",
        "collect_assessments",
        "synthesize_assessments",
        "finalize_audit",
    ]
    coordinator = result.coordinator_results[0]
    assert coordinator.result["node_transitions"] == [
        "plan_assessment",
        "delegate_investigations",
        "collect_findings",
        "finalize_assessment",
    ]
    investigator = coordinator.result["invocations"][0]["result"]
    assert {"plan_investigation", "investigate"} <= set(
        investigator["consumption_by_phase"]
    )
    assert investigator["tool_calls"] > 0
    assert result.consumption.tool_calls > 0
    assert all(reference.tool_call_id for reference in result.evidence.values())


def test_manager_executes_all_three_coordinators_and_six_investigators(tmp_path):
    coordinators = ["modularity", "reusability", "testability"]
    investigators_by_coordinator = {
        "modularity": ["architecture_boundary", "responsibility"],
        "reusability": ["abstraction", "reuse_parametrization_doc_driven"],
        "testability": ["test_isolation", "test_controllability"],
    }
    model = ScriptedV2Model(
        coordinators=coordinators,
        investigators_by_coordinator=investigators_by_coordinator,
    )
    result = run(
        checkout(tmp_path),
        model,
        use_selection=True,
        selection=investigators_by_coordinator,
    )

    assert result.status == "completed"
    assert result.termination_reason == "audit_completed"
    assert {row.assignment.coordinator_id for row in result.coordinator_results} == set(
        coordinators
    )
    executions = {
        record.assignment.coordinator_id: record.result["invocations"]
        for record in result.coordinator_results
    }
    for coordinator, expected_ids in investigators_by_coordinator.items():
        invocations = executions[coordinator]
        assert {item["assignment"]["investigator_id"] for item in invocations} == set(
            expected_ids
        )
        assert all(item["status"] == "completed" for item in invocations), [
            (
                item["assignment"]["investigator_id"],
                item["status"],
                item.get("result", {}).get("termination_reason"),
                item.get("result", {}).get("limitations", [])[-1:],
            )
            for item in invocations
        ]
        assert all(item["result"]["tool_calls"] > 0 for item in invocations)
        assert all(
            item["result"]["termination_reason"] == "investigations_completed"
            for item in invocations
        )

    # The manager preserves the provisional candidates and their snapshot-bound evidence.
    assert result.findings
    assert result.evidence
    assert all(
        reference.snapshot_hash == result.snapshot_hash
        for reference in result.evidence.values()
    )


def test_manager_uses_its_own_langgraph():
    assert_cognitive_graph("manager")


def test_manager_owns_its_prompt_package():
    assert_prompt_package("manager")
