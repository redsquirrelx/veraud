"""Compose agent result folders into one unified verification-suite ZIP.

Each agent exports tests, a manifest and a report to a timestamped folder.
The composition copies those sources into a fresh, template-provided root,
rewrites the manifest (union of verifications, generator-aware ``group``
tagging), renders one combined report, resolves one ``uv.lock`` and writes the
unified ZIP. Deterministic and offline; called by the verification-suite
composition only.
"""

import json
import shutil
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

from .classification import load_categories
from .zip_pack import copy_templates, stage_suite_root, try_uv_lock, write_suite_zip

DEFAULT_GROUP = "other"

__all__ = ["AgentArtifact", "compose_suite_zip", "load_agent_directory"]


@dataclass
class AgentArtifact:
    generator: str
    artifact_dir: Path
    manifest: dict
    suite_id: str
    termination_reason: str = ""
    validation_status: str = "not_run"
    limitations: list[str] = field(default_factory=list)
    verification_results: list[dict] = field(default_factory=list)

    @property
    def verification_count(self) -> int:
        return len(self.manifest.get("verifications", []))


def load_agent_directory(artifact_dir: str | Path, generator: str, *, termination_reason: str = "",
                         validation_status: str = "not_run", limitations: list[str] | None = None,
                         verification_results: list[dict] | None = None) -> AgentArtifact:
    artifact_dir = Path(artifact_dir).resolve()
    manifest = json.loads((artifact_dir / "manifest.json").read_text(encoding="utf-8"))
    limitations = list(limitations if limitations is not None else manifest.get("limitations", []))
    return AgentArtifact(
        generator=generator,
        artifact_dir=artifact_dir,
        manifest=manifest,
        suite_id=str(manifest.get("suite_id") or "unknown"),
        termination_reason=termination_reason,
        validation_status=validation_status,
        limitations=limitations,
        verification_results=list(verification_results or []),
    )


def _copy_artifact_tests(artifact: AgentArtifact, root: Path, classifications: dict[str, dict],
                         mapped_paths: dict[str, str], claimed: dict[Path, tuple[bytes, str]],
                         renamed: set[str]) -> None:
    source_tests = (artifact.artifact_dir / "tests").resolve()
    entries = artifact.manifest.get("verifications", [])
    if not source_tests.is_dir():
        if entries:
            raise ValueError(f"Artifact has verifications but no tests directory: {artifact.artifact_dir}")
        return

    def category_for(entry: dict) -> str:
        item = classifications.get(f"{artifact.generator}:{entry.get('test_path')}", {})
        category = item.get("category")
        return category if isinstance(category, str) and category in load_categories() else "unclassified"

    entry_paths: set[Path] = set()
    for entry in entries:
        old_path = Path(entry["test_path"])
        try:
            relative = old_path.relative_to("tests")
        except ValueError as error:
            raise ValueError(f"Verification test path must be relative to tests/: {old_path}") from error
        if relative.is_absolute() or ".." in relative.parts:
            raise ValueError(f"Verification test path escapes tests/: {old_path}")
        entry_paths.add(relative)
        source = (artifact.artifact_dir / old_path).resolve()
        if not source.is_relative_to(source_tests) or not source.is_file():
            raise ValueError(f"Verification test path is missing or escapes artifact: {old_path}")

        category = category_for(entry)
        destination = root / "tests" / category / relative
        content = source.read_bytes()
        prior = claimed.get(destination)
        if prior is not None and prior[1] != "test":
            raise ValueError(f"Test path collides with a support file: {destination.relative_to(root)}")
        if prior is not None and prior[0] != content:
            original = destination
            suffix = 2
            while destination in claimed:
                destination = original.with_name(_collision_filename(original.name, suffix))
                suffix += 1
            renamed.add(f"{original.relative_to(root).as_posix()} -> {destination.relative_to(root).as_posix()}")
            prior = None
        if prior is None:
            claimed[destination] = (content, "test")
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(content)
        mapped_paths[f"{artifact.generator}:{entry['verification_id']}"] = destination.relative_to(root).as_posix()

    # Preserve helpers/resources at the same category-relative path; share only identical content.
    categories = {category_for(entry) for entry in entries}
    for category in categories:
        for source in source_tests.rglob("*"):
            if not source.is_file():
                continue
            resolved = source.resolve()
            if not resolved.is_relative_to(source_tests):
                raise ValueError(f"Support file escapes artifact tests/: {source}")
            relative = source.relative_to(source_tests)
            if relative in entry_paths:
                continue
            destination = root / "tests" / category / relative
            content = resolved.read_bytes()
            prior = claimed.get(destination)
            if prior is not None:
                if prior[0] == content and prior[1] == "support":
                    continue
                raise ValueError(f"Conflicting support-file path in verification category: {destination.relative_to(root)}")
            claimed[destination] = (content, "support")
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(content)


def _collision_filename(filename: str, suffix: int) -> str:
    for marker in (".test.", ".spec."):
        if marker in filename:
            stem, extension = filename.rsplit(marker, 1)
            return f"{stem}__{suffix}{marker}{extension}"
    path = Path(filename)
    return f"{path.stem}__{suffix}{path.suffix}"


def _generator_label(generator: str) -> str:
    return {"finding_test_generation": "Mantenibilidad",
            "testability_probe": "Testabilidad"}.get(generator, generator)


def _report_markdown(audit_id: str, source_commit: str, suite_id: str,
                     manifest: dict, agent_docs: dict[str, str],
                     generators: list[str]) -> str:
    verifications = manifest.get("verifications", [])
    groups: dict[str, int] = {}
    for verification in verifications:
        group = verification.get("group") or DEFAULT_GROUP
        groups[group] = groups.get(group, 0) + 1
    lines = [
        f"# Verification report — auditoría {audit_id}",
        "",
        "| | |",
        "|---|---|",
        f"| **Auditoría** | `{audit_id}` |",
        f"| **Commit fuente** | `{source_commit or 'desconocido'}` |",
        f"| **Generada** | {datetime.now(UTC).isoformat(timespec='seconds')} |",
        f"| **Suite** | `{suite_id}` · generador `tallercito-verification-suite` |",
        f"| **Verificaciones** | {len(verifications)} ({', '.join(f'{count} {name}' for name, count in sorted(groups.items())) or 'sin verificaciones'}) |",
        f"| **Generadores** | {', '.join(dict.fromkeys(_generator_label(item) for item in generators))} |",
        "",
        ("> **Importante:** esta suite comprueba condiciones concretas de hallazgos ya identificados. "
         "No revisa ni corrige el código auditado, ni cambia el `verification_status` de ningún hallazgo. "
         "Un pase aislado solo indica que la condición no se observó en ese alcance; nunca prueba una corrección (`INCONCLUSIVE`)."),
        "",
        "## Cómo ejecutar esta suite",
        "",
        "```sh",
        "./run.sh                    # Todas las verificaciones",
        "./run.sh --list-groups      # Grupos presentes en el manifiesto",
        "./run.sh --only testability # Solo un subconjunto (grupo)",
        "```",
        "",
        "## Índice de verificaciones",
        "",
        "| Verificación | Categoría | Grupo | Generador | Hallazgo | Condición |",
        "|---|---|---|---|---|---|",
    ]
    for verification in verifications:
        generator = verification.get("generator", "")
        condition = (verification.get("condition") or verification.get("covered_property") or "").replace("|", "\\|").replace("\n", " ")[:160]
        lines.append(f"| `{verification.get('verification_id')}` | `{verification.get('category') or 'other'}` | "
                     f"`{verification.get('group') or DEFAULT_GROUP}` | "
                     f"{_generator_label(generator)} | `{verification.get('finding_id')}` | {condition} |")
    lines.append("")
    if agent_docs:
        for generator, body in agent_docs.items():
            lines += [f"## Detalle — {_generator_label(generator)}", "", body, ""]
    if manifest.get("limitations"):
        lines += ["## Limitaciones declaradas", "", *[f"- {item}" for item in dict.fromkeys(manifest["limitations"])], ""]
    return "\n".join(lines)


def build_empty_suite(output_zip: str | Path, *, audit_id: str, source_commit: str) -> tuple[dict, list[str]]:
    """Empty-but-valid unified suite for audits with zero findings."""

    output_zip = Path(output_zip)
    output_zip.parent.mkdir(parents=True, exist_ok=True)
    stage, root = stage_suite_root()
    try:
        copy_templates(root, readme_replacements={
            "__AUDIT_ID__": str(audit_id),
            "__SOURCE_COMMIT__": str(source_commit or ""),
        })
        manifest = {
            "schema_version": "1.1",
            "generator": "tallercito-verification-suite",
            "generator_version": "1.0",
            "audit_id": str(audit_id),
            "source_commit": str(source_commit or ""),
            "suite_id": f"audit-{str(audit_id)[:32]}-empty",
            "runner": "uv",
            "root_layout": ".tallercito",
            "language": "python",
            "framework": "pytest",
            "verifications": [],
            "limitations": [("No findings were received for this audit; the suite contains nothing to verify. "
                             "This does not certify the repository is defect-free.")],
        }
        (root / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
                                             encoding="utf-8")
        write_suite_zip(stage, root, output_zip)
        return manifest, list(manifest["limitations"])
    finally:
        shutil.rmtree(stage, ignore_errors=True)


def compose_suite_zip(output_zip: str | Path, artifacts: list[AgentArtifact], *,
                      audit_id: str, source_commit: str,
                      verification_groups: dict[str, str],
                      classifications: dict[str, dict] | None = None,
                      verification_criteria: dict[str, str | None] | None = None,
                      extra_limitations: list[str] | None = None) -> tuple[dict, list[str]]:
    """Organize agent result folders and build the one unified suite ZIP."""
    if not artifacts:
        raise ValueError("compose_suite_zip requires at least one agent artifact")
    output_zip = Path(output_zip)
    output_zip.parent.mkdir(parents=True, exist_ok=True)

    from datetime import (
        datetime as _datetime,  # local alias: avoid shadowing in embedded f-strings
    )

    suite_id = f"audit-{str(audit_id).replace('-', '_')[:32]}-{_datetime.now(UTC).strftime('%Y%m%d%H%M%S')}"
    stage, root = stage_suite_root()
    copy_templates(root, readme_replacements={
        "__AUDIT_ID__": str(audit_id),
        "__SOURCE_COMMIT__": str(source_commit or ""),
    })
    agent_docs: dict[str, str] = {}
    try:
        path_by_verification: dict[str, str] = {}
        claimed_paths: dict[Path, tuple[bytes, str]] = {}
        renamed_paths: set[str] = set()
        classification_map = classifications or {}
        for artifact in sorted(artifacts, key=lambda item: item.generator):
            _copy_artifact_tests(artifact, root, classification_map, path_by_verification,
                                 claimed_paths, renamed_paths)
            docs = artifact.artifact_dir / "docs" / "verification-report.md"
            if docs.is_file():
                agent_docs[artifact.generator] = docs.read_text(encoding="utf-8")

        verifications: list[dict] = []
        limitations: list[str] = []
        for artifact in sorted(artifacts, key=lambda item: item.generator):
            for entry in artifact.manifest.get("verifications", []):
                merged = dict(entry)
                merged["generator"] = artifact.generator
                merged["group"] = verification_groups.get(entry.get("finding_id", "")) or DEFAULT_GROUP
                merged["criterion"] = (verification_criteria or {}).get(entry.get("finding_id", ""))
                key = f"{artifact.generator}:{entry.get('verification_id')}"
                merged["test_path"] = path_by_verification.get(key, "")
                classification = classification_map.get(f"{artifact.generator}:{entry.get('test_path')}", {})
                merged["category"] = classification.get("category", "unclassified")
                merged["design_technique"] = classification.get("design_technique", "unspecified")
                merged["classification_status"] = classification.get("classification_status", "unclassified")
                merged["classification_reason"] = classification.get("classification_reason", "")
                verifications.append(merged)
            limitations.extend(artifact.limitations)
        if extra_limitations:
            limitations.extend(extra_limitations)
        if renamed_paths:
            limitations.append("Renamed colliding verification files: " + "; ".join(sorted(renamed_paths)))

        merged_manifest = {
            "schema_version": "1.1",
            "generator": "tallercito-verification-suite",
            "generator_version": "1.0",
            "audit_id": str(audit_id),
            "source_commit": str(source_commit or ""),
            "suite_id": suite_id,
            "runner": "uv",
            "root_layout": ".tallercito",
            "language": "python",
            "framework": "pytest",
            "verifications": verifications,
            "limitations": list(dict.fromkeys(limitations)),
        }

        lock_limitation = try_uv_lock(root)
        if lock_limitation:
            merged_manifest["limitations"] = [*merged_manifest["limitations"], lock_limitation]

        (root / "manifest.json").write_text(json.dumps(merged_manifest, ensure_ascii=False, indent=2) + "\n",
                                             encoding="utf-8")
        (root / "docs" / "verification-report.md").write_text(
            _report_markdown(str(audit_id), str(source_commit or ""), suite_id, merged_manifest, agent_docs,
                             [artifact.generator for artifact in artifacts]),
            encoding="utf-8")
        write_suite_zip(stage, root, output_zip)
        return merged_manifest, list(merged_manifest["limitations"])
    finally:
        shutil.rmtree(stage, ignore_errors=True)
