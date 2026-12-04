# Sukoaa: your first multi-file agent workflow

This is an original, deterministic teaching project. It does not call an LLM,
search the live web, require credentials, or send data anywhere. It demonstrates
explicit evidence handoffs before you add model-directed decisions.

Extract this folder, open a terminal here and run:

Windows:
```powershell
py main.py
py -m unittest -v
```
macOS / Linux:
```sh
python3 main.py
python3 -m unittest -v
```
Expected report: `Return window: 30 days [policy-2]`.
Two test methods cover the report and ten invalid handoff/output combinations.
Python 3.10+ is suitable. The small example also works in Sukoaa's browser Python
compiler when combined into a single file as shown in the lesson.

| File | Responsibility |
| --- | --- |
| tools.py | Approved demonstration policy source |
| workers.py | Research, validate and write a cited report |
| main.py | Coordinate the dependent steps |
| test_project.py | Reject unsupported or invalid evidence |
| graph_main.py | Optional local LangGraph version of the same workflow |

The writer validates its input again, so skipping the analysis function does not
permit an unsupported report. These narrow checks are not a general solution to
factuality or authorization. No authentication or database is implemented here.

## Optional: use the real LangGraph API locally

`graph_main.py` was executed with LangGraph 1.2.25. Its workers are still ordinary,
deterministic Python functions. Installing a graph framework does not turn those
functions into autonomous LLM agents.

Windows:
```powershell
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python graph_main.py
```
macOS / Linux:
```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python graph_main.py
```
`StateGraph` defines shared state. `add_node` registers a worker. `add_edge` sets
the dependency order. `compile()` creates the runnable graph; `invoke({})` runs
it. `START` and `END` mark the entry and terminal boundaries.

This dependency is for your local virtual environment, not the basic browser
Python compiler. The pinned top-level package helps reproduce this example;
transitive dependencies are not fully locked.

## Next checkpoints

1. Add a second approved policy and test that source IDs stay separate.
2. Reject a missing source before invoking the writer.
3. Add a fixed step budget, timeout handling and explicit incomplete outcomes.
4. Introduce a model at a proposal boundary using a validated schema; leave
   authorization, source checks and execution in application code.
5. Compare it against this baseline on held-out tasks. Measure correctness,
   cost, latency and introduced errors before adding more agents.

Learn: https://www.sukoaa.com/learn/gen-ai#agentic-ai
References: https://docs.langchain.com/oss/python/langgraph/graph-api
