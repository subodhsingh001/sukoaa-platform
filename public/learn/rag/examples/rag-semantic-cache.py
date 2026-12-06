entry = {"tenant": "acme", "scope_epoch": 7, "corpus": 2}
caller = {"tenant": "acme", "scope_epoch": 8}
valid = entry["tenant"] == caller["tenant"] and entry["scope_epoch"] == caller["scope_epoch"]
print("Cache hit" if valid else "Cache bypass")
