"""Optional local LangGraph version. No model or API key is used."""
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from workers import research, analyze, write_report

class ReportState(TypedDict, total=False):
    evidence: dict
    checked: dict
    report: str

def research_node(state: ReportState):
    return {"evidence": research()}

def analyze_node(state: ReportState):
    return {"checked": analyze(state["evidence"])}

def write_node(state: ReportState):
    return {"report": write_report(state["checked"])}

builder = StateGraph(ReportState)
builder.add_node("research", research_node)
builder.add_node("analyze", analyze_node)
builder.add_node("write", write_node)
builder.add_edge(START, "research")
builder.add_edge("research", "analyze")
builder.add_edge("analyze", "write")
builder.add_edge("write", END)
app = builder.compile()

if __name__ == "__main__":
    print(app.invoke({})["report"])
