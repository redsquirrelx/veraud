from google import genai
from google.genai import types

from ...config.logs import get_logger
from ...config.schemas import ModelCredentials, ModelSettings
from .base import Model
from .quota import quota_generate
from .usage import response_usage

logger = get_logger("model.gemini")


class _GeminiText(str):
    """Conserva el consumo de cada respuesta sin cambiar su uso como texto."""

    usage_metadata: types.GenerateContentResponseUsageMetadata | None


class GeminiModel(Model):
    def __init__(self, settings: ModelSettings, credentials: ModelCredentials):
        super().__init__(settings, credentials)

        self.client = genai.Client(api_key=self.credentials.api_key,
            http_options=types.HttpOptions(retry_options=types.HttpRetryOptions(attempts=1)))

    async def generate(self, message: str) -> str:
        logger.info(
            "generate: model=%r prompt_chars=%d", self.settings.name, len(message)
        )
        chat = self.client.aio.chats.create(model=self.settings.name, config=types.GenerateContentConfig(
            temperature=self.settings.temperature,
            max_output_tokens=self.settings.max_tokens,
            # Con temperatura 0 se fija también la semilla para reducir la
            # variación entre llamadas; Gemini no garantiza salidas idénticas.
            seed=0 if self.settings.temperature == 0 else None,
        ))
        response = await quota_generate(self, message, lambda: chat.send_message(message))
        text = _GeminiText(response.text or "")
        text.usage_metadata = getattr(response, "usage_metadata", None)
        counts = response_usage(text)
        logger.info(
            "generate done: response_chars=%d input_tokens=%s output_tokens=%s",
            len(text), counts["input_tokens"], counts["output_tokens"],
        )
        return text
