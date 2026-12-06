gaps = {"exact_identifier": "lexical or hybrid", "missing_subject": "contextual prefix",
        "multi_hop": "bounded decomposition", "table_layout": "structure-aware parsing"}
for gap in ["exact_identifier", "multi_hop"]:
    print(gap + ": " + gaps[gap])
