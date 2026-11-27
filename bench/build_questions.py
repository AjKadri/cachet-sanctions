"""Writes bench/questions.json: 50 questions, each with its official source.
Expected answers are read from the downloaded official files by bench/official.py, never from the
service. Run from the repo root: python3 -B bench/build_questions.py"""
import json, sys
from pathlib import Path
sys.path.insert(0, "bench")
from official import load, fold, FILES

FILE_URL = {
    "ofac": "https://www.treasury.gov/ofac/downloads/sdn.xml",
    "csl": "https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv",
    "uk": "https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml",
    "eu": "https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw",
    "un": "https://scsanctions.un.org/resources/xml/en/consolidated.xml",
}
TORNADO = "https://ofac.treasury.gov/recent-actions/20250321"
KHATTAB = "https://ofac.treasury.gov/recent-actions/20251107"

# (category, query, listed name that proves the match, or None)
MATCH = [
    ("alias", "Hidden Cobra", "Hidden Cobra"),
    ("alias", "Dridex Gang", "Dridex Gang"),
    ("alias", "PMC Wagner", "PMC Wagner"),
    ("alias", "Party of God", "Party of God"),
    ("alias", "Students of Ayyash", "Students of Ayyash"),
    ("alias", "Guardians of Peace", "Guardians of Peace"),
    ("alias", "Nigerian Taliban", "Nigerian Taliban"),
    ("spelling", "Ramzan Kadirov", "Ramzan Akhmatovich KADYROV"),
    ("spelling", "Yevgenii Prigozhyn", "Yevgeniy Viktorovich PRIGOZHIN"),
    ("spelling", "Sergueiy Shoygou", "Sergei Kuzhugetovich SHOIGU"),
    ("spelling", "Alexandr Lukashenco", "Aleksandr Grigorevich LUKASHENKO"),
    ("spelling", "Deripaska Oleg Vladimirovitch", "Oleg Vladimirovich DERIPASKA"),
    ("spelling", "Viktor Medvedtchouk", "Viktor MEDVEDCHUK"),
    ("spelling", "Boko Haraam", "Boko Haram"),
    ("spelling", "Garantecs Europe", "GARANTEX EUROPE OU"),
    ("bis", "Hikvision", "Hikvision"),
    ("bis", "Huawei Technologies Co., Ltd.", "Huawei Technologies Co., Ltd. (Huawei)"),
    ("bis", "Kaspersky Lab", "AO Kaspersky Lab"),
    ("bis", "Inspur Group Co., Ltd.", "Inspur Group Co., Ltd."),
    ("bis", "Semiconductor Manufacturing International Corporation", "Semiconductor Manufacturing International Corporation"),
    ("uk-only", "Zeljka Cvijanovic", "Zeljka Cvijanovic"),
    ("uk-only", "Ferdinand Ilunga Luyoyo", "Ferdinand Ilunga Luyoyo"),
    ("uk-only", "Noam Federman", "Noam Federman"),
    ("uk-only", "Nikolay Aleksandrovich Korchagin", "Nikolay Aleksandrovich KORCHAGIN"),
    ("eu-only", "Ghazoua Bouaouina", "Ghazoua Bent Hamed Ben Taher BOUAOUINA"),
    ("eu-only", "Mehrdad Akhlaghi-Ketabachi", "Mehrdad AKHLAGHI-KETABACHI"),
    ("eu-only", "Myint Oo", "Myint Oo"),
    ("eu-only", "Gennady Yurevich Semigin", "Gennady Yurevich SEMIGIN"),
    ("un", "Al-Shabaab", "Al-Shabaab"),
    ("un", "Kim Jong Sik", "KIM JONG SIK"),
    ("un", "Eric Badege", "Eric BADEGE"),
]
# chain, OFAC entry ID, address
WALLETS = [("ETH", "24003"), ("XBT", "25308"), ("TRX", "4632"), ("XMR", "18647"), ("USDT", "22985"), ("SOL", "56360"), ("LTC", "26323")]
DELISTED = [
    ("Tornado Cash", TORNADO),
    ("0x722122dF12D4e14e13Ac3b6895a86e84145b6967", TORNADO),
    ("Anas Hasan Khattab", KHATTAB),
]
DECOYS = ["Hidden Cobra Brewing Company", "Wagner Piano Tuning Ltd", "Lazarus Garden Centre", "Kadyrov Bakery Cooperative"]
CLEAN = ["Elon Musk", "Toyota Motor Corporation", "0x000000000000000000000000000000000000dEaD"]
COMMON = [("Mohammed Ali", "Ali Mohammed"), ("Ali Hassan", "Ali Hassan")]

entries = load(sys.argv[1] if len(sys.argv) > 1 else "data")
words = lambda name: tuple(sorted(fold(name).split()))
by_words = {}
for e in entries:
    for n in e["names"]:
        by_words.setdefault(words(n), []).append((e, n))

def ref(e, listed):
    link = f"https://sanctionssearch.ofac.treas.gov/Details.aspx?id={e['id']}" if e["list"] == "ofac" else FILE_URL[e["list"]]
    return {"list": FILES[e["list"]], "entry_id": e["id"], "listed_name": listed, "source": link}

def refs_for(name):
    found = {}
    for e, listed in by_words.get(words(name), []):
        found.setdefault((e["list"], e["id"]), (e, listed))
    return [dict(ref(e, listed), names=e["names"]) for e, listed in found.values()]

def absent(query):
    assert words(query) not in by_words, f"{query!r} is literally listed"
    assert not any(w.lower() == query.lower() for e in entries for _, w in e["wallets"]), query

questions = []
def add(category, query, expected, refs=(), source=None, note=""):
    questions.append({"n": len(questions) + 1, "category": category, "query": query, "expected": expected,
                      "refs": list(refs), "source": source or (refs[0]["source"] if refs else None), "note": note})

for category, query, listed in MATCH:
    refs = refs_for(listed)
    assert refs, f"{listed!r} not found in the official files"
    if category in ("uk-only", "eu-only"):
        assert {r["list"] for r in refs} == {FILES[category[:2]]}, (query, refs)
    if category == "bis":
        assert {r["list"] for r in refs} == {FILES["csl"]}, (query, {r["list"] for r in refs})
    if category == "spelling":
        absent(query)
    add(category, query, "match", refs)
for chain, entry_id in WALLETS:
    e = next(e for e in entries if e["list"] == "ofac" and e["id"] == entry_id)
    address = next(w for c, w in e["wallets"] if c == chain)
    add("wallet", address, "match", [dict(ref(e, e["names"][0]), names=e["names"])], note=f"{chain} address in the OFAC entry")
for query, notice in DELISTED:
    absent(query)
    add("delisted", query, "no match", source=notice, note="removed by OFAC; also absent from all five current files")
for query in DECOYS:
    absent(query)
    add("decoy", query, "no match", source="all five list files", note="made-up name resembling a listed one")
for query in CLEAN:
    absent(query)
    add("clean", query, "no match", source="all five list files", note="not on any of the five lists")
for query, listed in COMMON:
    refs = refs_for(listed)
    assert refs, listed
    add("common", query, "possible match", refs, note="very common name: a listed name, but identity cannot be established from it")

assert len(questions) == 50, len(questions)
out = {"file_dates": {FILES[k]: next(e["fetched"] for e in entries if e["list"] == k) for k in FILES},
       "file_urls": {FILES[k]: v for k, v in FILE_URL.items()}, "questions": questions}
Path("bench/questions.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
from collections import Counter
print(len(questions), dict(Counter(q["category"] for q in questions)))
