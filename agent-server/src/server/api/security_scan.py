"""Deterministic SAST rerun over the immutable commit recorded by an audit.

This is an additive companion to the verification-suite endpoint: it reads the
published report only for repository location and commit metadata, reconstructs
the tracked source at that exact revision with ``git archive`` and applies the
existing SAST rules. No model, credential, database or audit lifecycle is used.

The report's source evidence is deliberately redacted, so it is not a valid
input for scanning; the Git objects are the only source of truth here.
"""

from __future__ import annotations

import asyncio
import hashlib
import io
import json
import subprocess
import tarfile
import tempfile
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from server.agents.security.sast_scanner.agent import SASTScannerAgent
from server.app.audit_artifacts import _safe_run_id, artifact_root

router = APIRouter(tags=["Audits"])

_SCAN_SUFFIXES = (".py", ".js", ".java", ".ts", ".tsx")
_MAX_SOURCE_BYTES = 50 * 1024 * 1024
_MAX_SOURCE_FILES = 10_000


class SecurityScanRequest(BaseModel):
    attempt_id: str | None = Field(default=None, max_length=64)


class SecurityScanResponse(BaseModel):
    run_id: str
    scan_id: str | None = None
    status: str
    termination_reason: str
    baseline_commit: str | None = None
    checked_commit: str | None = None
    scanned_files: int = 0
    findings: list[dict] = []
    sha256: str | None = None
    summary_path: str | None = None
    result_path: str | None = None
    limitations: list[str] = []
    action: str = "scan"


def _safe(run_id: str) -> str:
    try:
        return _safe_run_id(run_id)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


def _artifact_dir(run_id: str) -> Path:
    root = artifact_root() / _safe(run_id)
    if not root.is_dir():
        raise HTTPException(status_code=404, detail=f"Audit artifacts for run {_safe(run_id)!r} not found")
    return root


def _summary_path(run_id: str) -> Path:
    return _artifact_dir(run_id) / "security-scan-summary.json"


def _result_path(run_id: str) -> Path:
    return _artifact_dir(run_id) / "security-scan.json"


def _load_metadata(run_id: str) -> tuple[Path, str]:
    root = _artifact_dir(run_id)
    report_path = root / "report.json"
    try:
        report = json.loads(report_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise HTTPException(status_code=422, detail=f"Audit artifact is unreadable: {error}") from error
    identification = report.get("identification") if isinstance(report, dict) else None
    repository = identification.get("repository_location") if isinstance(identification, dict) else None
    revisions = identification.get("revisions") if isinstance(identification, dict) else None
    commit = None
    if isinstance(revisions, list) and revisions and isinstance(revisions[0], dict):
        commit = revisions[0].get("commit")
    if not isinstance(repository, str) or not repository:
        raise HTTPException(status_code=422, detail="Audit artifact does not record a repository location")
    if not isinstance(commit, str) or len(commit) != 40 or any(c not in "0123456789abcdefABCDEF" for c in commit):
        raise HTTPException(status_code=422, detail="Audit artifact does not record a valid audited commit")
    return Path(repository), commit


def _extract_sources(repository: Path, commit: str, destination: Path) -> tuple[int, list[str]]:
    if not repository.is_dir():
        raise HTTPException(status_code=422, detail=f"Repository checkout not found: {repository}")
    try:
        archived = subprocess.run(
            ["git", "-C", str(repository), "archive", "--format=tar", commit],
            capture_output=True, timeout=120, check=False,
        )
    except (OSError, subprocess.SubprocessError) as error:
        raise HTTPException(status_code=422, detail=f"Could not read the audited commit: {error}") from error
    if archived.returncode:
        detail = archived.stderr.decode("utf-8", errors="replace").strip()[:400]
        raise HTTPException(status_code=422, detail=f"Could not read the audited commit: {detail}")
    limitations: list[str] = []
    count, total = 0, 0
    with tarfile.open(fileobj=io.BytesIO(archived.stdout), mode="r:") as archive:
        for member in archive:
            if not member.isfile() or not member.name.lower().endswith(_SCAN_SUFFIXES):
                continue
            if count >= _MAX_SOURCE_FILES or total + member.size > _MAX_SOURCE_BYTES:
                limitations.append(
                    f"Source extraction stopped at {count} files / {total} bytes; the remaining files were not scanned."
                )
                break
            data = archive.extractfile(member)
            if data is None:
                continue
            target = (destination / member.name).resolve()
            if not target.is_relative_to(destination.resolve()):
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data.read())
            count += 1
            total += member.size
    return count, limitations


def _scan(run_id: str, attempt: str | None) -> SecurityScanResponse:
    repository, commit = _load_metadata(run_id)
    with tempfile.TemporaryDirectory(prefix="veraud-security-scan-") as workspace:
        root = Path(workspace).resolve()
        scanned_files, limitations = _extract_sources(repository, commit, root)
        findings = SASTScannerAgent().scan_path(str(root))
        items = [{
            "rule_id": finding.rule_id,
            "rule_name": finding.rule_name,
            "severity": finding.severity,
            "category": finding.category,
            "owasp_category": finding.owasp_category,
            "file_path": Path(finding.file_path).resolve().relative_to(root).as_posix(),
            "line_number": finding.line_number,
            "snippet": finding.snippet,
            "matched_text": finding.matched_text,
        } for finding in findings]
        items.sort(key=lambda item: (item["file_path"], item["line_number"], item["rule_id"]))
    digest = hashlib.sha256(json.dumps(items, ensure_ascii=False, sort_keys=True,
        separators=(",", ":")).encode("utf-8")).hexdigest()
    limitations.extend([
        "Reglas heurísticas sobre una copia inmutable de los archivos rastreados en el commit auditado.",
        "DAST no ejecutado: este runner es determinista y no realiza pruebas dinámicas.",
    ])
    response = SecurityScanResponse(
        run_id=_safe(run_id), scan_id=attempt or uuid4().hex, status="scanned",
        termination_reason="security_scan_completed", baseline_commit=commit, checked_commit=commit,
        scanned_files=scanned_files, findings=items, sha256=digest,
        summary_path=str(_summary_path(run_id)), result_path=str(_result_path(run_id)),
        limitations=limitations,
    )
    _result_path(run_id).write_text(json.dumps({
        "schema_version": "veraud.security-scan.v1", "run_id": response.run_id,
        "scan_id": response.scan_id, "sha256": response.sha256, "commit": commit,
        "scanned_files": scanned_files, "generated_at": datetime.now(UTC).isoformat(),
        "findings": items, "limitations": limitations,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    _summary_path(run_id).write_text(response.model_dump_json(indent=2) + "\n", encoding="utf-8")
    return response


def _read_summary(run_id: str) -> SecurityScanResponse:
    path = _summary_path(run_id)
    if not path.is_file():
        return SecurityScanResponse(run_id=_safe(run_id), status="not_run",
            termination_reason="security_scan_not_run",
            limitations=["Ejecuta el escaneo SAST antes de leer sus resultados."])
    try:
        return SecurityScanResponse.model_validate_json(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise HTTPException(status_code=422, detail=f"Security scan summary is unreadable: {error}") from error


@router.post("/{run_id}/security-scan", response_model=SecurityScanResponse)
async def run_security_scan(run_id: str, body: SecurityScanRequest) -> SecurityScanResponse:
    _artifact_dir(run_id)
    return await asyncio.to_thread(_scan, run_id, body.attempt_id)


@router.get("/{run_id}/security-scan", response_model=SecurityScanResponse)
async def read_security_scan(run_id: str) -> SecurityScanResponse:
    _artifact_dir(run_id)
    return _read_summary(run_id)


@router.get("/{run_id}/security-scan.json")
async def download_security_scan(run_id: str):
    path = _result_path(run_id)
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Security scan has not been run yet")
    from starlette.responses import FileResponse
    return FileResponse(path, media_type="application/json", filename="security-scan.json")
