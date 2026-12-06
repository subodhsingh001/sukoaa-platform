source = {"id": "policy-2", "days": 30}
draft = {"days": 60, "citation": None}
def errors(candidate):
    return [name for name, ok in {
        "value": candidate["days"] == source["days"],
        "citation": candidate["citation"] == source["id"],
    }.items() if not ok]
print("Before:", errors(draft))
# Deterministic refiner; a real model proposal would need the same checks.
draft = {"days": source["days"], "citation": source["id"]}
print("After:", errors(draft))
