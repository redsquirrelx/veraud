"""Helpers de la suite local de Testability Probe (LLM simulado)."""

import asyncio
import json
import re
import shutil
from pathlib import Path

from agent_context import AGENTS_ROOT, prepare_checkout

from server.agents.testability_probe.agent import TestabilityProbeAgent
from server.agents.testability_probe.config import TestabilityProbeConfig
from server.agents.testability_probe.llm_client import ScriptedProbeLLMClient
from server.agents.testability_probe.schemas import ProbeRequest

BEST_AUDIT = AGENTS_ROOT / "fixtures" / "polleria-best-audit"
PROBE_FIXTURE = AGENTS_ROOT / "fixtures" / "verification-probe"


def fixture_text(name: str) -> str:
    return (PROBE_FIXTURE / name).read_text(encoding="utf-8")


def copy_probe_repo(destination: Path) -> Path:
    shutil.copytree(PROBE_FIXTURE / "repo", destination)
    return destination


class AutoProbeClient(ScriptedProbeLLMClient):
    """Respuestas deterministas derivadas del prompt, sin proveedor.

    Planifica una verificación por hallazgo (usando el primer componente del
    finding embebido en el prompt) y genera un test trivial-válido que solo
    comprueba que el checkout existe. Sirve para ejercitar el pipeline
    completo, no para juzgar la calidad de un oráculo.
    """

    def __init__(self):
        super().__init__({})
        self.plans = 0
        self.generated = 0

    async def complete(self, node: str, prompt: str) -> str:
        self.calls.append({"node": node})
        if node == "plan":
            self.plans += 1
            match = re.search(r'"components":\s*\[(.*?)\]', prompt, re.S)
            component = json.loads("[" + match.group(1) + "]")[0] if match else "src/mod.py"
            return json.dumps({
                "verifications": [{
                    "title": "Fixture verification",
                    "condition": "the component keeps its declared structure",
                    "strategy": "static_ast",
                    "target_components": [component],
                    "property": "the module declares the reviewed symbol",
                    "scenarios": ["inspect the component"],
                    "violation_oracle": "the reviewed symbol is absent",
                    "fixed_oracle": "the reviewed symbol is present",
                    "limits": [],
                    "test_name": f"test_fixture_{self.plans}",
                }],
                "notes": [],
            })
        if node == "generate":
            self.generated += 1
            return (
                "```python\n"
                "import os\n"
                "from pathlib import Path\n\n"
                f"def test_fixture_{self.generated}():\n"
                "    root = Path(os.environ.get('TALLERCITO_REPO_ROOT', Path(__file__).resolve().parents[2]))\n"
                "    assert root.is_dir()\n"
                "```"
            )
        return "{}"


def run_agent(output_dir: Path, *, client, config: TestabilityProbeConfig | None = None, repo=None):
    request = ProbeRequest(
        findings_path=str(BEST_AUDIT / "probe-input.json"),
        repo_path=str(repo or prepare_checkout()),
        architecture_context_path=str(BEST_AUDIT / "architecture-context.json"),
        output_path=str(output_dir),
    )
    return asyncio.run(TestabilityProbeAgent(config or TestabilityProbeConfig(), client).run(request))
