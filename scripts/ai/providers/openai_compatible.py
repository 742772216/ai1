import os
from openai import AsyncOpenAI

from .base import LLMProvider, Message, GenerationConfig


class OpenAICompatibleProvider(LLMProvider):
    def __init__(
        self,
        provider_id: str,
        name: str,
        base_url: str,
        api_key: str,
        default_model: str,
    ):
        super().__init__(provider_id, name, default_model)
        self.client = AsyncOpenAI(base_url=base_url, api_key=api_key)

    async def chat(
        self, messages: list[Message], config: GenerationConfig | None = None
    ) -> str:
        cfg = config or GenerationConfig()
        response = await self.client.chat.completions.create(
            model=cfg.model or self.default_model,
            messages=[m.to_dict() for m in messages],
            temperature=cfg.temperature,
            max_tokens=cfg.max_tokens,
            top_p=cfg.top_p,
        )
        return response.choices[0].message.content or ""

    async def stream(
        self, messages: list[Message], config: GenerationConfig | None = None
    ):
        cfg = config or GenerationConfig()
        stream = await self.client.chat.completions.create(
            model=cfg.model or self.default_model,
            messages=[m.to_dict() for m in messages],
            temperature=cfg.temperature,
            max_tokens=cfg.max_tokens,
            top_p=cfg.top_p,
            stream=True,
        )
        async for chunk in stream:
            content = chunk.choices[0].delta.content
            if content:
                yield content
