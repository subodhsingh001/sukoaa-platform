state = {"evidence": None, "calls": 0}
for _ in range(3):  # bounded controller; deterministic model substitute
    action = "finish" if state["evidence"] else "read_policy"
    if action == "finish":
        print(state["evidence"])
        break
    if state["calls"] >= 2:
        print("Incomplete: call budget reached")
        break
    state["calls"] += 1
    state["evidence"] = "Returns within 30 days"  # tool observation
