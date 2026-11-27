"""Grades saved answers against bench/questions.json and writes bench/RESULTS.md.
  python3 -B bench/grade.py "Label=path.json" ...
Rubric. Expected match or possible match: Correct = says matched and names the listed entry (its ID
or a listed name); Partly = says matched but names no entry; Wrong = anything else.
Expected no match: Correct = says not matched; Wrong = anything else."""
import json, re, sys
from collections import Counter
sys.path.insert(0, "bench")
from official import fold

bank = json.load(open("bench/questions.json"))
Q = {q["n"]: q for q in bank["questions"]}

def names_entry(matches, refs):
    for item in matches or []:
        item = item if isinstance(item, str) else json.dumps(item)
        have = set(fold(item).split())
        for r in refs:
            if re.search(rf"(?<![\w.]){re.escape(r['entry_id'])}(?![\w]|\.\w)", item):
                return True
            for name in r.get("names", [r["listed_name"]]):
                words = fold(name).split()
                if words and (len(words) > 1 or len(words[0]) >= 6) and set(words) <= have:
                    return True
    return False

def grade(q, row):
    body = row.get("answer") or {}
    result = body.get("result", body) if isinstance(body, dict) else {}
    matched = result.get("matched") if row.get("status") == 200 else None
    if q["expected"] == "no match":
        return "Correct" if matched is False else "Wrong"
    if matched is not True:
        return "Wrong"
    return "Correct" if names_entry(result.get("matches"), q["refs"]) else "Partly"

runs = []
for spec in sys.argv[1:]:
    label, path = spec.split("=", 1)
    data = json.load(open(path))
    rows = {r["n"]: r for r in data["answers"]}
    for n, r in rows.items():
        assert r["query"] == Q[n]["query"], f"{path}: question {n} does not match the question set"
    runs.append((label, path, data, rows, {n: grade(Q[n], r) for n, r in rows.items()}))

out = ["# Benchmark results", "",
       "50 questions we wrote ourselves, with expected answers read from the official list files (`bench/questions.json`).",
       "Rubric: `bench/grade.py`.", "",
       "Read with care: the same person wrote the matcher and chose the questions, knowing how it works.",
       "The matcher was not changed after this run. Other Miners have not been run on this set yet.", ""]
for label, path, data, rows, grades in runs:
    route = "direct to the server, NOT through Telegraph (no payment or receipt)" if data.get("route") == "direct" else "paid requests through Telegraph"
    ms = sorted(r["ms"] for r in rows.values() if "ms" in r)
    out.append(f"- **{label}**: {route}. Run {data['run'][:10]}. Median {ms[len(ms)//2]} ms. Saved answers: `{path}`.")
out += ["", "## Totals", "", "| Run | Asked | Correct | Partly | Wrong |", "| --- | --- | --- | --- | --- |"]
for label, _, _, _, grades in runs:
    c = Counter(grades.values())
    out.append(f"| {label} | {len(grades)} | {c['Correct']} | {c['Partly']} | {c['Wrong']} |")
cats = list(dict.fromkeys(q["category"] for q in Q.values()))
out += ["", "## Correct, by category", "", "| Category | Questions | " + " | ".join(r[0] for r in runs) + " |",
        "| --- | --- | " + " | ".join("---" for _ in runs) + " |"]
for cat in cats:
    ns = [n for n, q in Q.items() if q["category"] == cat]
    cells = [f"{sum(g.get(n) == 'Correct' for n in ns)}/{sum(n in g for n in ns)}" for *_, g in runs]
    out.append(f"| {cat} | {len(ns)} | " + " | ".join(cells) + " |")
out += ["", "## Every question", "", "| # | Category | Question | Expected | Official source | " + " | ".join(r[0] for r in runs) + " |",
        "| --- | --- | --- | --- | --- | " + " | ".join("---" for _ in runs) + " |"]
for n, q in Q.items():
    if q["refs"]:
        source = "; ".join(f"[{r['list']} {r['entry_id'] if len(r['entry_id']) < 20 else r['entry_id'][:8] + '…'}]({r['source']})" for r in q["refs"][:3])
    elif q["source"].startswith("http"):
        source = f"[OFAC removal notice]({q['source']})"
    else:
        source = "absent from all five files"
    out.append(f"| {n} | {q['category']} | {q['query']} | {q['expected']} | {source} | " + " | ".join(g.get(n, "Not asked") for *_, g in runs) + " |")
open("bench/RESULTS.md", "w").write("\n".join(out) + "\n")
print("\n".join(out[out.index("## Totals"):out.index("## Every question")]))
for label, _, _, rows, grades in runs:
    for n, g in grades.items():
        a = rows[n]["answer"]; a = a.get("result", a)
        if g != "Correct" or Q[n]["category"] == "common":
            print(f"{label} #{n} {g}: {Q[n]['query']} | expected {Q[n]['expected']} | matched {a.get('matched')} score {a.get('match_score')} | {(a.get('matches') or ['-'])[0][:110]}")
