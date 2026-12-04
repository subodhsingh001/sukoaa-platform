import unittest
from main import run
from workers import analyze, write_report

class ReportTests(unittest.TestCase):
    def test_supported_report(self):
        self.assertEqual(run(), "Return window: 30 days [policy-2]")

    def test_rejects_bad_evidence(self):
        for item in [{"source": "missing", "days": 30},
                     {"source": "policy-2", "days": 60},
                     {"source": "policy-2", "days": 0},
                     {"source": "policy-2", "days": True},
                     {"source": "policy-2"}]:
            for boundary in (analyze, write_report):
                with self.subTest(item=item, boundary=boundary.__name__):
                    with self.assertRaises(ValueError):
                        boundary(item)

if __name__ == "__main__":
    unittest.main()
