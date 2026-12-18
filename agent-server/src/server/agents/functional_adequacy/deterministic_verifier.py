"""Verificación de requisitos sin LLM: misma entrada, misma clasificación.

Reglas (en este orden):

1. Solo cuentan como evidencia los fragmentos de implementación; los de
   pruebas se descartan porque no demuestran que el producto implemente
   el requisito.
2. Si el requisito declara ``acceptance_terms``, cada término se busca como
   palabra completa, sin distinguir mayúsculas. La evidencia se elige con una
   cobertura voraz: primero el fragmento que aporta más términos nuevos,
   desempatando por similitud SBERT y después por posición. Todos los términos
   encontrados => ``cumple``; algunos => ``evidencia_insuficiente`` (parcial);
   ninguno => ``no_cumple``.
3. Sin términos se usa la mayor similitud SBERT redondeada frente a dos
   umbrales configurables.
"""

from __future__ import annotations

import re
from collections.abc import Sequence
from dataclasses import dataclass

from .evidence_roles import is_test_path
from .schemas import CodeFragment, ComplianceStatus, FunctionalRequirement

DETERMINISTIC_LIMITATION = (
    "Verificación determinista sin LLM: la clasificación aplica reglas "
    "explícitas sobre términos de aceptación y similitud semántica. Encontrar "
    "los términos en el código no demuestra que el comportamiento sea correcto "
    "en ejecución."
)


@dataclass(frozen=True)
class DeterministicVerdict:
    status: ComplianceStatus
    justification: str
    evidence_indices: list[int]


def _term_pattern(term: str) -> re.Pattern[str]:
    # Palabra completa: "ORM" no debe coincidir con "form" ni "platform".
    return re.compile(rf"(?<![A-Za-z0-9_]){re.escape(term)}(?![A-Za-z0-9_])", re.IGNORECASE)


def _location(fragment: CodeFragment) -> str:
    return fragment.file_path


def _unique_terms(terms: Sequence[str]) -> list[str]:
    seen: set[str] = set()
    unique = []
    for term in terms:
        key = term.strip().lower()
        if key and key not in seen:
            seen.add(key)
            unique.append(term.strip())
    return unique


def verify_requirement(
    requirement: FunctionalRequirement,
    fragments: Sequence[CodeFragment],
    scores: Sequence[float],
    *,
    top_k: int,
    fulfilled_similarity: float,
    partial_similarity: float,
) -> DeterministicVerdict:
    implementation = [
        index for index, fragment in enumerate(fragments)
        if not is_test_path(fragment.file_path.rsplit(":", 1)[0])
    ]
    if not implementation:
        return DeterministicVerdict(
            "evidencia_insuficiente",
            "Verificación determinista: no hay fragmentos de implementación "
            "(fuera de pruebas) que evaluar.",
            [],
        )

    def rank(index: int) -> tuple[float, int]:
        return (-scores[index], index)

    terms = _unique_terms(requirement.acceptance_terms)
    if terms:
        patterns = {term: _term_pattern(term) for term in terms}
        matches = {
            index: frozenset(
                term for term, pattern in patterns.items()
                if pattern.search(fragments[index].code)
            )
            for index in implementation
        }
        found = set().union(*matches.values())
        selected: list[int] = []
        covered: set[str] = set()
        while len(selected) < top_k:
            remaining = [index for index in implementation if index not in selected]
            if not remaining:
                break
            best = min(remaining, key=lambda index: (-len(matches[index] - covered), *rank(index)))
            if not matches[best] - covered:
                break
            selected.append(best)
            covered |= matches[best]

        ordered_found = [term for term in terms if term in found]
        missing = [term for term in terms if term not in found]
        if not missing:
            status: ComplianceStatus = "cumple"
        elif ordered_found:
            status = "evidencia_insuficiente"
        else:
            status = "no_cumple"
            selected = sorted(implementation, key=rank)[:top_k]

        detail = "; ".join(
            f"{_location(fragments[index])} ({', '.join(t for t in terms if t in matches[index])})"
            for index in selected
            if matches[index]
        )
        justification = (
            "Verificación determinista por términos de aceptación: "
            f"{len(ordered_found)}/{len(terms)} encontrados"
            + (f" [{', '.join(ordered_found)}]" if ordered_found else "")
            + (f"; faltan [{', '.join(missing)}]" if missing else "")
            + "."
            + (f" Evidencia: {detail}." if detail else
               " Se adjuntan los fragmentos más similares como contexto.")
        )
        return DeterministicVerdict(status, justification, selected)

    selected = sorted(implementation, key=rank)[:top_k]
    best = scores[selected[0]]
    if best >= fulfilled_similarity:
        status = "cumple"
    elif best >= partial_similarity:
        status = "evidencia_insuficiente"
    else:
        status = "no_cumple"
    justification = (
        "Verificación determinista por similitud (el requisito no declara "
        f"términos de aceptación): similitud máxima {best} en "
        f"{_location(fragments[selected[0]])}; umbrales cumple >= "
        f"{fulfilled_similarity}, parcial >= {partial_similarity}."
    )
    return DeterministicVerdict(status, justification, selected)

