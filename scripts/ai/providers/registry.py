import os
from .base import LLMProvider
from .openai_compatible import OpenAICompatibleProvider


def create_provider(
    provider_id: str,
    base_url: str | None = None,
    api_key: str | None = None,
    default_model: str | None = None,
) -> LLMProvider:
    configs = {
        "openai": {
            "name": "OpenAI",
            "base_url": "https://api.openai.com/v1",
            "env_key": "OPENAI_API_KEY",
            "default_model": "gpt-4o",
        },
        "deepseek": {
            "name": "DeepSeek",
            "base_url": "https://api.deepseek.com/v1",
            "env_key": "DEEPSEEK_API_KEY",
            "default_model": "deepseek-chat",
        },
        "qwen": {
            "name": "通义千问",
            "base_url": "https://dashscope.aliyuncs.com/compatible-mode/v1",
            "env_key": "QWEN_API_KEY",
            "default_model": "qwen-max",
        },
        "kimi": {
            "name": "Kimi",
            "base_url": "https://api.moonshot.cn/v1",
            "env_key": "KIMI_API_KEY",
            "default_model": "moonshot-v1-8k",
        },
        "ollama": {
            "name": "Ollama",
            "base_url": "http://localhost:11434/v1",
            "env_key": None,
            "default_model": "llama3.1",
        },
    }

    cfg = configs.get(provider_id)
    if not cfg:
        raise ValueError(f"Unknown provider: {provider_id}")

    resolved_base_url = base_url or cfg["base_url"]
    resolved_api_key = api_key or (os.environ.get(cfg["env_key"]) if cfg["env_key"] else "ollama")
    resolved_model = default_model or cfg["default_model"]

    if resolved_api_key is None:
        raise ValueError(f"API key for provider {provider_id} is not configured")

    return OpenAICompatibleProvider(
        provider_id=provider_id,
        name=cfg["name"],
        base_url=resolved_base_url,
        api_key=resolved_api_key,
        default_model=resolved_model,
    )


def list_providers() -> list[dict]:
    return [
        {"id": "openai", "name": "OpenAI", "default_model": "gpt-4o"},
        {"id": "deepseek", "name": "DeepSeek", "default_model": "deepseek-chat"},
        {"id": "qwen", "name": "通义千问", "default_model": "qwen-max"},
        {"id": "kimi", "name": "Kimi", "default_model": "moonshot-v1-8k"},
        {"id": "ollama", "name": "Ollama", "default_model": "llama3.1"},
    ]
