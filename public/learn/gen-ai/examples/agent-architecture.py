def lookup_order(order_id):
    return {7: "dispatched"}.get(order_id, "not found")

tools = {"lookup_order": lookup_order}
state = {"remaining": 1, "observations": []}
proposal = {"name": "lookup_order", "order_id": 7}
if state["remaining"] > 0 and proposal["name"] in tools:
    if type(proposal["order_id"]) is not int:
        raise ValueError("Expected an integer")
    state["remaining"] -= 1
    state["observations"].append(tools[proposal["name"]](proposal["order_id"]))
print(state)
