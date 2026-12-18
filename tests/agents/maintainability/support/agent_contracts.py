"""Contratos reutilizables para inspeccionar cada participante Maintainability V2."""

import importlib
import itertools
from pathlib import Path

from agent_context import Model, verified_tools
from langgraph.graph import END, START

PARTICIPANTS = {
    "manager": (
        "server.agents.maintainability.v2.manager.execution",
        "MaintainabilityManagerExecution",
    ),
    "modularity": (
        "server.agents.maintainability.v2.modularity.coordinator.execution",
        "ModularityExecution",
    ),
    "reusability": (
        "server.agents.maintainability.v2.reusability.coordinator.execution",
        "ReusabilityExecution",
    ),
    "testability": (
        "server.agents.maintainability.v2.testability.coordinator.execution",
        "TestabilityExecution",
    ),
    "architecture_boundary": (
        "server.agents.maintainability.v2.modularity.architecture_boundary_doc_driven.execution",
        "BoundaryExecution",
    ),
    "responsibility": (
        "server.agents.maintainability.v2.modularity.responsibility_doc_driven.execution",
        "ResponsibilityExecution",
    ),
    "abstraction": (
        "server.agents.maintainability.v2.reusability.abstraction_doc_driven.execution",
        "AbstractionExecution",
    ),
    "reuse_parametrization": (
        "server.agents.maintainability.v2.reusability.reuse_parametrization_doc_driven.execution",
        "ReuseParametrizationDocDrivenExecution",
    ),
    "test_isolation": (
        "server.agents.maintainability.v2.testability.test_isolation_doc_driven.execution",
        "TestIsolationExecution",
    ),
    "test_controllability": (
        "server.agents.maintainability.v2.testability.test_controllability_doc_driven.execution",
        "TestControllabilityExecution",
    ),
}

MANAGER_NODES = (
    "plan_audit",
    "delegate_coordinators",
    "collect_assessments",
    "synthesize_assessments",
    "finalize_audit",
)
COORDINATOR_NODES = (
    "plan_assessment",
    "delegate_investigations",
    "collect_findings",
    "finalize_assessment",
)
COORDINATORS = {"modularity", "reusability", "testability"}

INVESTIGATOR_AGENTS = {
    "architecture_boundary": (
        "server.agents.maintainability.v2.modularity.architecture_boundary_doc_driven.agent",
        "ArchitectureBoundaryAgent",
    ),
    "responsibility": (
        "server.agents.maintainability.v2.modularity.responsibility_doc_driven.agent",
        "ResponsibilityAgent",
    ),
    "abstraction": (
        "server.agents.maintainability.v2.reusability.abstraction_doc_driven.agent",
        "AbstractionAgent",
    ),
    "reuse_parametrization": (
        "server.agents.maintainability.v2.reusability.reuse_parametrization_doc_driven.agent",
        "ReuseParametrizationDocDrivenAgent",
    ),
    "test_isolation": (
        "server.agents.maintainability.v2.testability.test_isolation_doc_driven.agent",
        "TestIsolationAgent",
    ),
    "test_controllability": (
        "server.agents.maintainability.v2.testability.test_controllability_doc_driven.agent",
        "TestControllabilityAgent",
    ),
}


def participant_execution(identifier):
    module_name, class_name = PARTICIPANTS[identifier]
    return getattr(importlib.import_module(module_name), class_name)


def run_investigator_on_empty_candidate_menu(identifier, tmp_path):
    """Execute the graph where host planning found no eligible investigation."""
    module_name, class_name = INVESTIGATOR_AGENTS[identifier]
    agent_class = getattr(importlib.import_module(module_name), class_name)
    model = Model(lambda _payload: {"candidate_ids": [], "questions": {}})
    tools = verified_tools(tmp_path, {"app/__init__.py": ""})
    result = __import__("asyncio").run(agent_class(model).run(tools))
    return model, result


def assert_prompt_package(identifier):
    module_name, _ = PARTICIPANTS[identifier]
    module = importlib.import_module(module_name)
    execution = participant_execution(identifier)
    prompts = Path(execution.prompt_directory)
    assert prompts.parent == Path(module.__file__).parent
    prompt_files = sorted(prompts.glob("*.md"))
    assert prompt_files and all(
        item.read_text(encoding="utf-8").strip() for item in prompt_files
    )


def assert_cognitive_graph(identifier):
    execution_class = participant_execution(identifier)
    graph = execution_class._build_graph(object.__new__(execution_class)).get_graph()
    if identifier == "manager":
        nodes = MANAGER_NODES
    elif identifier in COORDINATORS:
        nodes = COORDINATOR_NODES
    else:
        synthesis = "synthesize" if identifier == "abstraction" else "synthesis"
        nodes = ("plan_investigation", "investigate", "tools", synthesis, "finalize")

    assert set(graph.nodes) == {START, END, *nodes}
    edges = {(str(edge.source), str(edge.target)) for edge in graph.edges}
    assert (str(START), nodes[0]) in edges
    assert (nodes[-1], str(END)) in edges
    if identifier == "manager" or identifier in COORDINATORS:
        assert all((left, right) in edges for left, right in itertools.pairwise(nodes))
    else:
        assert (nodes[0], "investigate") in edges
        assert ("investigate", "tools") in edges
        assert ("tools", "investigate") in edges
        assert ("investigate", nodes[3]) in edges
        assert (nodes[3], "finalize") in edges
