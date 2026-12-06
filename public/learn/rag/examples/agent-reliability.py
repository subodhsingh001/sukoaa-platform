completed = set()
def apply_once(key):
    if key in completed:
        return "duplicate skipped"
    completed.add(key)
    return "applied"
print(apply_once("job-1"))
print(apply_once("job-1"))
