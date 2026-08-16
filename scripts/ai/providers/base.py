from abc import ABC, abstractmethod
from typing import Any


class Message:
    def __init__(self, role: str, content: str):
        self.role = role
        self.content = content

    def to_dict(self) -> dict[str, str]:
        return {"role": self.role, "content": self.content}


class GenerationConfig:
    def __init__(
        self,
        model: str | None = None,
        temperature: float = 0.7,
        max_tokens: int = 4096,
        top_p: float | None = None,
    ):
        self.model = model
        self.temperature = temperature
        self.max_tokens = max_tokens
        self.top_p = top_p


class LLMProvider(ABC):
    def __init__(self, provider_id: str, name: str, default_model: str):
        self.provider_id = provider_id
        self.name = name
        self.default_model = default_model

    @abstractmethod
    async def chat(
        self, messages: list[Message], config: GenerationConfig | None = None
    ) -> str:
        raise NotImplementedError

    async def stream(
        self, messages: list[Message], config: GenerationConfig | None = None
    ):
        # Default non-streaming fallback
        yield await self.chat(messages, config)
