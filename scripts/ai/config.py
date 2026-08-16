import json
import os
from pathlib import Path

DEFAULT_CONFIG = {
    "defaultProvider": "deepseek",
    "providers": {
        "openai": {
            "apiKey": "${OPENAI_API_KEY}",
            "baseURL": "https://api.openai.com/v1",
            "defaultModel": "gpt-4o",
        },
        "deepseek": {
            "apiKey": "${DEEPSEEK_API_KEY}",
            "baseURL": "https://api.deepseek.com/v1",
            "defaultModel": "deepseek-chat",
        },
        "qwen": {
            "apiKey": "${QWEN_API_KEY}",
            "baseURL": "https://dashscope.aliyuncs.com/compatible-mode/v1",
            "defaultModel": "qwen-max",
        },
        "kimi": {
            "apiKey": "${KIMI_API_KEY}",
            "baseURL": "https://api.moonshot.cn/v1",
            "defaultModel": "moonshot-v1-8k",
        },
        "ollama": {
            "apiKey": "ollama",
            "baseURL": "http://localhost:11434/v1",
            "defaultModel": "llama3.1",
        },
    },
}


def get_config_dir() -> Path:
    base = Path.home() / ".workbuddy" / "skills" / "video-script-agent" / "config"
    base.mkdir(parents=True, exist_ok=True)
    return base


def get_config_path() -> Path:
    return get_config_dir() / "providers.json"


def resolve_env_value(value: str) -> str:
    if value.startswith("${") and value.endswith("}"):
        env_name = value[2:-1]
        return os.environ.get(env_name, value)
    return value


def load_config() -> dict:
    path = get_config_path()
    if not path.exists():
        save_config(DEFAULT_CONFIG)
        return DEFAULT_CONFIG.copy()

    with open(path, "r", encoding="utf-8") as f:
        config = json.load(f)

    # Resolve environment variables
    for provider_id, provider_cfg in config.get("providers", {}).items():
        if "apiKey" in provider_cfg:
            provider_cfg["apiKey"] = resolve_env_value(provider_cfg["apiKey"])

    return config


def save_config(config: dict) -> None:
    path = get_config_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2, ensure_ascii=False)


def get_provider_config(provider_id: str) -> dict:
    config = load_config()
    return config.get("providers", {}).get(provider_id, {})


def get_default_provider() -> str:
    return load_config().get("defaultProvider", "deepseek")
