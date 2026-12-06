caller = {"tenant": "acme", "groups": {"staff"}}
records = [{"id": "handbook", "tenant": "acme", "groups": {"staff"}},
           {"id": "payroll", "tenant": "acme", "groups": {"payroll"}},
           {"id": "beta", "tenant": "beta", "groups": {"staff"}}]
allowed = [r["id"] for r in records if r["tenant"] == caller["tenant"] and r["groups"] & caller["groups"]]
print(allowed)
