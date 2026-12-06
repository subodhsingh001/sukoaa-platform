cache = {"question": "wfh", "corpus_version": 1, "answer": "2 days"}
current_version = 2
print("Reuse" if cache["corpus_version"] == current_version else "Invalidate and retrieve again")
