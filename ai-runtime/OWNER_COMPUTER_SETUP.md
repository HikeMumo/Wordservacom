# WorldServa AI on the owner's computer

This runtime is prepared for a future computer. It is not active until the owner installs Docker, creates a Cloudflare Tunnel, downloads the models, and configures the matching secret on the Render web service.

## Architecture and security

- The WorldServa website sends requests to its existing Render backend.
- Render forwards requests to this private model gateway over an authenticated HTTPS Cloudflare Tunnel.
- The gateway sends prompts to Ollama over a private Docker network.
- Ollama and the gateway publish **no host ports**. Do not expose port 11434 or 8088 to the public internet.
- The gateway requires the same high-entropy bearer secret configured on Render. Keep it private.
- The tunnel token is also a secret. Store both values only in the local `.env` file and the appropriate secret settings.

## Computer requirements

The model size must be chosen after checking the computer's RAM, CPU, available storage, and whether it has a supported GPU. The initial defaults are small starter models, not a promise of fast performance. Vision requests use a separate vision model and can need substantially more memory.

For reliable continuous service, the computer must stay powered on, awake, connected to the internet, and running Docker. A home computer is not equivalent to a managed 24/7 server; power or ISP outages will interrupt AI requests.

## Setup when the computer is available

1. Install Docker Desktop on a supported Windows 11 computer, or Docker Engine on Linux. On Windows, enable the WSL 2 backend.
2. Install Git, or download this repository and open a terminal in `ai-runtime`.
3. Copy `.env.example` to `.env`. Generate a random secret of at least 32 characters for `WORLDSERVA_AI_MODEL_API_KEY`. Do not reuse a website password.
4. In Cloudflare Zero Trust, create a remotely-managed tunnel. Add a public hostname such as `ai-origin.your-domain.example` and route it to `http://gateway:8088` from the tunnel container's Docker network. Copy the tunnel token into `CLOUDFLARE_TUNNEL_TOKEN` in `.env`. Do not publish the Ollama or gateway ports.
5. Start the stack: `docker compose up -d --build`.
6. Download the configured models:
   - `docker compose exec ollama ollama pull qwen2.5:3b`
   - `docker compose exec ollama ollama pull qwen2.5vl:3b`
7. Check the local containers with `docker compose ps` and review logs with `docker compose logs --tail=100 gateway cloudflared`.
8. Verify the public tunnel hostname responds at `https://ai-origin.your-domain.example/healthz`. The response should only confirm service health; it must not expose model details or secrets.
9. In the Render service's environment settings, set:
   - `WORLDSERVA_AI_MODEL_URL` = `https://ai-origin.your-domain.example/v1/chat/completions`
   - `WORLDSERVA_AI_MODEL_API_KEY` = the exact same random secret used by the gateway.
   - `WORLDSERVA_AI_MODEL` = the chosen text model name.
10. Deploy the Render service and test ordinary text, then image questions. Do not announce the computer-backed AI as operational until both paths have been tested end-to-end.

## Model and configuration notes

The gateway defaults to `qwen2.5:3b` for text and `qwen2.5vl:3b` for vision. Change these only after checking the computer's hardware and confirming the exact model tags available from Ollama. Keep the text and vision model names consistent between Ollama and the gateway configuration.

## Troubleshooting

- `503` from the gateway usually means Ollama is unavailable or the selected model has not been downloaded.
- `401` means the Render and gateway bearer secrets do not match.
- `502` means Ollama returned an error or an empty response; inspect gateway logs without sharing secrets.
- Slow responses can mean the model is too large for the computer. Benchmark before increasing model size.
- If the tunnel is disconnected, check the Cloudflare tunnel status and `docker compose logs cloudflared`.

Never paste the `.env` file, tunnel token, or bearer secret into chat, GitHub, screenshots, or public support posts.
