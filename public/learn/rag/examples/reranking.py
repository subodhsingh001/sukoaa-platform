candidates = [{"id": "furniture", "topic": "equipment"}, {"id": "handbook", "topic": "wfh"}]
ranked = sorted(candidates, key=lambda c: c["topic"] == "wfh", reverse=True)
print([c["id"] for c in ranked])
