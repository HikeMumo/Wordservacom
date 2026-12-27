import os
import unittest

os.environ.setdefault("WORLDSERVA_AI_MODEL_API_KEY", "test-key-" + "x" * 48)

from fastapi.testclient import TestClient
import server


client = TestClient(server.app)
KEY = os.environ["WORLDSERVA_AI_MODEL_API_KEY"]


class GatewayNativeTests(unittest.TestCase):
    def test_health_reports_native_extension(self):
        response = client.get("/healthz")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["ok"])
        self.assertTrue(response.json()["native_cpp"])

    def test_similarity_requires_service_authentication(self):
        response = client.post("/v1/similarity", json={"left": [1, 0], "right": [1, 0]})
        self.assertEqual(response.status_code, 401)

    def test_similarity_endpoint_uses_native_extension(self):
        response = client.post(
            "/v1/similarity",
            headers={"Authorization": "Bearer " + KEY},
            json={"left": [1, 0], "right": [0, 1]},
        )
        self.assertEqual(response.status_code, 200)
        self.assertAlmostEqual(response.json()["similarity"], 0.0)

    def test_similarity_rejects_mismatched_vectors(self):
        response = client.post(
            "/v1/similarity",
            headers={"Authorization": "Bearer " + KEY},
            json={"left": [1], "right": [1, 2]},
        )
        self.assertEqual(response.status_code, 422)

    def test_gateway_returns_model_tool_calls_to_node_orchestrator(self):
        from unittest.mock import patch

        class FakeResponse:
            def raise_for_status(self):
                return None

            def json(self):
                return {"message": {"content": "", "tool_calls": [{
                    "function": {"name": "calculator", "arguments": {"expression": "2+2"}}
                }]}}

        class FakeClient:
            async def __aenter__(self):
                return self

            async def __aexit__(self, *args):
                return False

            async def post(self, *args, **kwargs):
                return FakeResponse()

        request = {
            "messages": [
                {"role": "system", "content": "Use tools when appropriate."},
                {"role": "user", "content": "Calculate 2+2."},
            ],
            "tools": [{
                "type": "function",
                "function": {
                    "name": "calculator",
                    "description": "Calculate.",
                    "parameters": {"type": "object", "properties": {"expression": {"type": "string"}}},
                },
            }],
        }
        with patch.object(server.httpx, "AsyncClient", return_value=FakeClient()):
            response = client.post(
                "/v1/chat/completions",
                headers={"Authorization": "Bearer " + KEY},
                json=request,
            )
        self.assertEqual(response.status_code, 200)
        call = response.json()["choices"][0]["message"]["tool_calls"][0]
        self.assertEqual(call["function"]["name"], "calculator")
        self.assertEqual(call["function"]["arguments"], '{"expression": "2+2"}')

    def test_gateway_accepts_multiturn_tool_results(self):
        from unittest.mock import patch

        class FakeResponse:
            def raise_for_status(self):
                return None

            def json(self):
                return {"message": {"content": "The answer is 4."}}

        class FakeClient:
            payload = None

            async def __aenter__(self):
                return self

            async def __aexit__(self, *args):
                return False

            async def post(self, url, json):
                self.payload = json
                return FakeResponse()

        fake = FakeClient()
        request = {
            "messages": [
                {"role": "system", "content": "You are WorldServa AI."},
                {"role": "assistant", "content": None, "tool_calls": [{
                    "id": "call_test",
                    "type": "function",
                    "function": {"name": "calculator", "arguments": '{"expression": "2+2"}'},
                }]},
                {"role": "tool", "tool_call_id": "call_test", "content": "Result: 4"},
                {"role": "user", "content": "Explain the result."},
            ],
        }
        with patch.object(server.httpx, "AsyncClient", return_value=fake):
            response = client.post(
                "/v1/chat/completions",
                headers={"Authorization": "Bearer " + KEY},
                json=request,
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(fake.payload["messages"][1]["tool_calls"][0]["function"]["arguments"], {"expression": "2+2"})
        self.assertEqual(fake.payload["messages"][2]["role"], "tool")
        self.assertEqual(fake.payload["messages"][2]["content"], "Result: 4")


if __name__ == "__main__":
    unittest.main()
