"""V2 policy: generous backstops, prompt compaction and assessment reuse."""

from typing import ClassVar

from pydantic import Field

from config.agents.budgets import SourceLineConfig, SourceReadConfig

from ..config import ArchitectureContextConfig


class ArchitectureContextV2Config(
    ArchitectureContextConfig, SourceReadConfig, SourceLineConfig
):
    """Raise existing ceilings and add compaction/reuse controls.

    The execution budgets remain the shared runtime contract; V2 only makes
    them generous enough that the documentary exploration finishes by
    reaching a natural stop (empty plan, no new assertions) instead of an
    early ceiling.
    """

    defaults: ClassVar = {
        "max_iterations": 100,
        "max_model_calls": 96,
        "max_tool_calls": 96,
        "max_total_tokens": 300_000,
        # Headroom so a batch is bounded by sections, not by output truncation.
        "max_output_tokens": 32_000,
        # Coverage first: a bounded detail review is preferred over a silent gap.
        "max_detail_reviews": 12,
    }
    # max_iterations is a runaway backstop, not an exploration policy: V2 lets a
    # large repository finish reading its catalog before the ceiling applies.
    bounds: ClassVar = {
        "max_iterations": {"le": 200},
        "max_detail_reviews": {"le": 32},
    }
    max_section_attempts: int = Field(
        default=3,
        ge=1,
        le=6,
        description="Extraction attempts for one section before keeping its gap explicit.",
    )
    reuse_unchanged_assessments: bool = Field(
        default=True,
        description="Reuse a category assessment when its claims, issues and section states did not change.",
    )
    max_coverage_catalog_characters: int = Field(
        default=16_000,
        ge=0,
        description="Character allowance for catalog metadata in one coverage request; excess metadata is summarized, never source text.",
    )
    max_coverage_issues: int = Field(
        default=200,
        ge=0,
        description="Maximum documentary issues forwarded to one coverage request; the omitted count is explicit.",
    )
    max_claims_per_category: int | None = Field(
        default=None,
        ge=8,
        le=1000,
        description="Optional cap on claims sent to one coverage request. Null keeps every claim; retained knowledge is never capped.",
    )
