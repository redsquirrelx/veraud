"""Helpers de la suite local de Finding Test Generation (LLM simulado)."""

import asyncio
from pathlib import Path

from agent_context import AGENTS_ROOT, FIXTURE_ZIP, prepare_checkout

from server.agents.finding_test_generation.agent import FindingTestGenerationAgent
from server.agents.finding_test_generation.config import FindingTestConfig
from server.agents.finding_test_generation.llm_client import ScriptedLLMClient
from server.agents.finding_test_generation.schemas import FindingTestGenerationRequest
from server.agents.finding_test_generation.test_templates import render_test_file

BEST_AUDIT = AGENTS_ROOT / "fixtures" / "polleria-best-audit"
AUDIT_EXPORT = BEST_AUDIT / "audit-export.json"


class TemplateScriptedClient(ScriptedLLMClient):
    """Cliente simulado que escribe con las plantillas deterministas.

    Ejercita el camino del LLM (selección y autoría) sin proveedor: la
    selección se controla con ``selections`` y la autoría usa la plantilla
    que corresponde a cada spec. Para specs sin renderer (TS sin rule_kind)
    la plantilla lanza ValueError, igual que en producción, para que la suite
    verifique la degradación sin abortar.
    """

    async def generate_test(self, spec, context):
        self.calls.append({"node": "generate_test", "verification_id": spec.verification_id})
        return render_test_file(spec)[1]


def run_agent(output_dir: Path, *, client=None, config: FindingTestConfig | None = None, repo=None):
    request = FindingTestGenerationRequest(
        findings_path=str(AUDIT_EXPORT),
        repo_path=str(repo or prepare_checkout()),
        output_path=str(output_dir),
    )
    agent = FindingTestGenerationAgent(config=config or FindingTestConfig(), llm_client=client)
    return asyncio.run(agent.run(request))


def generated_files(result) -> dict[str, str]:
    """Contenido de la suite exportada, indexado por ruta relativa."""
    root = Path(result.output_dir)
    return {
        path.relative_to(root).as_posix(): path.read_text(encoding="utf-8")
        for path in sorted(root.rglob("*"))
        if path.is_file()
    }
