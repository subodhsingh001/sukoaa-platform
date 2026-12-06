source = {"id": "hb-v2-p12", "days": 3}
claim = {"source": "hb-v2-p12", "days": 5}
print("Citation exists:", claim["source"] == source["id"])
print("Value supported:", claim["days"] == source["days"])
