"""Real BM25 + RRF; semantic features below are hand-authored, not model embeddings."""
import math
import re

def tokens(text):
    return re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", text.lower())

def topic(query):
    words = set(tokens(query))
    if words & {"abroad", "overseas"}:
        return "abroad"  # preserve an important scope distinction
    if words & {"equipment", "furniture"}:
        return "equipment"
    if words & {"wfh", "remote", "home"}:
        return "wfh"
    if words & {"leave", "holiday", "vacation"}:
        return "leave"
    if "payroll" in words:
        return "payroll"
    return "unknown"

def permitted(doc, caller):
    return (bool(caller.get("tenant")) and doc.get("tenant") == caller["tenant"]
            and bool(set(doc.get("groups", [])) & set(caller.get("groups", []))))

def eligible(docs, caller):
    return [d for d in docs if d.get("current") is True and permitted(d, caller)]

def bm25(query, docs):
    if not docs:
        return []
    q = set(tokens(query))
    rows = [tokens(d["text"]) for d in docs]
    avg = sum(map(len, rows)) / len(rows) or 1
    scores = []
    for doc, row in zip(docs, rows):
        score = 0.0
        for term in q:
            df = sum(term in other for other in rows)
            tf = row.count(term)
            idf = math.log(1 + (len(rows) - df + 0.5) / (df + 0.5))
            score += idf * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * len(row) / avg)) if tf else 0
        if score > 0:
            scores.append((doc["id"], score))
    return sorted(scores, key=lambda item: (-item[1], item[0]))

def rrf(rankings, constant=60):
    if not isinstance(constant, int) or constant < 1:
        raise ValueError("constant must be a positive integer")
    scores = {}
    for ranking in rankings:
        seen = set()
        for rank, item in enumerate(ranking, 1):
            if item in seen:
                continue
            seen.add(item)
            scores[item] = scores.get(item, 0) + 1 / (constant + rank)
    return sorted(scores, key=lambda key: (-scores[key], key))

def retrieve(query, docs, caller, mode="hybrid", k=3):
    if mode not in {"bm25", "hybrid"} or type(k) is not int or not 1 <= k <= 10:
        raise ValueError("Invalid retrieval settings")
    allowed = eligible(docs, caller)
    lexical = [key for key, _ in bm25(query, allowed)]
    # Explicit teaching substitute. Replace at this boundary with compatible
    # query/document embeddings, evaluated inside the same permitted scope.
    semantic_fixture = [d["id"] for d in allowed if d["topic"] == topic(query)]
    ranking = lexical if mode == "bm25" else rrf([lexical, semantic_fixture])
    by_id = {d["id"]: d for d in allowed}
    return [by_id[key] for key in ranking[:k]]
