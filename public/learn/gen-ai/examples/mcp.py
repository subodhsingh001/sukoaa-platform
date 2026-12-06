# Capability-contract analogy only; this is NOT an MCP client or server.
capabilities = {"read_policy": {"read_only": True}}
request = {"name": "read_policy", "source": "policy-2"}
if request["name"] not in capabilities:
    raise ValueError("Unknown capability")
if request["source"] != "policy-2":
    raise PermissionError("Source outside demo scope")
response = {"source": "policy-2", "days": 30}
print(response)
