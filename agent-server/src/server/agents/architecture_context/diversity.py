"""Deterministic assertion accounting, not semantic similarity or coverage judgment."""


def assertion_key(claim):
    return (
        claim.category,
        " ".join(claim.subject.casefold().split()),
        " ".join(claim.statement.casefold().split()),
        claim.certainty,
        claim.constraint,
    )
