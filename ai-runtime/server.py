import hmac
import os
import time
import uuid
from typing import Literal

import httpx
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

API_KEY = os.environ.get("WORLDSERVA_AI_MODEL_API_KEY", "").strip()
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://ollama:11434").rstrip("/")
DEFAULT_MODEL = os.environ.get("WORLDSERVA_AI_MODEL", "qwen2.5:3b")
if len(API_KEY) < 32:
    raise RuntimeError("WORLDSERVA_AI_MODEL_API_KEY must be a generated secret of at least 32 characters.")

app = FastAPI(title="WorldServa AI Private Model Gateway", docs_url=None, redoc_url=None)


class Message(BaseModel):
    role: Literal["system", "user", "assistant"]
    content: str = Field(min_length=1, max_length=6000)


class ChatRequest(BaseModel):
    model: str | None = None
    messages: list[Message] = Field(min_length=1, max_length=25)
    temperature: float = Field(default=0.7, ge=0, le=2)
    max_tokens: int = Field(default=1000, ge=1, le=2000)
    stream: bool = False


@app.get("/healthz")
async def health():
    return {"ok": True, "service": "worldserva-ai-private-model-gateway"}


@app.post("/v1/chat/completions")
async def chat(body: ChatRequest, authorization: str | None = Header(default=None)):
    supplied = authorization.removeprefix("Bearer ").strip() if authorization else ""
    if not hmac.compare_digest(supplied, API_KEY):
        raise HTTPException(status_code=401, detail="Invalid WorldServa AI service key.")
    if body.stream:
        raise HTTPException(status_code=400, detail="Streaming is not enabled in this release.")

    model = (body.model or DEFAULT_MODEL).strip()
    if not model or len(model) > 120:
        raise HTTPException(status_code=400, detail="Invalid model name.")

    payload = {
        "model": model,
        "messages": [item.model_dump() for item in body.messages],
        "stream": False,
        "options": {
            "temperature": body.temperature,
            "num_predict": body.max_tokens,
        },
    }
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(120.0, connect=5.0)) as client:
            response = await client.post(f"{OLLAMA_URL}/api/chat", json=payload)
            response.raise_for_status()
            result = response.json()
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="The local AI model took too long to respond.")
    except httpx.HTTPStatusError as exc:
        # Do not return internal host details or model-server response bodies.
        raise HTTPException(status_code=502, detail="The local AI model could not complete the request.") from exc
    except (httpx.HTTPError, ValueError):
        raise HTTPException(status_code=503, detail="The local AI model is not available.")

    answer = str((result.get("message") or {}).get("content") or "").strip()
    if not answer:
        raise HTTPException(status_code=502, detail="The local AI model returned an empty response.")

    return {
        "id": "wsai-" + uuid.uuid4().hex,
        "object": "chat.completion",
        "created": int(time.time()),
        "model": model,
        "choices": [{"index": 0, "message": {"role": "assistant", "content": answer}, "finish_reason": "stop"}],
    }
