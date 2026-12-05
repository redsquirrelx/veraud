import asyncio
import json

from server.runtimes.verification.classification import classify_files, load_categories


class FakeModel:
    async def ainvoke(self, prompt):
        payload = json.loads(prompt.split("Files:\n", 1)[1])
        return json.dumps({"classifications": [
            {"file_id": item["file_id"], "category": "unit", "design_technique": "black_box",
             "reason": "The file executes an isolated component."}
            for item in payload
        ]})


def test_classifier_assigns_one_category_per_generated_file(tmp_path):
    artifact_dir = tmp_path / "agent"
    (artifact_dir / "tests").mkdir(parents=True)
    (artifact_dir / "tests" / "test_one.py").write_text("def test_one(): pass\n", encoding="utf-8")
    manifest = {"verifications": [
        {"verification_id": "v1", "finding_id": "f1", "test_path": "tests/test_one.py"},
        {"verification_id": "v2", "finding_id": "f2", "test_path": "tests/test_one.py"},
    ]}
    from server.runtimes.verification.merge import AgentArtifact

    artifact = AgentArtifact("test-generator", artifact_dir, manifest, "suite")
    result, limitations = asyncio.run(classify_files(FakeModel(), [artifact]))

    assert result["test-generator:tests/test_one.py"]["category"] == "unit"
    assert result["test-generator:tests/test_one.py"]["classification_status"] == "classified"
    assert limitations == []


def test_classification_without_model_is_explicitly_unclassified(tmp_path):
    artifact_dir = tmp_path / "agent"
    (artifact_dir / "tests").mkdir(parents=True)
    (artifact_dir / "tests" / "test_one.py").write_text("def test_one(): pass\n", encoding="utf-8")
    from server.runtimes.verification.merge import AgentArtifact

    artifact = AgentArtifact("test-generator", artifact_dir,
                             {"verifications": [{"verification_id": "v1", "test_path": "tests/test_one.py"}]},
                             "suite")
    result, limitations = asyncio.run(classify_files(None, [artifact]))

    assert result["test-generator:tests/test_one.py"]["category"] == "unclassified"
    assert limitations


def test_category_registry_is_valid_and_extensible():
    categories = load_categories()
    assert {"static", "unit", "integration", "system", "acceptance", "unclassified"} <= set(categories)
