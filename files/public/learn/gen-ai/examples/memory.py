memory = {}
def remember(user, value, expires):
    memory[(user, "language")] = {"value": value, "expires": expires}
def recall(user, day):
    record = memory.get((user, "language"))
    return record["value"] if record and day < record["expires"] else None
remember("subo", "Python", expires=30)
print(recall("subo", 2), recall("other-user", 2))
remember("subo", "SQL", expires=30)
print(recall("subo", 2), recall("subo", 30))
