orders = {7: "dispatched"}
proposal = {"tool": "lookup_order", "order_id": 7}  # model stub
if proposal["tool"] != "lookup_order":
    raise ValueError("Unknown tool")
order_id = proposal["order_id"]
if type(order_id) is not int:
    raise ValueError("Expected an integer")
result = orders.get(order_id, "not found")
print(f"Order {order_id}: {result}")
