"""Approved local demonstration data. No network or credentials."""
SOURCES = {"policy-2": {"days": 30}}

def read_policy(source_id):
    if source_id not in SOURCES:
        raise ValueError("Unknown source")
    return {"source": source_id, **SOURCES[source_id]}
