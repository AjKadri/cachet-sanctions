"""Reads the downloaded official list files directly. Independent of the service's parsers on
purpose: benchmark expectations must not come from the code being measured."""
import csv, io, json, re, sys, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

FILES = {"ofac": "OFAC SDN", "csl": "US Consolidated Screening List", "uk": "UK Sanctions List",
         "eu": "EU Financial Sanctions", "un": "UN Security Council Consolidated List"}

def local(tag):
    return tag.rsplit("}", 1)[-1]

def kids(node, name):
    return [c for c in node if local(c.tag) == name]

def text(node, name):
    found = kids(node, name)
    return (found[0].text or "").strip() if found else ""

def join(*parts):
    return " ".join(p for p in parts if p).strip()

def fold(value):
    value = unicodedata.normalize("NFKD", value)
    value = "".join(c for c in value if not unicodedata.combining(c)).lower()
    return " ".join(re.sub(r"[^\w]+", " ", value).split())

def ofac(root):
    for e in (n for n in root if local(n.tag) == "sdnEntry"):
        names = [join(text(e, "firstName"), text(e, "lastName"))]
        for aka in (a for l in kids(e, "akaList") for a in l):
            names.append(join(text(aka, "firstName"), text(aka, "lastName")))
        wallets = [(text(i, "idType").replace("Digital Currency Address - ", ""), text(i, "idNumber"))
                   for l in kids(e, "idList") for i in l if text(i, "idType").startswith("Digital Currency Address")]
        yield text(e, "uid"), names, wallets, text(e, "sdnType")

def uk(root):
    for e in root.iter():
        if local(e.tag) != "Designation":
            continue
        names = [join(*(text(n, f"Name{i}") for i in range(1, 7))) for l in kids(e, "Names") for n in l]
        yield text(e, "UniqueID"), names, [], text(e, "IndividualEntityShip")

def eu(root):
    for e in (n for n in root if local(n.tag) == "sanctionEntity"):
        names = [a.get("wholeName", "").strip() for a in kids(e, "nameAlias")]
        kind = [s.get("code", "") for s in kids(e, "subjectType")]
        yield e.get("euReferenceNumber"), names, [], kind[0] if kind else ""

def un(root):
    for group, kind in (("INDIVIDUALS", "individual"), ("ENTITIES", "entity")):
        for e in (n for g in kids(root, group) for n in g):
            names = [join(*(text(e, k) for k in ("FIRST_NAME", "SECOND_NAME", "THIRD_NAME", "FOURTH_NAME")))]
            names += [text(a, "ALIAS_NAME") for a in e if local(a.tag).endswith("_ALIAS")]
            yield text(e, "REFERENCE_NUMBER"), names, [], kind

def csl(raw):
    csv.field_size_limit(10_000_000)
    for row in csv.DictReader(io.StringIO(raw)):
        if "SDN" in row["source"] and "Non-SDN" not in row["source"] and "Specially Designated" in row["source"]:
            continue  # the SDN rows are the OFAC file itself
        names = [row["name"].strip()] + [n.strip() for n in row["alt_names"].split(";")]
        yield row["_id"], names, [], row["source"]

def load(data_dir="data"):
    out = []
    for key in FILES:
        raw = Path(data_dir, f"{key}.raw").read_text(encoding="utf-8-sig")
        meta = json.loads(Path(data_dir, f"{key}.meta.json").read_text())
        parser = {"ofac": ofac, "uk": uk, "eu": eu, "un": un}.get(key)
        rows = csl(raw) if key == "csl" else parser(ET.fromstring(raw.encode()))
        for entry_id, names, wallets, kind in rows:
            out.append({"list": key, "id": entry_id, "names": [n for n in names if n], "wallets": wallets,
                        "kind": kind, "fetched": meta["fetchedAt"][:10]})
    return out
