"""Bounded documentary-owner prompts; full indexed expansion stays on the host."""

import json
from collections import defaultdict
from dataclasses import dataclass
from pathlib import PurePosixPath


@dataclass(frozen=True)
class ResolvedOwners:
    subject_paths: list[str]
    resource_paths: list[str]
    rationale: str
    owner_groups: dict[str, list[str]]


def expand_owners(proposal, directories):
    """Keep indexed owner boundaries as well as their flattened navigation files."""
    def expand(paths):
        return sorted({file for path in paths for file in directories.get(path, [path])})

    return ResolvedOwners(expand(proposal.subject_paths), expand(proposal.resource_paths), proposal.rationale,
        {path: list(directories.get(path, [path])) for path in [*proposal.subject_paths, *proposal.resource_paths]})


def ownership_batches(snapshot, eligible, records, character_limit, check):
    declarations = defaultdict(list)
    for symbol in snapshot.symbols:
        check()
        if symbol.file_id in eligible:
            declarations[symbol.file_id].append(symbol.name)
    files, directories = {}, defaultdict(list)
    for file in snapshot.files:
        check()
        if file.id not in eligible:
            continue
        files[file.path] = declarations[file.id]
        for parent in PurePosixPath(file.path).parents:
            if str(parent) != ".":
                directories[str(parent)].append(file.path)
    # Preserve the successful small-repository prompt byte-for-byte in shape
    # and content when it already fits. Compaction/batching is an overflow
    # strategy, not a change to the model's evidence on every repository.
    whole_claims = {}
    for key, record in sorted(records.items()):
        check()
        whole_claims[key] = {"claim": record.claim.model_dump(mode="json"), "reason": record.reason,
            "section_paths": record.section_paths}
    legacy = {"phase": "resolve_documentary_owners", "indexed_files": files,
        "indexed_directories": dict(directories), "unmapped_claims": whole_claims,
        "notice": "Provisional navigation only; no code or compliance verdicts."}
    if whole_claims and len(json.dumps(legacy)) <= character_limit:
        return [legacy], dict(directories), []
    # Descendants are already represented in indexed_files. Repeating them at
    # every ancestor made the prompt grow with directory depth as well as size.
    base = {"phase": "resolve_documentary_owners", "indexed_files": files,
        "indexed_directories": {path: len(paths) for path, paths in sorted(directories.items())},
        "catalog_detail": "files_and_declarations",
        "notice": "Provisional navigation only; no code or compliance verdicts. Directory values are indexed file counts, not evidence."}
    batches, omitted, claims = [], [], {}

    def payload(group):
        return base | {"unmapped_claims": group}

    for key, record in sorted(records.items()):
        check()
        item = whole_claims[key]
        if len(json.dumps(payload(claims | {key: item}))) > character_limit:
            if claims:
                batches.append(payload(claims))
                claims = {}
            if len(json.dumps(payload({key: item}))) > character_limit:
                # A genuinely large index can still offer exact indexed
                # directories. Their descendants remain available to the host;
                # no names, claims or quotations are truncated or invented.
                reduced = base | {"indexed_files": {}, "catalog_detail": "directories_only",
                    "unmapped_claims": {key: item}}
                if len(json.dumps(reduced)) <= character_limit:
                    batches.append(reduced)
                else:
                    omitted.append(key)
                continue
        claims[key] = item
    if claims:
        batches.append(payload(claims))
    return batches, dict(directories), omitted
