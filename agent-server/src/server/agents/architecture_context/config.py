"""Bounded documentary exploration with evidence-guided follow-up rounds."""

from typing import ClassVar

from pydantic import Field

from config.agents import InvestigationConfig


class ArchitectureContextConfig(InvestigationConfig):
    defaults: ClassVar = {"max_iterations": 3}
    maximize_claim_diversity: bool = Field(
        default=True,
        description="Explore additional documentary facts even in sufficiently covered categories, within existing execution limits.",
    )
    max_detail_reviews: int = Field(
        default=2, ge=0, le=8,
        description="Maximum individual table/sequence detail reviews across the complete exploration.",
    )
