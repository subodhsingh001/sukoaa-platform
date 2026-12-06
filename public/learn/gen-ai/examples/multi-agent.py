def researcher():
    return {"source": "policy-2", "days": 30}
def analyst(evidence):
    if type(evidence["days"]) is not int or evidence["days"] <= 0:
        raise ValueError("Invalid return window")
    return evidence
def writer(checked):
    return f"Return window: {checked['days']} days [{checked['source']}]"
# Role-based workflow with deterministic workers, not live LLM agents.
print(writer(analyst(researcher())))
