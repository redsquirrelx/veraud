"""CLI -> orquestador (GenericPipelineService) -> FunctionalAdequacyAgent -> JSON de salida.

Sin requisitos, el pipeline ``functional-adequacy`` ejecuta el modo exploratorio,
que es determinista y no construye ningún modelo: se prueba el CLI real como
proceso independiente.
"""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

from conftest import AGENT_CONFIG_TEMPLATE, AGENT_SERVER_SRC, FIXTURE_REPO

# Proceso independiente que ejecuta el main() real del CLI
# (server/run_functional_adequacy.py) con la configuración de agentes versionada.
CLI_BOOTSTRAP = """
import sys
from pathlib import Path
from server.config import dev_agents_config
dev_agents_config.CONFIG_PATH = Path(sys.argv[1])
from server.run_functional_adequacy import main
raise SystemExit(main(sys.argv[2:]))
"""


def _run_cli(output: Path, hash_seed: str) -> subprocess.CompletedProcess:
    env = {
        **os.environ,
        "PYTHONPATH": str(AGENT_SERVER_SRC),
        "PYTHONHASHSEED": hash_seed,
        "LLM_API_KEY": "",
        "LANGSMITH_TRACING": "false",
    }
    return subprocess.run(
        [sys.executable, "-c", CLI_BOOTSTRAP, str(AGENT_CONFIG_TEMPLATE),
         "--repository", str(FIXTURE_REPO), "--output", str(output)],
        env=env, capture_output=True, text=True, timeout=300, check=False,
    )


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def test_cli_routes_through_the_orchestrator_to_the_agent(tmp_path, monkeypatch):
    """El CLI delega en el pipeline 'functional-adequacy' de GenericPipelineService, que ejecuta FunctionalAdequacyAgent; lo que escribe el CLI es exactamente la salida del agente."""
    from server import run_functional_adequacy as cli
    from server.agents.functional_adequacy.agent import FunctionalAdequacyAgent
    from server.app.pipeline_service import GenericPipelineService

    pipelines, agent_runs = [], []
    original_pipeline, original_agent = GenericPipelineService.run, FunctionalAdequacyAgent.run

    async def spy_pipeline(self, pipeline_name, *args, **kwargs):
        pipelines.append(pipeline_name)
        return await original_pipeline(self, pipeline_name, *args, **kwargs)

    async def spy_agent(self, input_data):
        output = await original_agent(self, input_data)
        agent_runs.append(output.model_dump(mode="json"))
        return output

    monkeypatch.setattr(GenericPipelineService, "run", spy_pipeline)
    monkeypatch.setattr(FunctionalAdequacyAgent, "run", spy_agent)
    output = tmp_path / "salida.json"

    assert cli.main(["--repository", str(FIXTURE_REPO), "--output", str(output)]) == 0

    assert pipelines == ["functional-adequacy"]
    assert len(agent_runs) == 1
    written = json.loads(output.read_text(encoding="utf-8"))
    assert written == agent_runs[0]
    assert written["audit_mode"] == "exploratory"
    assert written["capabilities"] and written["findings"]


def test_cli_output_conforms_to_the_agent_output_schema(tmp_path):
    """La salida del CLI ejecutado como proceso valida contra FunctionalAdequacyOutput (extra='forbid') y no contiene rutas absolutas del equipo."""
    from server.agents.functional_adequacy.schemas import FunctionalAdequacyOutput

    output = tmp_path / "salida.json"
    done = _run_cli(output, "0")
    assert done.returncode == 0, done.stderr[-2000:]

    text = output.read_text(encoding="utf-8")
    parsed = FunctionalAdequacyOutput.model_validate_json(text)
    assert parsed.audit_mode == "exploratory"
    assert parsed.score_applicable is False
    assert str(FIXTURE_REPO) not in text
    assert {item.attribute for item in parsed.findings} == {"completitud", "correccion", "pertinencia"}


def test_cli_findings_cite_existing_file_and_line_evidence(tmp_path):
    """Cada hallazgo exploratorio cita un archivo del repositorio; las evidencias con línea apuntan a un rango válido cuyo fragmento coincide con el código. Solo los puntos de entrada de paquete citan el archivo completo sin línea."""
    output = tmp_path / "salida.json"
    done = _run_cli(output, "0")
    assert done.returncode == 0, done.stderr[-2000:]
    result = json.loads(output.read_text(encoding="utf-8"))

    with_lines = 0
    for finding in result["findings"]:
        assert finding["evidence"], finding["finding_id"]
        for evidence in finding["evidence"]:
            path = evidence["file_path"].rsplit(":", 1)[0] if ":" in evidence["file_path"] else evidence["file_path"]
            source = FIXTURE_REPO / path
            assert source.is_file(), evidence["file_path"]
            if evidence["start_line"] is None:
                assert finding["capability_id"].startswith("entrypoint:"), finding["finding_id"]
                continue
            with_lines += 1
            lines = source.read_text(encoding="utf-8").splitlines()
            assert 1 <= evidence["start_line"] <= evidence["end_line"] <= len(lines)
            if evidence["snippet"]:
                excerpt = "\n".join(lines[evidence["start_line"] - 1:evidence["end_line"]])
                assert evidence["snippet"].strip() in excerpt
    assert with_lines > 0


def test_two_cli_runs_produce_byte_identical_output(tmp_path):
    """Dos ejecuciones del CLI en procesos distintos y con PYTHONHASHSEED distinta escriben el mismo archivo byte a byte (mismo SHA256)."""
    first, second = tmp_path / "primera.json", tmp_path / "segunda.json"
    for output, seed in ((first, "1"), (second, "2")):
        done = _run_cli(output, seed)
        assert done.returncode == 0, done.stderr[-2000:]

    assert _sha256(first) == _sha256(second)
    assert first.read_bytes() == second.read_bytes()
