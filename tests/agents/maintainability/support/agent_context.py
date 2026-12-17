"""Contexto offline de la suite de agentes (copia local, sin dependencias de tests/units).

Procedencia: adaptado de ``tests/units/agent-server/architecture/``
(``test_architecture_boundary_doc_driven_investigation.py`` y
``test_architecture_boundary_doc_driven_planning.py``) para que esta suite
tenga su propio contexto y pueda ejecutarse de forma autocontenida.
"""

import json
import os
import subprocess
from pathlib import Path
from typing import get_args

from langchain_core.messages import AIMessage

from server.agents.architecture_context.schemas import (
    ArchitectureContextResult,
    KnowledgeClaim,
    RetrievalCategory,
)
from server.runtimes.repository.context import RepositoryContext
from server.runtimes.repository.schemas import ExecutionBudget, RepositoryInput
from server.runtimes.repository.tools import RepositoryToolset
from server.services.document_indexing import DocumentRecord, IndexReference
from server.services.document_indexing.service import identifier
from server.services.repository_analysis import RepositoryAnalysisService


def verified_tools(tmp_path, contents):
    """Checkout con git real y snapshot de solo lectura para los agentes V2.

    Determinista entre máquinas: escribe con LF, fija identidad y fechas del
    commit y desactiva la conversión de fin de línea de git.
    """
    root = tmp_path / "repo"
    root.mkdir()
    for path, text in contents.items():
        target = root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8", newline="\n")
    env = {
        **os.environ,
        "GIT_AUTHOR_NAME": "Tests",
        "GIT_AUTHOR_EMAIL": "tests@example.invalid",
        "GIT_COMMITTER_NAME": "Tests",
        "GIT_COMMITTER_EMAIL": "tests@example.invalid",
        "GIT_AUTHOR_DATE": "2000-01-01T00:00:00 +0000",
        "GIT_COMMITTER_DATE": "2000-01-01T00:00:00 +0000",
    }
    for args in (
        ["init", "-q"],
        ["config", "core.autocrlf", "false"],
        ["config", "core.fileMode", "false"],
        ["add", "."],
        ["commit", "-qm", "fixture"],
    ):
        subprocess.run(
            ["git", "-C", str(root), *args],
            check=True,
            capture_output=True,
            env=env,
        )
    snapshot = RepositoryAnalysisService().analyze_sync(root)
    return RepositoryToolset(
        RepositoryContext(
            snapshot,
            RepositoryInput(
                snapshot_hash=snapshot.repository.snapshot_hash,
                budget=ExecutionBudget(max_input_tokens_per_call=50_000),
            ),
        ),
        workspace_root=tmp_path,
    )


class Model:
    """Modelo simulado: registra cada payload y responde sin contactar proveedores."""

    def __init__(self, decide):
        self.decide, self.contexts = decide, []

    def bind_tools(self, tools):
        return self

    async def ainvoke(self, messages, **kwargs):
        payload = json.loads(messages[1].content)
        self.contexts.append(payload)
        value = (
            {"opportunity_ids": [payload["opportunities"][0]["id"]]}
            if "opportunities" in payload
            else self.decide(payload)
        )
        return AIMessage(
            content=json.dumps(value),
            usage_metadata={
                "input_tokens": 100,
                "output_tokens": 100,
                "total_tokens": 200,
            },
        )


def close(payload, statuses=None, *, status="no_finding", candidate=False):
    """Cierre determinista de la investigación documental con citas de código."""
    source = [ref for ref in payload["evidence"] if ref["kind"] == "source"]
    ids, paths = (
        [ref["id"] for ref in source],
        list(dict.fromkeys(ref["path"] for ref in source)),
    )
    assessments = [
        {
            "claim_id": key,
            "status": outcome,
            "rationale": "The architectural dependency clause applies only to this interaction; inspected construction and use establish the local mechanism, not business correctness.",
            "code_evidence_ids": ids,
            "scope_paths": paths,
            "exceptions_examined": [
                "Observed construction, not a type-only annotation."
            ],
            "limitations": [
                "Only this local portion was inspected; other owners remain unexamined."
            ],
        }
        for key, outcome in (statuses or {}).items()
    ]
    result = {
        "investigation_id": payload["investigation"]["id"],
        "status": status,
        "summary": "Local architectural investigation.",
        "justification": "The source shows an actual constructor dependency, not merely an absent edge.",
        "components": paths,
        "evidence_ids": ids,
        "claim_assessments": assessments,
        "limitations": ["This is a bounded local inspection."],
    }
    if candidate:
        contradicted = [
            key for key, outcome in statuses.items() if outcome == "contradicted"
        ]
        result["candidates"] = [
            {
                "id": "local-candidate",
                "criterion_id": payload["criteria"][0]["id"],
                "title": "Potential forbidden concrete dependency",
                "description": "The consumer constructs the concrete provider.",
                "kind": "design_observation",
                "components": paths,
                "evidence_ids": ids,
                "justification": "Applicable documented prohibition contrasted with source implementation and use.",
                "modularity_impact": "Potential boundary contradiction only.",
                "severity": "low",
                "confidence": 0.7,
                "recommendation": "Review the intended contract and any exception.",
                "inferred_boundary": "The supplied rule prohibits this directed concrete dependency.",
                "contradictory_dependency": "use constructs Store directly.",
                "technical_basis": "Both source files inspected; no type-only exception in this local use.",
                "document_claim_ids": contradicted,
            }
        ]
    return {"action": "close", "conclusion": result}


def assess_all(payload, outcome="supported", **kwargs):
    """Cierra todas las afirmaciones documentales del payload con el mismo resultado."""
    return close(
        payload,
        {key: outcome for key in payload["documentary_context"]["claims"]},
        **kwargs,
    )


def claim(statement="app.api must not depend on app.store implementations.", **updates):
    """Afirmación documental sintética con procedencia explícita."""
    return KnowledgeClaim.model_validate(
        {
            "category": "constraints",
            "subject": "app.api",
            "statement": statement,
            "related_subjects": ["app.store"],
            "certainty": "explicit",
            "section_ids": ["s1"],
            "reasoning": "An adopted dependency boundary.",
            "constraint": "prohibited",
            "evidence": [
                {
                    "section_id": "s1",
                    "start_line": 1,
                    "end_line": 1,
                    "quote": "Documented obligation.\n",
                }
            ],
            **updates,
        }
    )


def context(tools, claims, **updates):
    """Contexto arquitectónico documental atado al snapshot del checkout."""
    snapshot = tools.accessible_snapshot
    index = IndexReference(
        index_id="index",
        # Identidad por contenido, no por la ruta absoluta del checkout.
        repository_id=identifier(snapshot.repository.name, snapshot.repository.snapshot_hash),
        commit=snapshot.repository.commit,
    )
    return ArchitectureContextResult.model_validate(
        {
            "document_index": index,
            "knowledge": claims,
            "knowledge_issues": [],
            "covered_categories": [],
            "pending_categories": list(get_args(RetrievalCategory)),
            "evaluated_categories": list(get_args(RetrievalCategory)),
            "coverage_assessment_status": "completed",
            "consulted_documents": [
                DocumentRecord(
                    **index.model_dump(),
                    path="docs/rules.md",
                    content_hash="hash",
                    line_count=10,
                )
            ],
            "section_paths": {"s1": "docs/rules.md", "s2": "docs/rules.md"},
            "validation_errors": [],
            "execution_status": "partial",
            "finalization_reason": "incomplete_coverage",
            **updates,
        }
    )


def context_from_packaged(tools, raw, extra_claims=()):
    """Contexto empaquetado (archivo de la suite) rebindeado al snapshot temporal.

    Los section_id del JSON son hashes de contenido+ruta y se conservan; el
    repository_id se deriva del contenido del snapshot (no de la ruta) y el
    commit corresponde al checkout temporal, igual que en los notebooks de
    validación, que verifican el contexto contra el commit exacto.
    """
    root = Path(tools.accessible_snapshot.repository.root_path).resolve()
    snapshot = tools.accessible_snapshot
    claims = [KnowledgeClaim.model_validate(item) for item in raw["knowledge"]]
    claims.extend(extra_claims)
    section_paths = {
        section_id: path
        for section_id, path in raw.get("section_paths", {}).items()
        if (root / path).is_file()
    }
    # Las claims extra de soporte usan la sección sintética s1 de claim().
    section_paths.setdefault("s1", "docs/architecture/03-rules.md")
    index = IndexReference(
        index_id="index",
        # Identidad por contenido, no por la ruta absoluta del checkout.
        repository_id=identifier(snapshot.repository.name, snapshot.repository.snapshot_hash),
        commit=snapshot.repository.commit,
    )
    consulted = [
        DocumentRecord(
            **index.model_dump(),
            path=item["path"],
            content_hash=item["content_hash"],
            line_count=item["line_count"],
        )
        for item in raw.get("consulted_documents", [])
        if (root / item["path"]).is_file()
    ]
    return context(
        tools,
        claims,
        section_paths=section_paths,
        consulted_documents=consulted,
        covered_categories=raw.get("covered_categories", []),
        pending_categories=raw.get("pending_categories", []),
        evaluated_categories=raw.get("evaluated_categories", []),
        coverage_assessment_status=raw.get("coverage_assessment_status", "completed"),
        execution_status=raw.get("execution_status", "partial"),
        finalization_reason=raw.get("finalization_reason", "incomplete_coverage"),
    )
