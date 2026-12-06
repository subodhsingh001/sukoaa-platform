# Single-file preview. Download the project for the same code split into files.
sources = {"policy-2": {"days": 30}}
def research():
    return {"source": "policy-2", **sources["policy-2"]}
def analyze(item):
    if item["source"] not in sources:
        raise ValueError("Unknown source")
    if type(item["days"]) is not int or item["days"] <= 0:
        raise ValueError("Invalid days")
    if item["days"] != sources[item["source"]]["days"]:
        raise ValueError("Unsupported value")
    return item
checked = analyze(research())
print(f"Return window: {checked['days']} days [{checked['source']}]")
