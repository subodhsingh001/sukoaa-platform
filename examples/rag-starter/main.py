import argparse
import json
from pathlib import Path
from pipeline import answer

def load_docs():
    return json.loads(Path(__file__).with_name("corpus.json").read_text())

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("question", nargs="?", default="How many WFH days do I get?")
    parser.add_argument("--mode", choices=["bm25", "hybrid"], default="hybrid")
    args = parser.parse_args()
    # Fixed demo identity. Never trust this pattern as production authentication.
    caller = {"tenant": "acme", "groups": ["staff"]}
    result = answer(args.question, load_docs(), caller, mode=args.mode)
    print(result["text"])
