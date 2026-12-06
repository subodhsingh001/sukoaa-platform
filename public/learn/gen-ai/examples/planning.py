# These two reads are independent; this tiny example executes them serially.
def read_order():
    return {"age_days": 12}
def read_policy():
    return {"return_days": 30}
order = read_order()
policy = read_policy()
eligible = order["age_days"] <= policy["return_days"]
print("Within window:", eligible)
