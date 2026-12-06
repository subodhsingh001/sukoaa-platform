plan = ["fetch", "extract", "write"]  # planner stub
state = {}
for step in plan:
    if step == "fetch":
        state["source"] = {"id": "policy-2", "return_days": 30}
    elif step == "extract" and "source" in state:
        state["days"] = state["source"]["return_days"]
    elif step == "write" and "days" in state:
        state["answer"] = f"Return window: {state['days']} days [policy-2]"
    else:
        raise ValueError("Unknown step or missing dependency")
print(state["answer"])
