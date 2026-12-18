"""Developer retrieval policy; common settings live in agent-server/config/agents/."""

from typing import Literal

from pydantic import Field

from config.agents.execution import AgentExecutionConfig

Verifier = Literal["llm", "deterministic"]


class FunctionalAdequacyConfig(AgentExecutionConfig):
    embedding_model: str = Field(default="all-MiniLM-L6-v2", min_length=1)
    # Revisión fija del modelo en Hugging Face. None usa la rama principal.
    embedding_revision: str | None = None
    # CPU por defecto: en GPU algunas operaciones no son reproducibles bit a bit.
    embedding_device: str = Field(default="cpu", min_length=1)
    retrieval_top_k: int = Field(default=5, ge=1)
    # Las similitudes se redondean antes de ordenar y publicar para absorber
    # el ruido de coma flotante entre equipos distintos.
    similarity_decimals: int = Field(default=4, ge=1, le=8)
    # "deterministic" clasifica sin LLM con reglas explícitas (misma entrada,
    # misma salida); "llm" conserva la verificación con el modelo.
    verifier: Verifier = "llm"
    # Umbrales del verificador determinista cuando el requisito no declara
    # términos de aceptación.
    deterministic_fulfilled_similarity: float = Field(default=0.5, ge=-1.0, le=1.0)
    deterministic_partial_similarity: float = Field(default=0.3, ge=-1.0, le=1.0)
    # Máximo de fragmentos de 80 líneas que se extraen del snapshot. Los
    # repositorios grandes necesitan más para que el código del paquete no quede
    # fuera; el valor por defecto conserva el comportamiento anterior.
    max_fragments: int = Field(default=500, ge=1)
