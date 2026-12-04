import unittest
from copy import deepcopy
from main import load_docs
from pipeline import answer, pack
from retrieval import retrieve, rrf

class RagTests(unittest.TestCase):
    def setUp(self):
        self.docs = load_docs()
        self.caller = {"tenant": "acme", "groups": ["staff"]}

    def test_current_source_and_citation(self):
        result = answer("WFH days?", self.docs, self.caller)
        self.assertEqual(result["citation"], "wfh-v2")
        self.assertIn("3 days", result["text"])
        self.assertNotIn("wfh-v1", result["candidates"])

    def test_scope_boundary_before_ranking(self):
        for query in ["WFH", "payroll", "leave", "remote"]:
            rows = retrieve(query, self.docs, self.caller)
            self.assertTrue(all(d["tenant"] == "acme" and "staff" in d["groups"] for d in rows))
            self.assertNotIn("payroll", [d["id"] for d in rows])
        self.assertEqual(answer("payroll", self.docs, self.caller)["status"], "insufficient_evidence")

    def test_revocation_and_missing_identity(self):
        for caller in [{}, {"tenant": "acme", "groups": []}, {"tenant": "missing", "groups": ["staff"]}]:
            self.assertEqual(answer("WFH", self.docs, caller)["citation"], None)

    def test_unknown_and_related_but_unanswerable(self):
        for query in ["Can I work from abroad?", "quantum chemistry"]:
            self.assertEqual(answer(query, self.docs, self.caller)["citation"], None)

    def test_budget_blocks_answer_without_evidence(self):
        self.assertEqual(answer("WFH", self.docs, self.caller, budget=0)["citation"], None)
        packed = pack(self.docs[1:3], 35)
        self.assertEqual([d["id"] for d in packed], ["wfh-v2"])

    def test_change_and_delete(self):
        docs = deepcopy(self.docs)
        for d in docs:
            if d["id"] == "wfh-v2":
                d["text"] = "Staff may work from home 2 days per week."
        self.assertIn("2 days", answer("WFH", docs, self.caller)["text"])
        docs = [d for d in docs if d["id"] != "wfh-v2"]
        self.assertEqual(answer("WFH", docs, self.caller)["citation"], None)

    def test_rrf_and_invalid_config(self):
        self.assertEqual(rrf([["A", "B"], ["B", "A"]]), ["A", "B"])
        for settings in [{"budget": -1}, {"budget": True}, {"k": 0}, {"mode": "unknown"}]:
            with self.assertRaises(ValueError):
                answer("WFH", self.docs, self.caller, **settings)

    def test_lexical_vs_expanded_semantic_fixture(self):
        query = "What is my remote work allowance?"
        self.assertEqual(answer(query, self.docs, self.caller)["citation"], "wfh-v2")

if __name__ == "__main__":
    unittest.main()
