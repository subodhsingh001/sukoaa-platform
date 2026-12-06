relevant = {"A", "B"}
ranked = ["X", "A", "Y"]
recall = len(relevant & set(ranked[:3])) / len(relevant)
rr = next((1/r for r,item in enumerate(ranked, 1) if item in relevant), 0)
print("Recall@3:", recall, "RR:", rr)
