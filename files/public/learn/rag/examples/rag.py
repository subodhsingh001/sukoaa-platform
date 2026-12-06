source = {"id": "handbook-v2-p12", "text": "Staff may work from home 3 days per week."}
question = "How many WFH days do I get?"
# Extractive baseline, not an LLM generator.
print(source["text"] + " [" + source["id"] + "]")
