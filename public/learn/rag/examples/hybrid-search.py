lists = [["wfh", "leave"], ["leave", "wfh"]]
scores = {}
for ranking in lists:
    for rank, item in enumerate(ranking, 1):
        scores[item] = scores.get(item, 0) + 1 / (60 + rank)
print(round(scores["wfh"], 6))
