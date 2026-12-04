"""Deterministic role functions, not live LLM agents."""
from tools import read_policy

def research():
    return read_policy("policy-2")

def analyze(item):
    reference = read_policy(item.get("source"))
    days = item.get("days")
    if type(days) is not int or days <= 0:
        raise ValueError("Invalid days")
    if days != reference["days"]:
        raise ValueError("Unsupported value")
    return {"source": item["source"], "days": days}

def write_report(checked):
    # Validate again at the output boundary, even if a caller skipped analyze().
    item = analyze(checked)
    return f"Return window: {item['days']} days [{item['source']}]"
