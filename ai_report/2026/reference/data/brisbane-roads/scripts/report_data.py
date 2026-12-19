"""Run python report_data.py from any directory to rebuild roads-report.data.js."""
import csv
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
from preview import article, DRAFT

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
figures = {}
for lang, draft in [('zh-TW', DRAFT), ('en', ref / '大布里斯本道路建設_九章改寫_EN_20261219.md')]:
    text = draft.read_text(encoding="utf8")
    text = re.sub(r"C-(\d{3})(?: 至 | to |–)C-(\d{3})",
                  lambda m: ", ".join(f"C-{i:03}" for i in range(int(m[1]), int(m[2])+1)), text)
    body, figures[lang] = article(text, lang == 'en')
    date, toc = ('As at 14 December 2026', 'Contents') if lang == 'en' else ('資料截至 2026 年 12 月 14 日', '九章目錄')
    body = f'<section class="report-panel"><div class="report-meta">{date} · <a href="#toc">{toc}</a></div>' + body
    body = body.replace('href="data/', 'href="reference/data/').replace('href="../','href="').replace('src="../','src="')
    reports[lang] = re.sub(r"C-\d{3}", cite, body)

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
script += "window.roadFigures = " + json.dumps(figures, ensure_ascii=False) + ";\n"
output.write_text(script, encoding="utf8")
