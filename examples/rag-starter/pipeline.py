"""Offline extractive baseline. No LLM, database, authentication server or network."""
from retrieval import eligible, permitted, retrieve, topic

def pack(candidates, budget):
    if type(budget) is not int or budget < 0:
        raise ValueError("budget must be a non-negative integer")
    result = []
    seen = set()
    for doc in candidates:
        cost = doc["tokenCost"]  # authored teaching cost, not a measured tokenizer
        if type(cost) is not int or cost < 0:
            raise ValueError("Invalid chunk cost")
        if doc["id"] not in seen and cost <= budget:
            result.append(doc)
            seen.add(doc["id"])
            budget -= cost
    return result

def answer(query, docs, caller, mode="hybrid", budget=70, k=3):
    wanted = topic(query)
    candidates = retrieve(query, docs, caller, mode, k)
    # Explicit topic rule; not a trained cross-encoder or general relevance model.
    reranked = sorted(candidates, key=lambda d: d["topic"] == wanted, reverse=True)
    context = pack(reranked, budget)
    supported = [d for d in context if d["topic"] == wanted and wanted != "unknown"]
    if not supported:
        return {"status": "insufficient_evidence", "text": "Insufficient evidence for this question.",
                "citation": None, "candidates": [d["id"] for d in candidates],
                "context": [d["id"] for d in context]}
    source = supported[0]
    # Recheck immediately before returning. A real service must consult its
    # current authoritative scope/version service, not a stale in-memory snapshot.
    if not permitted(source, caller) or source not in eligible(docs, caller):
        raise PermissionError("Evidence no longer eligible")
    return {"status": "answered", "text": source["text"] + " [" + source["id"] + "]",
            "citation": source["id"], "candidates": [d["id"] for d in candidates],
            "context": [d["id"] for d in context]}
