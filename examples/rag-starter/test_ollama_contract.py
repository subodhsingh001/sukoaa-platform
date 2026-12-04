import json
import unittest
from unittest.mock import patch
from main import load_docs
from ollama_main import embeddings, run_local, validate_quote

class OllamaContractTests(unittest.TestCase):
    def test_embed_contract_and_structured_chat(self):
        calls = []
        def fake(path, payload):
            calls.append((path, payload))
            if path == "/api/embed":
                return {"embeddings": [[1.0, 0.0] for _ in payload["input"]]}
            return {"message": {"content": json.dumps({"source_id": "wfh-v2", "quote": "Staff may work from home 3 days per week."})}}
        with patch("ollama_main.call_local", side_effect=fake):
            answer = run_local("WFH days?", load_docs(), {"tenant": "acme", "groups": ["staff"]})
        self.assertIn("[wfh-v2]", answer)
        self.assertEqual(calls[0][0], "/api/embed")
        self.assertFalse(calls[0][1]["truncate"])
        self.assertTrue(all("restricted compensation" not in s for s in calls[0][1]["input"]))
        self.assertEqual(calls[1][0], "/api/chat")
        self.assertFalse(calls[1][1]["stream"])
        self.assertEqual(calls[1][1]["format"]["required"], ["source_id", "quote"])

    def test_invalid_embeddings_and_quotes_rejected(self):
        for payload in [{"embeddings": []}, {"embeddings": [[1, 2], [1]]},
                        {"embeddings": [[float("nan")], [1]]}, {"embeddings": [[0], [0]]}]:
            with patch("ollama_main.call_local", return_value=payload):
                with self.assertRaises(ValueError):
                    embeddings(["a", "b"], "test")
        context = [d for d in load_docs() if d["id"] == "wfh-v2"]
        for proposal in [{"source_id": "payroll", "quote": "private"},
                         {"source_id": "wfh-v2", "quote": "5 days"},
                         {"source_id": "wfh-v2", "quote": ""}]:
            with self.assertRaises(ValueError):
                validate_quote(proposal, context)

    def test_no_call_for_unanswerable_or_unauthorized(self):
        with patch("ollama_main.call_local") as api:
            self.assertIn("Insufficient", run_local("abroad?", load_docs(), {"tenant": "acme", "groups": ["staff"]}))
            self.assertIn("Insufficient", run_local("WFH?", load_docs(), {"tenant": "acme", "groups": []}))
            api.assert_not_called()

if __name__ == "__main__":
    unittest.main()
