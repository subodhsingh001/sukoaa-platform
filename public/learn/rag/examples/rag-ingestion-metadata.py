record = {"chunk_id": "hb-v2-p12", "document_id": "handbook", "version": 2,
          "tenant": "acme", "groups": ["staff"], "page": 12}
required = {"chunk_id", "document_id", "version", "tenant", "groups", "page"}
print("Valid:", required <= record.keys() and bool(record["groups"]))
