"""Synthetic example module with a denounced condition."""

import datetime


def tag() -> str:
    return f"ts:{datetime.datetime.now().isoformat()}"


def upper(value: str) -> str:
    return value.upper()
