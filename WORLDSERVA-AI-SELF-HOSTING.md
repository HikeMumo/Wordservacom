# WORLDSERVA AI — self-hosted model

This implementation removes the OpenAI dependency from the WorldServa AI chat route. The website backend now calls a private, OpenAI-compatible gateway that you operate. That gateway calls Ollama on the same private Docker network. No end-user API key is required.

## What is ready in this repository

- The existing signed-in WorldServa AI chat UI is retained.
- The Node backend validates the signed-in session and sends requests to the private model gateway.
- The private Python gateway checks a founder-generated bearer key before it accepts model requests.
- Ollama runs the open-weight model locally; the default is `qwen2.5:3b`.
- Conversation history is retained in the signed-in user's browser on that device. It is not yet synced between devices or stored as cloud memory.
- No OpenAI API key or external AI provider is used by this design.

## Create the private service key

From the repository root, run:

```bash
node scripts/generate-worldserva-ai-key.mjs
```

Copy the generated value. Keep it private. Add the same value to the `.env` file on the computer that will host the model as `WORLDSERVA_AI_MODEL_API_KEY`, and to the Render web service as a secret environment variable with the same name. Do not commit `.env` or expose the key in browser code.

Example local `.env` (replace the placeholder with the generated value):

```dotenv
WORLDSERVA_AI_MODEL_API_KEY=replace-with-generated-secret
WORLDSERVA_AI_MODEL=qwen2.5:3b
OLLAMA_MODEL=qwen2.5:3b
```

## Start the local model server

Install Docker Desktop on the always-on computer. From the repository root:

```bash
docker compose --env-file .env -f docker-compose.ai.yml up -d ollama worldserva-ai-runtime
docker compose --env-file .env -f docker-compose.ai.yml --profile setup run --rm model-pull
```

The gateway listens on `127.0.0.1:8088` only. Ollama itself is not published to the public internet.

Check the local gateway:

```bash
curl http://127.0.0.1:8088/healthz
```

## Connect the WorldServa website

The Render web service needs these environment variables:

- `WORLDSERVA_AI_MODEL_URL`: the HTTPS base URL of a secure private tunnel to the computer's gateway, without the `/v1/chat/completions` suffix.
- `WORLDSERVA_AI_MODEL_API_KEY`: the same generated secret used by the private gateway.
- `WORLDSERVA_AI_MODEL`: `qwen2.5:3b` (or a model that has been downloaded into Ollama).

The gateway port must remain private. Use an authenticated HTTPS tunnel or private network; do not expose port 8088 or Ollama port 11434 directly to the internet. Configure the tunnel to forward to `http://127.0.0.1:8088`. The tunnel provider is transport only; inference remains on your computer.

Until the model computer and secure tunnel are online and the Render variables are configured, the chat endpoint intentionally returns a clear 503 configuration message. This is expected and avoids silently falling back to a paid third-party AI provider.

## Python and C++ integration

The private gateway is written in Python (FastAPI) and calls Ollama over the private Docker network. It forwards model tool definitions and supports multi-turn tool results so the Node.js orchestration layer can execute verified platform tools.

The C++ extension is compiled into the gateway image with pybind11. Its authenticated `/v1/similarity` endpoint computes cosine similarity, and the Node.js AI orchestration layer exposes that capability as an optional model tool. Ordinary chat does not depend on calling the native endpoint.

Cython is intentionally reserved for Python hot paths only after profiling demonstrates a performance bottleneck. ctypes is the preferred standard-library bridge when integrating an existing stable C ABI library. The lower-level CPython C API is not selected because its manual reference-counting and maintenance costs are not justified by a measured need.

## Current boundaries

This is a self-hosted inference foundation, not a foundation model trained from scratch. The selected model is open-weight software that WorldServa can run and customize. Its capabilities and response speed depend on the computer's RAM, CPU/GPU, and available storage.

Conversation history currently stays in local browser storage per signed-in email on that device. Cross-device cloud history, account-level memory controls, model fine-tuning, moderation dashboards, usage analytics, and a public developer API-key issuance/revocation portal are separate next-stage features; they are not claimed as completed here.
