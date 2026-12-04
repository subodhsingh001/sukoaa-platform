# Sukoaa: a small, testable RAG project

All data is fictional. This is a learning baseline, not a deployed production
service or a security certification. It starts from curated JSON passages; it
does not parse arbitrary PDFs, perform OCR, run a database or authenticate users.

## Run without accounts or dependencies

Open a terminal inside this extracted folder.

Windows:
```powershell
py main.py
py -m unittest -v
py evaluate.py
py main.py "Can I work from abroad?"
```
macOS / Linux:
```sh
python3 main.py
python3 -m unittest -v
python3 evaluate.py
python3 main.py "Can I work from abroad?"
```
Use Python 3.10 or newer. The first answer is:
`Staff may work from home 3 days per week. [wfh-v2]`
The abroad question returns insufficient evidence.

| File | Responsibility |
| --- | --- |
| corpus.json | Fictional versioned passages and demo scope metadata |
| retrieval.py | Eligibility, actual BM25 and RRF ranking |
| pipeline.py | Rule-based reranking, budget packing and extractive answer |
| cases.json / evaluate.py | Labeled synthetic evaluation |
| test_rag.py | Failure, scope, freshness and budget tests |
| ollama_main.py | Optional real local embedding/chat API adapter |
| test_ollama_contract.py | Adapter shape and failure tests using fake responses |

The hybrid baseline uses **hand-authored topic features**, not trained embeddings.
The reranker is an explicit topic rule, not a cross-encoder. Generation quotes
source text; it is not an LLM. Token costs are illustrative, not a tokenizer.
The demo caller is a fixed dictionary, not verified authentication. Permission
rechecks use an in-memory snapshot, not a live authorization service.

Try `main.py "Remote allowance?" --mode bm25` and compare `--mode hybrid`.
Inspect candidates and context with `pipeline.answer()` to diagnose the gap.
`evaluate.py` measures only the included tiny synthetic fixture; do not report
its results as model accuracy or your production application's performance.

## Optional: real local embeddings and a local model

Install Ollama from https://ollama.com/download and start its local service.
Review the model licenses and your machine's available memory/disk space.
Then run:
```sh
ollama pull embeddinggemma
ollama pull gemma3:1b
```
Windows: `py ollama_main.py`
macOS / Linux: `python3 ollama_main.py`

The adapter calls only http://localhost:11434/api/embed and /api/chat.
It sends eligible current passages to embeddings, performs exact cosine search
and RRF, requests JSON containing a source ID and verbatim quote, then rejects
an unknown source or unsupported quote. `RAG_EMBED_MODEL` and `RAG_CHAT_MODEL`
can select other compatible installed models. A model change needs fresh
representations and evaluation. This demo recomputes vectors each run.

The API contract and validators were tested with fake responses against the
current documentation. Live inference, model download, performance, licenses
for your use case and behavior on your hardware were not verified here.
A quote match is a narrow validator, not a general proof of relevance, safety
or entailment. Model output may be rejected. Do not suppress that failure.

Official API documentation:
- https://docs.ollama.com/api/embed
- https://docs.ollama.com/api/chat
- https://docs.ollama.com/capabilities/structured-outputs

## Checkpoints for a more realistic application

1. Build an ingestion stage with structure-preserving parsing, source approval,
   stable locators, content hashes and explicit quarantine behavior.
2. Replace demo identity with verified authentication and query-layer scope.
3. Evaluate real embeddings against lexical, hybrid and long-context baselines.
4. Add source/version lineage, delete propagation and cache invalidation.
5. Use a model-specific tokenizer, real deadlines and bounded retry/cancellation.
6. Add held-out realistic queries, counterfactual failures and source conflicts.
7. Measure p50/p95 latency, cost and separate retrieval/answer quality; keep
   private content out of general-purpose telemetry.
8. Only then consider a public service, with durable storage and operational review.

Course: https://www.sukoaa.com/learn/rag
