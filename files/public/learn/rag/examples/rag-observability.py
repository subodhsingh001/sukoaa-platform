stages_ms = {"retrieve": 40, "rerank": 60, "answer": 100}
print("Sequential total:", sum(stages_ms.values()), "ms")
print("Logged fields:", ["request_id", "stage", "duration_ms", "index_version"])
