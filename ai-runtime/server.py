import hmac
import json
import os
import time
import uuid
from typing import Literal
import base64
import binascii
import re

import httpx
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

try:
    import worldserva_native
except ImportError:
    worldserva_native = None

API_KEY = os.environ.get("WORLDSERVA_AI_MODEL_API_KEY", "").strip()
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://ollama:11434").rstrip("/")
DEFAULT_MODEL = os.environ.get("WORLDSERVA_AI_MODEL", "qwen2.5:3b")
VISION_MODEL = os.environ.get("WORLDSERVA_AI_VISION_MODEL", "qwen2.5vl:3b")
if len(API_KEY) < 32:
    raise RuntimeError("WORLDSERVA_AI_MODEL_API_KEY must be a generated secret of at least 32 characters.")

app = FastAPI(title="WorldServa AI Private Model Gateway", docs_url=None, redoc_url=None)


class Message(BaseModel):
    role: Literal["system", "user", "assistant", "tool"]
    content: str | list[dict] | None = None
    tool_calls: list[dict] | None = None
    tool_call_id: str | None = None


class ChatRequest(BaseModel):
    model: str | None = None
    messages: list[Message] = Field(min_length=1, max_length=30)
    temperature: float = Field(default=0.7, ge=0, le=2)
    max_tokens: int = Field(default=1000, ge=1, le=2000)
    stream: bool = False
    tools: list[dict] | None = Field(default=None, max_length=8)


class SimilarityRequest(BaseModel):
    left: list[float] = Field(min_length=1, max_length=4096)
    right: list[float] = Field(min_length=1, max_length=4096)


@app.get("/healthz")
async def health():
    return {
        "ok": True,
        "service": "worldserva-ai-private-model-gateway",
        "native_cpp": worldserva_native is not None,
    }


@app.post("/v1/similarity")
async def similarity(body: SimilarityRequest, authorization: str | None = Header(default=None)):
    supplied = authorization.removeprefix("Bearer ").strip() if authorization else ""
    if not hmac.compare_digest(supplied, API_KEY):
        raise HTTPException(status_code=401, detail="Invalid WorldServa AI service key.")
    if worldserva_native is None:
        raise HTTPException(status_code=503, detail="Native similarity engine is not available.")
    try:
        score = worldserva_native.cosine_similarity(body.left, body.right)
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=422, detail="Vectors must be non-empty, equal in length, and non-zero.") from exc
    return {"similarity": score}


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

    ollama_messages = []
    contains_images = False
    for item in body.messages:
        if item.role == "assistant" and item.tool_calls:
            normalized_calls = []
            for call in item.tool_calls[:3]:
                function = call.get("function") or {}
                arguments = function.get("arguments") or {}
                if isinstance(arguments, str):
                    try:
                        arguments = json.loads(arguments)
                    except ValueError:
                        arguments = {}
                if function.get("name") and isinstance(arguments, dict):
                    normalized_calls.append({
                        "function": {
                            "name": str(function["name"]),
                            "arguments": arguments,
                        }
                    })
            if not normalized_calls:
                raise HTTPException(status_code=400, detail="Invalid assistant tool call.")
            ollama_messages.append({
                "role": "assistant",
                "content": item.content or "",
                "tool_calls": normalized_calls,
            })
            continue
        if isinstance(item.content, str):
            if not item.content.strip() or len(item.content) > 30000:
                raise HTTPException(status_code=400, detail="Invalid message text.")
            ollama_messages.append({"role": item.role, "content": item.content})
            continue
        if item.role != "user" or len(item.content) < 2 or len(item.content) > 4:
            raise HTTPException(status_code=400, detail="Invalid image message.")
        text_parts = []
        images = []
        for part in item.content:
            if part.get("type") == "text" and isinstance(part.get("text"), str):
                text_parts.append(part["text"])
            elif part.get("type") == "image_url":
                url = (part.get("image_url") or {}).get("url", "")
                match = re.fullmatch(r"data:image/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)", url)
                if not match or len(images) >= 3 or len(match.group(1)) > 2800000:
                    raise HTTPException(status_code=400, detail="Use up to three JPEG, PNG or WebP images, each no larger than 2 MB.")
                try:
                    decoded = base64.b64decode(match.group(1), validate=True)
                except (binascii.Error, ValueError):
                    raise HTTPException(status_code=400, detail="Invalid image encoding.")
                if not decoded or len(decoded) > 2 * 1024 * 1024:
                    raise HTTPException(status_code=400, detail="Each image must be no larger than 2 MB.")
                mime = url[5:].split(";", 1)[0]
                valid_signature = (
                    (mime == "image/jpeg" and decoded.startswith(b"\xff\xd8\xff"))
                    or (mime == "image/png" and decoded.startswith(b"\x89PNG\r\n\x1a\n"))
                    or (mime == "image/webp" and len(decoded) >= 12 and decoded[:4] == b"RIFF" and decoded[8:12] == b"WEBP")
                )
                if not valid_signature:
                    raise HTTPException(status_code=400, detail="The image content does not match its file type.")
                images.append(base64.b64encode(decoded).decode("ascii"))
                contains_images = True
            else:
                raise HTTPException(status_code=400, detail="Unsupported message attachment.")
        if not text_parts or not "".join(text_parts).strip() or sum(map(len, text_parts)) > 30000 or not images:
            raise HTTPException(status_code=400, detail="Include a question and at least one supported image.")
        ollama_messages.append({"role": item.role, "content": "\n".join(text_parts), "images": images})

    selected_model = VISION_MODEL if contains_images else model
    if not selected_model or len(selected_model) > 120:
        raise HTTPException(status_code=400, detail="Invalid vision model name.")

    payload = {
        "model": selected_model,
        "messages": ollama_messages,
        "stream": False,
        "options": {
            "temperature": body.temperature,
            "num_predict": body.max_tokens,
        },
    }
    if body.tools:
        payload["tools"] = body.tools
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

    model_message = result.get("message") or {}
    answer = str(model_message.get("content") or "").strip()
    native_calls = model_message.get("tool_calls") or []
    tool_calls = []
    for call in native_calls[:3]:
        function = call.get("function") or {}
        name = str(function.get("name") or "")
        arguments = function.get("arguments") or {}
        if name and isinstance(arguments, dict):
            tool_calls.append({
                "id": "call_" + uuid.uuid4().hex,
                "type": "function",
                "function": {"name": name, "arguments": json.dumps(arguments)},
            })
    if not answer and not tool_calls:
        raise HTTPException(status_code=502, detail="The local AI model returned an empty response.")

    message = {"role": "assistant", "content": answer or None}
    if tool_calls:
        message["tool_calls"] = tool_calls
    return {
        "id": "wsai-" + uuid.uuid4().hex,
        "object": "chat.completion",
        "created": int(time.time()),
        "model": selected_model,
        "choices": [{"index": 0, "message": message, "finish_reason": "tool_calls" if tool_calls else "stop"}],
    }
