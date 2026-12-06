distances = {"A": 0.1, "B": 0.2, "C": 0.8}
exact = sorted(distances, key=distances.get)[:2]
visited = ["B", "C"]
print("Exact:", exact)
print("ANN recall@2:", len(set(exact) & set(visited)) / len(exact))
