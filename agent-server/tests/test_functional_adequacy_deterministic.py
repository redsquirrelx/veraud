"""Verificador determinista de Adecuación Funcional: sin LLM, sin red."""

import asyncio
from unittest.mock import patch

import pytest

from server.agents.functional_adequacy import agent as implementation
from server.agents.functional_adequacy.config import FunctionalAdequacyConfig
from server.agents.functional_adequacy.deterministic_verifier import verify_requirement
from server.agents.functional_adequacy.schemas import (
    CodeFragment,
    FunctionalAdequacyInput,
    FunctionalRequirement,
)
from server.config.schemas import AgentSettings

FRAGMENTS = [
    CodeFragment(fragment_id="t", file_path="tests/test_session.py:1-5",
                 code="def test_session():\n    assert 'Cookie' in response.vary"),
    CodeFragment(fragment_id="a", file_path="src/sessions.py:1-4",
                 code="def save_session(session, response):\n    response.vary.add('Cookie')"),
    CodeFragment(fragment_id="b", file_path="src/forms.py:1-3",
                 code="def platform_form():\n    return 'form'"),
]
SCORES = [0.9, 0.2, 0.4]


def verdict(terms, scores=SCORES):
    requirement = FunctionalRequirement(requirement_id="R", description="d", acceptance_terms=terms)
    return verify_requirement(requirement, FRAGMENTS, scores, top_k=5,
                              fulfilled_similarity=0.5, partial_similarity=0.3)


def test_all_terms_found_outside_tests_fulfils_with_traceable_evidence():
    result = verdict(["session", "vary", "Cookie"])
    assert result.status == "cumple"
    # El fragmento de pruebas tiene más similitud pero no es evidencia.
    assert result.evidence_indices == [1]
    assert "3/3" in result.justification and "src/sessions.py:1-4" in result.justification


def test_partial_and_missing_terms_use_whole_word_matching():
    assert verdict(["vary", "jsonschema"]).status == "evidencia_insuficiente"
    missing = verdict(["ORM", "alembic"])  # "ORM" no coincide con "form"/"platform".
    assert missing.status == "no_cumple"
    assert missing.evidence_indices == [2, 1]


@pytest.mark.parametrize(("best", "status"), [
    (0.5, "cumple"), (0.3, "evidencia_insuficiente"), (0.2999, "no_cumple"),
])
def test_similarity_thresholds_without_terms(best, status):
    assert verdict([], scores=[0.99, best, best - 0.1]).status == status


class Embeddings:
    def encode(self, values, **kwargs):
        return values


def test_agent_uses_no_llm_and_repeats_identical_output():
    payload = FunctionalAdequacyInput(
        requirements=[FunctionalRequirement(requirement_id="R", description="sesión",
                                            acceptance_terms=["vary", "Cookie"])],
        code_fragments=FRAGMENTS,
    )
    agent = implementation.FunctionalAdequacyAgent(
        AgentSettings(agent_id="functional_adequacy", timeout_seconds=30), model=None,
        config=FunctionalAdequacyConfig(verifier="deterministic"))

    async def forbidden(*args, **kwargs):
        raise AssertionError("El verificador determinista no debe llamar al LLM")

    # Similitudes con ruido por debajo del redondeo a 4 decimales.
    with (
        patch.object(implementation, "_get_sbert_model", return_value=Embeddings()),
        patch.object(implementation, "_cosine_similarity",
                     return_value=[[0.123449999, 0.6000000001, 0.6]]),
        patch.object(implementation, "traced_generate", new=forbidden),
    ):
        first = asyncio.run(agent.run(payload)).model_dump(mode="json")
        second = asyncio.run(agent.run(payload)).model_dump(mode="json")

    assert first == second
    [result] = first["results"]
    assert result["status"] == "cumple"
    assert [item["similarity"] for item in result["evidence"]] == [0.6]
    assert any("sin LLM" in item for item in first["limitations"])
