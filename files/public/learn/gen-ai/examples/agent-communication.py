message = {"task": "report-1", "from": "research", "to": "analysis",
           "status": "ok", "payload": {"source": "policy-2", "days": 30}}
roles = {"research", "analysis", "writer"}
if message["from"] not in roles or message["to"] not in roles:
    raise ValueError("Unknown role")
payload = message["payload"]
if message["status"] != "ok" or type(payload["days"]) is not int:
    raise ValueError("Invalid handoff")
print(f"{message['task']}: {message['from']} -> {message['to']}")
print(payload["source"], payload["days"])
