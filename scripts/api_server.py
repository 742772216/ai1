#!/usr/bin/env python3
"""Backend API server for the video script agent."""

import json
import os
import sys
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Add the scripts directory to the path so that ai imports work
sys.path.insert(0, str(Path(__file__).resolve().parent))

from ai import create_provider, list_providers, load_config, save_config, Message, GenerationConfig


class ChatRequest(BaseModel):
    provider: str | None = None
    model: str | None = None
    messages: list[dict[str, str]]
    temperature: float = 0.7
    max_tokens: int = 4096


class GenerateOutlineRequest(BaseModel):
    provider: str | None = None
    model: str | None = None
    topic: str
    style: str
    duration: int
    audience: str = ""
    references: list[str] = []


class GenerateStoryboardRequest(BaseModel):
    provider: str | None = None
    model: str | None = None
    outline: dict
    style: str = ""
    duration: int = 0


class PolishRequest(BaseModel):
    provider: str | None = None
    model: str | None = None
    text: str
    style: str = ""


class GenerateTitlesRequest(BaseModel):
    provider: str | None = None
    model: str | None = None
    topic: str
    style: str = ""


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: ensure config exists
    load_config()
    yield


app = FastAPI(title="Video Script Agent API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_provider(provider_id: str | None):
    config = load_config()
    resolved_id = provider_id or config.get("defaultProvider", "deepseek")
    provider_cfg = config.get("providers", {}).get(resolved_id, {})
    return create_provider(
        resolved_id,
        base_url=provider_cfg.get("baseURL"),
        api_key=provider_cfg.get("apiKey"),
        default_model=provider_cfg.get("defaultModel"),
    )


@app.get("/api/providers")
async def get_providers():
    config = load_config()
    return {
        "defaultProvider": config.get("defaultProvider", "deepseek"),
        "providers": config.get("providers", {}),
    }


@app.post("/api/config")
async def update_config(payload: dict):
    save_config(payload)
    return {"status": "ok"}


@app.post("/api/chat")
async def chat(req: ChatRequest):
    try:
        provider = _get_provider(req.provider)
        messages = [Message(m["role"], m["content"]) for m in req.messages]
        config = GenerationConfig(
            model=req.model,
            temperature=req.temperature,
            max_tokens=req.max_tokens,
        )
        result = await provider.chat(messages, config)
        return {"content": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/outline")
async def generate_outline(req: GenerateOutlineRequest):
    try:
        provider = _get_provider(req.provider)
        references_text = "\n".join(f"- {r}" for r in req.references) if req.references else "无"
        prompt = f"""你是一位专业的视频策划，请根据以下信息生成一份结构化的视频大纲，输出为 JSON。

要求：
1. 视频主题：{req.topic}
2. 视频风格：{req.style}
3. 目标时长：{req.duration} 秒
4. 目标受众：{req.audience or "未指定"}
5. 参考素材：
{references_text}

输出 JSON 格式如下：
{{
  "title": "视频标题",
  "theme": "核心主题",
  "totalDurationSeconds": {req.duration},
  "acts": [
    {{
      "actNumber": 1,
      "title": "段落标题",
      "keyPoints": ["要点1", "要点2"],
      "durationSeconds": 段落时长秒数
    }}
  ]
}}

请确保所有 act 的 durationSeconds 之和约等于 {req.duration} 秒。只输出 JSON，不要多余解释。"""

        messages = [Message("user", prompt)]
        result = await provider.chat(messages, GenerationConfig(model=req.model))
        # Clean markdown code fences if any
        cleaned = result.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()
        data = json.loads(cleaned)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/storyboard")
async def generate_storyboard(req: GenerateStoryboardRequest):
    try:
        provider = _get_provider(req.provider)
        outline_json = json.dumps(req.outline, ensure_ascii=False, indent=2)
        duration_hint = req.duration or req.outline.get("totalDurationSeconds", 60)
        prompt = f"""你是一位专业的分镜脚本导演。请根据以下大纲，生成一份详细的视频分镜脚本，输出为 JSON。

大纲：
{outline_json}

视频风格：{req.style or "未指定"}
目标总时长：{duration_hint} 秒

每个 shot 必须包含以下字段：
- shotNumber: 镜号（从 1 开始递增）
- sceneType: 景别，只能从 ["远景", "全景", "中景", "近景", "特写", "微距"] 中选择
- description: 画面描述
- dialogue: 对白（可选）
- narration: 旁白（可选）
- durationSeconds: 该镜头时长（秒）
- cameraMovement: 运镜方式
- soundEffect: 音效（可选）
- music: 配乐建议（可选）
- notes: 备注（可选）

输出 JSON 格式：
{{
  "shots": [shot1, shot2, ...]
}}

请确保所有 shot 的 durationSeconds 之和约等于 {duration_hint} 秒。只输出 JSON，不要多余解释。"""

        messages = [Message("user", prompt)]
        result = await provider.chat(messages, GenerationConfig(model=req.model))
        cleaned = result.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()
        data = json.loads(cleaned)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/polish")
async def polish(req: PolishRequest):
    try:
        provider = _get_provider(req.provider)
        prompt = f"""请润色以下文本，使其更适合{req.style or "视频脚本"}风格。只输出润色后的文本，不要解释。

原文：
{req.text}"""
        messages = [Message("user", prompt)]
        result = await provider.chat(messages, GenerationConfig())
        return {"text": result.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/titles")
async def generate_titles(req: GenerateTitlesRequest):
    try:
        provider = _get_provider(req.provider)
        prompt = f"""请为以下视频主题生成 5 个吸引人的标题，输出 JSON 数组。

主题：{req.topic}
风格：{req.style or "未指定"}

输出格式：["标题1", "标题2", "标题3", "标题4", "标题5"]
只输出 JSON 数组，不要多余解释。"""
        messages = [Message("user", prompt)]
        result = await provider.chat(messages, GenerationConfig())
        cleaned = result.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()
        data = json.loads(cleaned)
        return {"titles": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("VSA_API_PORT", "8000"))
    uvicorn.run(app, host="127.0.0.1", port=port)
