import json
from pathlib import Path
from main import load_docs
from pipeline import answer

if __name__ == "__main__":
    cases = json.loads(Path(__file__).with_name("cases.json").read_text())
    docs = load_docs()
    for mode in ["bm25", "hybrid"]:
        correct, recall, reciprocal = 0, [], []
        for case in cases:
            result = answer(case["question"], docs, case, mode=mode)
            correct += result["citation"] == case["expected"]
            expected = case["expected"]
            if expected is not None:  # each answerable toy case has one gold ID
                ids = result["candidates"]
                recall.append(int(expected in ids))
                reciprocal.append(1/(ids.index(expected)+1) if expected in ids else 0)
        print(f"{mode}: answer outcomes {correct}/{len(cases)}; recall@3 {sum(recall)/len(recall):.2f}; MRR {sum(reciprocal)/len(reciprocal):.2f}")
    print("Tiny synthetic fixture; not a real-world model benchmark.")
