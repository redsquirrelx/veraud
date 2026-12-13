"""V2 state: the V1 documentary state plus resumable retrieval and coverage memory."""


from ..schemas import RetrievalCategory
from ..state import ArchitectureContextState


class ArchitectureContextV2State(ArchitectureContextState, total=False):
    """Additive state keys; every V1 key keeps its meaning."""

    # Non-blocking retrieval limitations retained for planning and coverage.
    retrieval_limitations: list[dict]
    skipped_sections: list[dict]
    # Read cursor per document so a limited read resumes instead of restarting.
    document_offsets: dict[str, int]
    # Assessment reuse: a category is re-asked only when its inputs change.
    coverage_fingerprints: dict[RetrievalCategory, str]
    coverage_reused: list[RetrievalCategory]
    # New sections processed in the latest extraction call.
    round_new_sections: int
    # Extraction problems that did not stop the exploration.
    extraction_failures: list[dict]
    # Failed attempts per section; two are enough before keeping the gap explicit.
    extraction_attempts: dict[str, int]
    # The planner could not produce a valid plan and no deterministic step remained.
    planning_stopped: bool
    # Categories forced through a fresh assessment at the end of the exploration.
    coverage_refresh_targets: list[RetrievalCategory]
