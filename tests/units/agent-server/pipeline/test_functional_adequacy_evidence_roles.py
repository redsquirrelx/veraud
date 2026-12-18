import pytest

from server.agents.functional_adequacy.evidence_roles import evidence_role
from server.agents.functional_adequacy.schemas import CodeEvidence, EvidenceLocation


@pytest.mark.parametrize(
    ("path", "role"),
    [
        ("src/flask/app.py", "implementation"),
        ("src/flask/app.py:81-128", "implementation"),
        ("fastapi/routing.py:1-80", "implementation"),
        ("tests/test_basic.py", "test"),
        ("src/pkg/tests/helpers.py:1-10", "test"),
        ("pkg/client.spec.ts", "test"),
        ("docs_src/first_steps/tutorial001.py:1-8", "documentation"),
        ("docs/conf.py", "documentation"),
        ("examples/tutorial/flaskr/__init__.py", "documentation"),
        ("README.md", "documentation"),
        ("CHANGES.rst", "documentation"),
        ("pyproject.toml", "implementation"),
        ("src/docstrings.py", "implementation"),
    ],
)
def test_evidence_role_follows_the_cited_path(path, role):
    assert evidence_role(path) == role


def test_tests_inside_documentation_count_as_tests():
    assert evidence_role("docs_src/tests/test_tutorial001.py") == "test"


def test_evidence_models_serialize_their_role():
    code = CodeEvidence(fragment_id="f", file_path="docs_src/app.py:1-3", similarity=0.5)
    location = EvidenceLocation(file_path="src/app.py", start_line=1, end_line=3)

    assert code.model_dump(mode="json")["evidence_role"] == "documentation"
    assert location.model_dump(mode="json")["evidence_role"] == "implementation"
    assert CodeEvidence.model_validate(code.model_dump(mode="json")) == code
