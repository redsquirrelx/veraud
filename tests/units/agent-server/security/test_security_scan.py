"""Deterministic SAST rerun: additive endpoint over an immutable audited commit."""

import json
import subprocess
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from server.api import security_scan


@pytest.fixture
def audit_artifact(tmp_path, monkeypatch):
    repo = tmp_path / "checkout"
    repo.mkdir()
    subprocess.run(["git", "init", "-q", str(repo)], check=True)
    subprocess.run(["git", "-C", str(repo), "config", "user.email", "test@example.com"], check=True)
    subprocess.run(["git", "-C", str(repo), "config", "user.name", "Test"], check=True)
    (repo / "bad.ts").write_text("const q = `SELECT * FROM users WHERE id = ${id}`;\n", encoding="utf-8")
    (repo / "safe.py").write_text("value = 1\n", encoding="utf-8")
    subprocess.run(["git", "-C", str(repo), "add", "."], check=True)
    subprocess.run(["git", "-C", str(repo), "commit", "-qm", "fixture"], check=True)
    commit = subprocess.run(["git", "-C", str(repo), "rev-parse", "HEAD"], check=True,
        capture_output=True, text=True).stdout.strip()
    artifact = tmp_path / "artifacts" / "run-1"
    artifact.mkdir(parents=True)
    (artifact / "report.json").write_text(json.dumps({"identification": {
        "repository_location": str(repo), "revisions": [{"commit": commit}],
    }}), encoding="utf-8")
    monkeypatch.setattr(security_scan, "artifact_root", lambda: tmp_path / "artifacts")
    app = FastAPI()
    app.include_router(security_scan.router, prefix="/api/audits")
    return TestClient(app), artifact, commit


def test_security_scan_is_deterministic_and_uses_audited_commit(audit_artifact):
    client, artifact, commit = audit_artifact
    assert client.get("/api/audits/run-1/security-scan").json()["status"] == "not_run"
    first = client.post("/api/audits/run-1/security-scan", json={})
    assert first.status_code == 200, first.text
    summary = first.json()
    assert summary["status"] == "scanned"
    assert summary["termination_reason"] == "security_scan_completed"
    assert summary["baseline_commit"] == commit
    assert summary["checked_commit"] == commit
    assert summary["scanned_files"] == 2
    assert [item["rule_id"] for item in summary["findings"]] == ["SQLI-001"]
    assert summary["findings"][0]["file_path"].endswith("bad.ts")
    assert "DAST no ejecutado" in " ".join(summary["limitations"])
    second = client.post("/api/audits/run-1/security-scan", json={})
    assert second.json()["sha256"] == summary["sha256"]
    assert (artifact / "security-scan.json").is_file()
    downloaded = client.get("/api/audits/run-1/security-scan.json")
    assert downloaded.status_code == 200
    assert downloaded.json()["sha256"] == summary["sha256"]


def test_security_scan_ignores_working_tree_edits(audit_artifact):
    client, artifact, commit = audit_artifact
    first = client.post("/api/audits/run-1/security-scan", json={}).json()
    assert [item["rule_id"] for item in first["findings"]] == ["SQLI-001"]
    report = json.loads((artifact / "report.json").read_text(encoding="utf-8"))
    (Path(report["identification"]["repository_location"]) / "bad.ts").write_text(
        "const q = 'no interpolation';\n", encoding="utf-8")
    second = client.post("/api/audits/run-1/security-scan", json={}).json()
    assert second["checked_commit"] == commit
    assert [item["rule_id"] for item in second["findings"]] == ["SQLI-001"]
