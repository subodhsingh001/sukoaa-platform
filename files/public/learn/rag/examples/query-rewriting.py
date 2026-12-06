query = "WFH days for policy HR-42?"
expanded = query + " work from home allowance" if "wfh" in query.lower() else query
print(expanded)
