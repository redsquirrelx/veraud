"""Full-output fingerprints captured from sprint2 commit ad4e0b3.

The pre-merge agent and the integrated agent were run against identical inputs,
rankings and provider responses. These expectations retain that exact behavior
without making tests depend on Git history or external providers/models.
"""

import asyncio
import hashlib
import json
from unittest.mock import patch

import pytest

from server.agents.functional_adequacy import agent as implementation
from server.agents.functional_adequacy.config import FunctionalAdequacyConfig
from server.agents.functional_adequacy.schemas import FunctionalAdequacyInput
from server.config.schemas import AgentSettings

REQUIREMENTS_INPUT = {
    "requirements": [{"requirement_id": "REQ-001", "description": "List items."}],
    "code_fragments": [{"fragment_id": "1", "file_path": "app.py:1-2", "code": "def list_items():\n    return []"}],
}
# Sprint 2: los fingerprints con evidencias (exploratory, requirements,
# invalid_llm) se regeneraron al añadir evidence_role a cada evidencia; sin
# esa clave, la salida coincide byte a byte con los valores anteriores.
CASES = {
    # EP-004: el fingerprint exploratorio se actualizó al añadir
    # document_references vacíos a CapabilityFinding (sin snapshot no hay
    # referencias documentales) y al eliminar las recomendaciones
    # automáticas del modo exploratorio (diff verificado campo a campo:
    # solo cambia recommendations, de lista a []).
    "exploratory": ({"code_fragments": [
        {"fragment_id": "1", "file_path": "app.py:1-3", "code": '@app.get("/items")\ndef list_items():\n    return []'},
        {"fragment_id": "2", "file_path": "service.py:1-2", "code": "def pending():\n    pass"},
    ]}, "38900c87491af3507c4d2a8c203a16e4fecf322d478f813253bb32f1b2814893"),
    # e1c5c6a añadió limitaciones de propagación visibles en el caso vacío,
    # pero no actualizó este fingerprint; se regeneró al valor verificado
    # (idéntico antes y después de las referencias documentales de EP-004)
    # y de nuevo al eliminar las recomendaciones exploratorias.
    "empty": ({}, "4ac93cd73d707c9253a7e94712d35b783f9046180b8a538171788452d1f5357b"),
    "requirements": (REQUIREMENTS_INPUT, "d871d05c5f164cc0e77e8697570110869831e668d96a63d1ddcd9b7bd3d101a1"),
    "missing_dependency": (REQUIREMENTS_INPUT, "db711edb1496b3d05249dd2fdb8603f6af60c1f8a8ede169419bb02c45b67af7"),
    "invalid_llm": (REQUIREMENTS_INPUT, "8dd1f27d20d0e105eca23ac5dffa857ae26af4a79435c5fd424ee8a8b9ee5829"),
}


class Scores(list):
    def argsort(self, descending=False):
        return sorted(range(len(self)), key=self.__getitem__, reverse=descending)


class Embeddings:
    def encode(self, values, **kwargs):
        return values


@pytest.mark.parametrize("case", CASES)
def test_full_agent_output_matches_pre_merge_branch(case):
    payload, expected = CASES[case]
    agent = implementation.FunctionalAdequacyAgent(
        AgentSettings(agent_id="functional_adequacy", timeout_seconds=120), model=None,
        config=FunctionalAdequacyConfig())

    async def generate(*args, **kwargs):
        return "not-json" if case == "invalid_llm" else '{"status":"cumple","justification":"Lists items."}'

    with (
        patch.object(implementation, "_get_sbert_model", return_value=Embeddings(),
            side_effect=implementation.SemanticRetrievalUnavailableError(implementation.SBERT_DEPENDENCY_ERROR)
            if case == "missing_dependency" else None),
        patch.object(implementation, "_cosine_similarity", return_value=[Scores([0.9])]),
        patch.object(implementation, "traced_generate", new=generate),
    ):
        result = asyncio.run(agent.run(FunctionalAdequacyInput.model_validate(payload))).model_dump(mode="json")
    serialized = json.dumps(result, ensure_ascii=False, sort_keys=True).encode()
    assert hashlib.sha256(serialized).hexdigest() == expected
