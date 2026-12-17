"""Render the roads manuscript subset of Markdown. Called by report_data.py."""
import re
from html import escape


def inline(text, ref):
    def link(m):
        label, path = m.groups()
        if not path.startswith("https://"):
            assert (ref / path.split("#")[0]).is_file(), path
            path = path.removeprefix("../") if path.startswith("../") else "reference/" + path
        return f'<a href="{path}">{label}</a>'
    html = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", link, escape(text))
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", html)


def table(lines, ref, first):
    def cells(line):
        return [inline(x.strip(), ref) for x in line.strip("|").split("|")]
    labels = cells(lines[0])
    out = ['<table class="report-table"><thead><tr>']
    out.extend(f'<th scope="col">{x}</th>' for x in labels)
    out.append("</tr></thead><tbody>")
    rows = [cells(line) for line in lines[2:]]
    if first:
        counts = [int(row[1].replace(",", "")) for row in rows]
    for i, row in enumerate(rows):
        assert len(row) == len(labels), row
        out.append("<tr>")
        for j, (label, value) in enumerate(zip(labels, row)):
            if first and j == 1:
                value += f'<span class="volume" aria-hidden="true" style="width:{counts[i]/max(counts):.2%}"></span>'
            out.append(f'<td><span class="cell-label" aria-hidden="true">{label}</span>{value}</td>')
        out.append("</tr>")
    return "".join(out) + "</tbody></table>"


def render(text, lang, ref):
    zh = lang == "zh-TW"
    titles = re.findall(r"^## (.+)", text, re.M)
    assert len(titles) == 9
    toc = "九章目錄" if zh else "Contents"
    date = "資料截至 2026 年 12 月 14 日" if zh else "As at 14 December 2026"
    out = [f'<section class="report-panel"><div class="report-meta">{date} · <a href="#toc">{toc}</a></div>']
    chapter = item = tables = 0
    lines = text.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        i += 1
        if not line:
            continue
        if line.startswith("|"):
            start = i - 1
            while i < len(lines) and lines[i].startswith("|"):
                i += 1
            out.append(table(lines[start:i], ref, tables == 0))
            tables += 1
        elif line.startswith("# "):
            out.append(f"<h1>{escape(line[2:])}</h1>")
        elif line.startswith("## "):
            out.append("</article></section>" if item else "</section>")
            if not chapter:
                out.append(f'<nav class="report-panel" id="toc"><h2>{toc}</h2>')
                out.extend(f'<p><a href="#c{n}">{escape(t)}</a></p>' for n, t in enumerate(titles, 1))
                out.append("</nav>")
            chapter += 1
            item = 0
            out.append(f'<section class="report-panel" id="c{chapter}"><a href="#toc">↑ {toc}</a><h2>{escape(line[3:])}</h2>')
        elif line.startswith("### "):
            if item:
                out.append("</article>")
            item += 1
            anchor = "access" if (chapter, item) == (9, 2) else f"c{chapter}-{item}"
            out.append(f'<article id="{anchor}"><h3>{escape(line[4:])}</h3>')
        elif line.startswith("<details><summary>") or line == "</details>":
            out.append(line)
        else:
            out.append(f"<p>{inline(line, ref)}</p>")
    out.append("</article></section>")
    html = "\n".join(out)
    assert tables == html.count("<details>") == html.count("<article") == 26
    return html
