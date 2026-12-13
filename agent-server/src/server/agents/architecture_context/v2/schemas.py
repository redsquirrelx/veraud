"""V2 contracts layered on the canonical V1 schemas; the result shape is unchanged."""

from pydantic import Field

from ..schemas import (
    ArchitectureContextInput,
    ArchitectureContextResult,
    CategoryAssessment,
    KnowledgeClaim,
    KnowledgeEvidence,
    KnowledgeIssue,
    ReadTask,
    RetrievalCategory,
    RetrievalPlan,
    RetrievalRecord,
    SearchTask,
    SectionKnowledge,
    task_key,
)

__all__ = [
    "ArchitectureContextInput",
    "ArchitectureContextResult",
    "CategoryAssessment",
    "KnowledgeClaim",
    "KnowledgeEvidence",
    "KnowledgeIssue",
    "ReadTask",
    "RetrievalCategory",
    "RetrievalPlan",
    "RetrievalRecord",
    "RetrievalRecordV2",
    "SearchTask",
    "SectionKnowledge",
    "task_key",
]


class RetrievalRecordV2(RetrievalRecord):
    """A retrieval outcome that can resume a bounded read at a later offset.

    The canonical V1 record keeps its meaning; V2 adds the resume cursor so a
    read stopped by a response/character allowance is continued in a later
    round instead of being lost.
    """

    next_offset: int | None = Field(
        default=None,
        ge=0,
        description="Next section offset for a resumable read; null when the read completed.",
    )
