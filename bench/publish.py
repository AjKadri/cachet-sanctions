"""Writes the publishable copy of responses that other Miners served. The originals stay in
bench/private/ (not in git). Only the fields below are copied, so nothing that identifies the
Miner (ID, name, endpoint, receipt, router text) can slip through.
  python3 -B bench/publish.py"""
import json
from pathlib import Path

ANSWER = ("signal_hash", "result", "field_status", "cost_usd", "cost_usd_total", "duration_ms", "timestamp", "served_rank")
RECORD = ("n", "query", "time", "status", "ms", "charged_uusdc")

for run in ("rival-a", "ranked"):
    data = json.loads(Path(f"bench/private/telegraph-{run}.json").read_text())
    answers = []
    for a in data["answers"]:
        body = a.get("answer") if isinstance(a.get("answer"), dict) else {}
        answers.append({**{k: a[k] for k in RECORD if k in a}, "answer": {k: body[k] for k in ANSWER if k in body}})
    out = {"route": data["route"], "target": run, "run": data["run"], "redacted": "Fields identifying the Miner are removed.", "answers": answers}
    Path(f"bench/results/telegraph-{run}.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(run, len(answers), "answers written")
