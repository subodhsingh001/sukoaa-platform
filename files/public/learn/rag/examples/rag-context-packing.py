remaining = 1000 - 200 - 100 - 100 - 200
chunks = [("rule", 250), ("extra", 200)]  # illustrative token costs
packed = []
for name, cost in chunks:
    if cost <= remaining:
        packed.append(name)
        remaining -= cost
print(packed, "remaining:", remaining)
