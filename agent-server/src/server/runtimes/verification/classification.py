"""Post-generation classification for files in a unified verification suite."""

import json
import re
from pathlib import Path

MAX_FILE_CHARS = 24_000
MAX_BATCH_CHARS = 80_000
CATEGORY_DEFINITIONS = (
    {"id": "static", "description": "Inspects source or structure without executing the audited behavior."},
    {"id": "unit", "description": "Executes one isolated component with relevant collaborators controlled or replaced."},
    {"id": "integration", "description": "Executes interactions between components or with real infrastructure."},
    {"id": "system", "description": "Exercises the complete system through its external interfaces."},
    {"id": "acceptance", "description": "Checks explicit user or business acceptance criteria."},
    {"id": "unclassified", "description": "Evidence is insufficient or classification is unavailable."},
)


def load_categories() -> dict[str, str]:
    categories = CATEGORY_DEFINITIONS
    if not isinstance(categories, (list, tuple)) or not categories:
        raise ValueError("Verification classification registry must contain categories")
    result: dict[str, str] = {}
    folded: set[str] = set()
    for entry in categories:
        category_id = entry.get("id") if isinstance(entry, dict) else None
        description = entry.get("description") if isinstance(entry, dict) else None
        if not isinstance(category_id, str) or not re.fullmatch(r"[a-z][a-z0-9_-]{0,47}", category_id):
            raise ValueError(f"Invalid verification category id: {category_id!r}")
        if category_id.casefold() in folded:
            raise ValueError(f"Duplicate verification category id: {category_id}")
        if not isinstance(description, str) or not description.strip():
            raise ValueError(f"Category {category_id!r} needs a description")
        folded.add(category_id.casefold())
        result[category_id] = description
    if "unclassified" not in result:
        raise ValueError("Verification classification registry must define unclassified")
    return result


def _response_text(response) -> str:
    content = getattr(response, "content", response)
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(item.get("text", "") if isinstance(item, dict) else str(item)
                          for item in content)
    return str(content)


async def classify_files(model, artifacts: list, *, categories: dict[str, str] | None = None) -> tuple[dict[str, dict], list[str]]:
    """Classify each unique test file; failures degrade to unclassified."""
    registry = categories or load_categories()
    unclassified = "unclassified"
    files: dict[str, dict] = {}
    for artifact in artifacts:
        for entry in artifact.manifest.get("verifications", []):
            relative = Path(entry["test_path"])
            source = (artifact.artifact_dir / relative).resolve()
            tests_root = (artifact.artifact_dir / "tests").resolve()
            if not source.is_relative_to(tests_root) or not source.is_file():
                continue
            key = f"{artifact.generator}:{relative.as_posix()}"
            item = files.setdefault(key, {
                "file_id": key, "path": relative.as_posix(), "content": source.read_text(
                    encoding="utf-8", errors="replace")[:MAX_FILE_CHARS],
                "verifications": [],
            })
            item["verifications"].append({
                "finding_id": entry.get("finding_id"),
                "criterion": entry.get("criterion") or entry.get("rule_id"),
                "condition": entry.get("condition") or entry.get("covered_property"),
                "strategy": entry.get("strategy"),
            })

    if not files:
        return {}, []
    results = {key: {"category": unclassified, "design_technique": "unspecified",
                     "classification_status": "unclassified",
                     "classification_reason": "No classification model was available."}
               for key in files}
    if model is None:
        return results, ["Test classification was skipped because no classification model was configured; files were placed in unclassified."]
    try:
        categories_text = "\n".join(f"- {key}: {value}" for key, value in registry.items())
        payload = []
        batch_chars = 0
        for file in files.values():
            candidate = ({key: value for key, value in file.items() if key != "file_id"}
                         | {"file_id": file["file_id"]})
            size = len(json.dumps(candidate, ensure_ascii=False))
            if payload and batch_chars + size > MAX_BATCH_CHARS:
                continue
            payload.append(candidate)
            batch_chars += size
        submitted_ids = {item["file_id"] for item in payload}
        prompt = (
            "Classify already-generated verification test files. Do not edit or generate tests. "
            "Classify by what each file actually does, not its generator or audit criterion. "
            "Choose exactly one category per file from this registry:\n" + categories_text +
            "\nReturn JSON only: {\"classifications\":[{\"file_id\":string,"
            "\"category\":string,\"design_technique\":\"black_box|white_box|experience_based|unspecified\","
            "\"reason\":string}]}. Use unclassified when uncertain. A static source inspection is not automatically "
            "a dynamic white-box test. Files:\n" + json.dumps(payload, ensure_ascii=False)
        )
        response = await model.ainvoke(prompt)
        text = _response_text(response).strip()
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text)
        decoded = json.loads(text)
        seen: set[str] = set()
        allowed_techniques = {"black_box", "white_box", "experience_based", "unspecified"}
        for item in decoded.get("classifications", []):
            file_id = item.get("file_id")
            category = item.get("category")
            technique = item.get("design_technique", "unspecified")
            reason = item.get("reason", "")
            if file_id not in submitted_ids or file_id in seen:
                continue
            seen.add(file_id)
            if category not in registry or technique not in allowed_techniques or not isinstance(reason, str):
                continue
            results[file_id] = {"category": category, "design_technique": technique,
                                "classification_status": "classified" if category != unclassified else unclassified,
                                "classification_reason": reason[:500]}
    except Exception as error:  # noqa: BLE001 - classification must not discard generated artifacts.
        return results, [f"Test classification was unavailable; affected files were placed in unclassified ({type(error).__name__})."]
    missing = sum(value["classification_status"] == unclassified for value in results.values())
    limitations = [f"{missing} generated test file(s) could not be confidently classified and were placed in unclassified."] if missing else []
    if len(payload) < len(files):
        limitations.append(f"Classification input limit left {len(files) - len(payload)} file(s) in unclassified.")
    return results, limitations
