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


if __name__ == "__main__":
    unittest.main()
