def lookup_order(order_id):
    return {"status": {7: "dispatched"}.get(order_id, "not found")}

def dispatch(name, args):
    if name != "lookup_order":
        raise ValueError("Unknown tool")
    if set(args) != {"order_id"} or type(args["order_id"]) is not int:
        raise ValueError("Expected only an integer order_id")
    return lookup_order(args["order_id"])

print(dispatch("lookup_order", {"order_id": 7}))
try:
    dispatch("delete_order", {"order_id": 7})
except ValueError as error:
    print(error)
