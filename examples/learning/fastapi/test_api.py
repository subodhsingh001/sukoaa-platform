import unittest
from fastapi.testclient import TestClient
from main import app
from app.store import reset_products

class ApiTests(unittest.TestCase):
    def setUp(self):
        reset_products()
        self.client = TestClient(app)
    def test_health(self):
        self.assertEqual(self.client.get("/health").json(), {"ok": True})
    def test_filters(self):
        self.assertEqual(len(self.client.get("/products?in_stock=true").json()["data"]), 2)
    def test_bad_parameters(self):
        self.assertEqual(self.client.get("/products?limit=500").status_code, 422)
        self.assertEqual(self.client.get("/products/nope").status_code, 422)
    def test_missing(self):
        self.assertEqual(self.client.get("/products/99").status_code, 404)
    def test_create_update_delete(self):
        response = self.client.post("/products", json={"title": "Pen", "price": 3})
        self.assertEqual(response.status_code, 201)
        product_id = response.json()["id"]
        self.assertEqual(self.client.get(f"/products/{product_id}").json()["title"], "Pen")
        self.assertEqual(self.client.patch(f"/products/{product_id}", json={"price": 4}).json()["price"], 4)
        self.assertEqual(self.client.delete(f"/products/{product_id}").status_code, 204)
        self.assertEqual(self.client.get(f"/products/{product_id}").status_code, 404)
        self.assertEqual(self.client.post("/products", json={"title": "Pen", "price": -1}).status_code, 422)
    def test_openapi_includes_routers(self):
        spec = self.client.get("/openapi.json").json()
        self.assertIn("/health", spec["paths"])
        self.assertIn("post", spec["paths"]["/products"])

if __name__ == "__main__":
    unittest.main()
