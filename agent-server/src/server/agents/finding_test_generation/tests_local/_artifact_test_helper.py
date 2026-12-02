"""Compose agent-exported folders when a test needs a runnable portable ZIP."""

from pathlib import Path

from server.runtimes.verification.merge import compose_suite_zip, load_agent_directory


def build_test_zip(export, document, specs, records, limitations, output, **kwargs):
    output = Path(output)
    artifact_dir = output.with_name(output.stem + "-agent-artifacts")
    manifest, artifact_dir = export(document, specs, records, limitations, artifact_dir, **kwargs)
    artifact = load_agent_directory(artifact_dir, "finding_test_generation")
    groups = {spec.finding_id: "other" for spec in specs}
    categories = {f"finding_test_generation:{spec.test_path}": {"category": "unclassified"}
                  for spec in specs}
    compose_suite_zip(output, [artifact], audit_id=str(document.audit_id),
                      source_commit=document.commit_hash, verification_groups=groups,
                      classifications=categories)
    return manifest, output
