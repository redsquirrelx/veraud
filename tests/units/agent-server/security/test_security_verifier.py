"""SecurityVerifierAgent: fundamento de vulnerabilidades, semilla e informe de evidencias."""

import hashlib
import json
import shutil
from pathlib import Path

import pytest
from docx import Document

from server.agents.security.security_verifier import SecurityVerifierAgent
from server.agents.security.security_verifier.evidence_report import (
    generate,
    scan_repository,
)

BENCHMARK = Path(__file__).parents[4] / "agent-server" / "src/server/agents/security/evaluation/benchmark"
SECRET = "S3cr3tPass"


def place(root: Path, case: str, variant: str, name: str, folder: str = ".") -> Path:
    target = root / folder / name
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(BENCHMARK / case / variant / name, target)
    return target


@pytest.fixture
def repository(tmp_path):
    root = tmp_path / "repo"
    place(root, "V01", "vulnerable", "users.py", "app/db")
    place(root, "V08", "vulnerable", "settings.py", "app")
    place(root, "V11", "vulnerable", "requirements.txt")
    place(root, "S01", "safe", "users_safe.py", "app/db")
    return root


def digest(root: Path) -> str:
    return hashlib.sha256(b"".join(p.read_bytes() for p in sorted(root.rglob("*")) if p.is_file())).hexdigest()


def by_rule(report):
    return {review["rule_id"]: review for review in report["findings_status"]}


def test_confirmed_vulnerabilities_carry_the_test_code_that_found_them(repository):
    reviews = by_rule(SecurityVerifierAgent(str(repository)).review_all_findings(scan_repository(repository)))
    sqli = reviews["SQLI-001"]
    assert sqli["status"] == "PERSISTS"
    assert sqli["evidence"]["outcome"] == "failed" and "get_user" in sqli["evidence"]["test_code"]
    assert sqli["detection"]["outcome"] == "passed" and "PATTERN" in sqli["detection"]["code"]
    assert reviews["CVE-2021-33503"]["evidence"]["test_kind"] == "integración"


def test_secrets_are_confirmed_by_a_black_box_test_without_exposing_the_value(repository):
    secret = by_rule(SecurityVerifierAgent(str(repository)).review_all_findings(scan_repository(repository)))["SEC-PWD-003"]
    assert secret["status"] == "PERSISTS"
    assert secret["evidence"]["test_kind"] == "caja negra" and secret["evidence"]["outcome"] == "failed"
    assert "DB_PASSWORD" in secret["evidence"]["test_code"]
    assert SECRET not in json.dumps(secret)


def test_seed_reexecutes_only_changed_files_and_resolved_findings_drop_the_code(repository, tmp_path):
    reviewer, seed = SecurityVerifierAgent(str(repository)), tmp_path / "seed.json"
    reviewer.create_seed(scan_repository(repository), seed)
    place(repository, "V01", "patch_ok", "users.py", "app/db")
    report = reviewer.review_from_seed(seed)
    reviews = by_rule(report)
    assert report["summary"]["re_executed"] == 1 and report["summary"]["reused_from_seed"] == 2
    assert reviews["SEC-PWD-003"]["evidence"]["previous"]["test_kind"] == "caja negra"
    assert reviews["SQLI-001"]["status"] == "RESOLVED" and "test_code" not in reviews["SQLI-001"]["evidence"]
    assert reviews["CVE-2021-33503"]["evidence"]["previous"]["test_code"]


def test_evidence_report_is_read_only_and_documents_the_basis(repository, tmp_path):
    before = digest(repository)
    output = tmp_path / "informe.docx"
    generate(repository, output, tmp_path / "evidencias.json")
    assert digest(repository) == before
    text = "\n".join([p.text for p in Document(output).paragraphs]
                     + [c.text for t in Document(output).tables for row in t.rows for c in row.cells])
    assert "Prueba de integración que confirma la vulnerabilidad" in text
    assert "Prueba de caja negra que confirma la vulnerabilidad" in text and SECRET not in text
    with pytest.raises(ValueError, match="solo lectura"):
        generate(repository, repository / "informe.docx")
