"""Run python report_data.py from any directory to rebuild roads-report.data.js."""
import csv
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
from report_text import render

base = Path(__file__).resolve().parents[1]
ref = base.parents[1]


def rows(name):
    with (base / name).open(encoding="utf-8-sig", newline="") as stream:
        return {row["id"]: row for row in csv.DictReader(stream)}


sources = rows("sources.csv")
claims = rows("claims.csv")
pages = rows("claim-pages.csv")
assert pages.keys() <= claims.keys()


def claim_url(key):
    url = sources[claims[key]["source"]]["url"]
    if key in pages:
        page = int(pages[key]["page"])
        assert page > 0 and urlsplit(url).path.lower().endswith((".pdf", "-pdf"))
        return f'{url.partition("#")[0]}#page={page}'
    return url


def cite(match):
    key = match[0]
    row = claims[key]
    source = sources[row["source"]]
    url = claim_url(key)
    assert url.startswith(("https://", "http://")), url
    label = escape(source["publisher"] + " · " + row["claim"])
    return f'<a href="{escape(url)}" title="{label}">{key}</a>'


reports = {}
for lang, kind in [("zh-TW", "正文"), ("en", "英文稿")]:
    draft, = ref.glob(f"大布里斯本道路建設_{kind}_*.md")
    text = draft.read_text(encoding="utf8")
    text = re.sub("C-142(?: 至 |–)C-151", ", ".join(f"C-{i}" for i in range(142, 152)), text)
    reports[lang] = re.sub(r"C-\d{3}", cite, render(text, lang, ref))

zh, en = reports.values()
assert re.findall(r'C-\d{3}</a>', zh) == re.findall(r'C-\d{3}</a>', en)
output = ref.parent / "roads-report.data.js"
sections = {}
with (base / "sections.csv").open(encoding="utf-8-sig", newline="") as stream:
    for row in csv.DictReader(stream):
        row["url"] = claim_url(row["claim"])
        sections.setdefault(row.pop("project"), []).append(row)

script = "window.roadsReport = " + json.dumps(reports, ensure_ascii=False, indent=2) + ";\n"
script += "window.roadSections = " + json.dumps(sections, ensure_ascii=False, indent=2) + ";\n"
output.write_text(script, encoding="utf8")
