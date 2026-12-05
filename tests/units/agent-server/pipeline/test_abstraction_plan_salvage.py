"""Salvage keeps conforming candidates when obligation requirements fail after retries."""

import asyncio
import json

from architecture.test_architecture_boundary_planning import tools_for
from langchain_core.messages import AIMessage
from pipeline.test_abstraction_doc_driven_investigation import llm_repository

from server.agents.maintainability.v2.reusability.abstraction_doc_driven import (
    AbstractionConfig,
    AbstractionRequest,
)
from server.agents.maintainability.v2.reusability.abstraction_doc_driven.execution import (
    AbstractionExecution,
)


class SequenceModel:
    """Offline model; both identical payloads keep one requirement unanchored each call."""

    def __init__(self):
        self.contexts = []

    def bind_tools(self, tools):
        return self

    async def ainvoke(self, messages, **kwargs):
        context = json.loads(messages[1].content)
        self.contexts.append(context)
        candidates = context["candidates"][:2]
        requirements = {}
        questions = {}
        for item in candidates:
            name = item["abstraction_name"]
            questions[item["id"]] = f"Does {name} in {item['primary_component']} deliver substitutability?"
            requirements[item["id"]] = [
                f"Check consumers of {name} to ensure they never branch on backend class names.",
                f"{name} must never leak backend configuration shapes into consumers.",
                f"{name} must never leak vendor identifiers anywhere in co-operating consumers.",
                "too short",
            ]
        body = {"candidate_ids": [item["id"] for item in candidates],
            "questions": questions, "evidence_requirements": requirements}
        usage = {"input_tokens": 40, "output_tokens": 20, "total_tokens": 60}
        return AIMessage(content=json.dumps(body), usage_metadata=usage)


def test_salvage_keeps_conforming_candidates_after_retries(tmp_path):
    """A single unanchored requirement on every attempt drops only that requirement, once retries are exhausted."""
    tools = llm_repository(tmp_path)
    model = SequenceModel()
    request = AbstractionRequest()
    execution = AbstractionExecution(model, AbstractionConfig(), tools, request)
    state = execution.initial_state()
    update = asyncio.run(execution.plan_investigation(state))
    plan = update["plan"]
    assert [item.abstraction_name for item in plan.candidates] == ["LlmProvider"]
    evidence = plan.candidates[0].evidence_needed
    assert "too short" not in evidence
    assert len(evidence) == 3
    assert any("never leak vendor identifiers" in rule for rule in evidence)
    assert any("salvaged" in item for item in plan.limitations)


class LastAttemptModel:
    """Replay run 209: question error first, one unanchored requirement on the final attempt."""

    def __init__(self):
        self.calls = 0
        self.contexts = []

    def bind_tools(self, tools):
        return self

    async def ainvoke(self, messages, **kwargs):
        context = json.loads(messages[1].content)
        self.contexts.append(context)
        self.calls += 1
        candidates = context["candidates"]
        questions = {}
        requirements = {}
        for item in candidates:
            name = item["abstraction_name"]
            primary = item["primary_component"]
            anchor = f" in {primary}" if self.calls > 1 else ""
            questions[item["id"]] = f"Does {name}{anchor} deliver substitutability without backend details?"
            requirements[item["id"]] = [
                f"{name} in {primary} must publish a stable contract for consumers.",
                ("Inspect business services in src/generic/ to verify the absence of backend APIs."
                    if item is candidates[-1]
                    else f"Check consumers of {name} to confirm they use only its published interface."),
            ]
        usage = {"input_tokens": 50, "output_tokens": 30, "total_tokens": 80}
        return AIMessage(content=json.dumps({"candidate_ids": [item["id"] for item in candidates],
            "questions": questions, "evidence_requirements": requirements}), usage_metadata=usage)


def test_last_attempt_obligation_failure_is_salvaged(tmp_path):
    """A first obligation failure on the final schema attempt no longer discards the whole plan."""
    tools = tools_for(tmp_path, {
        "src/llm/provider.py": "from typing import Protocol\nclass LlmProvider(Protocol):\n    def complete(self, prompt): ...\n",
        "src/llm/gemini.py": "from src.llm.provider import LlmProvider\nclass GeminiProvider(LlmProvider):\n    def complete(self, prompt): return 'x'\n",
        "src/app/gateway.py": "from src.llm.provider import LlmProvider\nclass Gateway:\n    def use(self, p): return True\n",
        "src/store/repo.py": "from typing import Protocol\nclass ItemStore(Protocol):\n    def save(self, item): ...\n",
        "src/store/memory.py": "from src.store.repo import ItemStore\nclass MemoryStore(ItemStore):\n    def save(self, item): return True\n",
        "src/app/service.py": "from src.store.repo import ItemStore\nclass Service:\n    def run(self, s): return True\n",
    })
    model = LastAttemptModel()
    execution = AbstractionExecution(model, AbstractionConfig(), tools, AbstractionRequest())
    update = asyncio.run(execution.plan_investigation(execution.initial_state()))
    plan = update["plan"]
    expected = [item["abstraction_name"] for item in model.contexts[0]["candidates"][:-1]]
    assert model.calls == 2
    assert [item.abstraction_name for item in plan.candidates] == expected
    assert any("salvaged" in item for item in plan.limitations)
    assert any("planning_invalid_question" in item for item in plan.limitations)
    assert any("planning_requirements_invalid" in item for item in plan.limitations)
    assert update["termination_reason"] == "planning_completed"
