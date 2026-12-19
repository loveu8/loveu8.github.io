"""Rebuild the Chinese copy preview from the reviewed Markdown, preserving the site shell."""
from pathlib import Path
from html import escape
import re
import json
from preview_maps import render_map, CREDIT

REF = Path(__file__).resolve().parents[3]
PAGE = REF / 'roads-preview.html'
DRAFT = REF / '大布里斯本道路建設_九章改寫_20261219.md'


def inline(text):
    safe = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', escape(text))
    return re.sub(r'\[([^]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', safe)


def cells(block):
    return [[x.strip() for x in line.strip('|').split('|')] for line in block.splitlines()]


def render_table(rows, key):
    labels, separator, *body = rows
    assert all(len(row) == len(labels) for row in rows)
    assert all(re.fullmatch(':?-+:?', x) for x in separator)
    style = ' overview' if labels[0] in ('行程','Trip') else ''
    head = ''.join(f'<th scope="col">{inline(x)}</th>' for x in labels)
    result = [f'<table class="report-table{style}" data-table="{key}"><thead><tr>{head}</tr></thead><tbody>']
    for row in body:
        result.append('<tr>' + ''.join(
            f'<td><span class="cell-label" aria-hidden="true">{inline(k)}</span>{inline(v)}</td>'
            for k, v in zip(labels, row)) + '</tr>')
    return '\n'.join(result) + '</tbody></table>'


def chart_data(tables, en=False):
    def numbers(row):
        return [int(x.replace(',', '')) for x in row]

    def chart(title, years, series, suffix=''):
        assert all(len(values) == len(years) for _, values in series)
        return dict(title=title, type='line', suffix=suffix, data=dict(
            categories=years, series=[dict(label=k, colorVar=f'--chart-{i}', data=v)
                                      for i, (k, v) in enumerate(series, 1)]))

    pop = tables['Estimated residents at 30 June' if en else '每年 6 月底估計人口（人）']
    growth = []
    for row in pop[2:]:
        if row[0] in ('Brisbane', 'Ipswich', 'Logan'):
            ns = numbers(row[1:])
            growth.append((row[0], [round(100 * (v / ns[0] - 1), 1) for v in ns]))
    north = tables['Year' if en else '年度']
    cross = tables['Daily average vehicles in both directions' if en else '路段（雙向日均車流，輛次）']
    return {
        'population': chart('Population growth since 2020 (%)' if en else '三地人口相較 2020 年的累計增幅（%）', pop[0][1:], growth, '%'),
        'north': chart('Northern sites · average vehicles per day, both directions' if en else '北邊兩個測站的雙向日均車流（輛次）', [r[0] for r in north[2:]],
                       [(label, numbers([r[i] for r in north[2:]]))
                        for i, label in enumerate(['Pine River Bridge', 'Bruce Highway'], 1)]),
        'cross': chart('Cross-suburban routes · average vehicles per day, both directions' if en else '跨區幹道的雙向日均車流（輛次）', cross[0][1:-1],
                       [(r[0].split('，')[0].split(' opposite')[0], numbers(r[1:-1])) for r in cross[2:]])
    }


def article(md, en=False):
    blocks = re.split(r'\n{2,}', md.strip().replace('\n</details>', '\n\n</details>'))
    tables = [cells(b) for b in blocks if b.startswith('|')]
    charts = chart_data({t[0][0]: t for t in tables}, en)
    chapters = re.findall(r'^## (\d+)\s+(.+)$', md, re.M)
    assert [n for n, _ in chapters] == list('123456789')
    nav = ''.join(f'<li><a href="#c{n}">{inline(t)}</a></li>' for n, t in chapters)
    output = []
    table_key = ''
    back = 'Contents' if en else '回目錄'

    notes, sources = [], []
    in_note = False

    def finish_chapter():
        if not notes and not sources:
            return
        label = 'Notes and sources' if en else '補充說明與來源'
        output.append(f'<details class="chapter-notes"><summary>{label}</summary>')
        output.extend(notes)
        if sources:
            title = 'Map sources' if en else '地圖來源'
            output.append(f'<details><summary>{title}</summary>' + ''.join(sources) + '</details>')
        output.append('</details>')
        notes.clear()
        sources.clear()

    for block in blocks:
        if block.startswith('## '):
            finish_chapter()
            num = block[3]
            if num == '1':
                output.append(f'<nav id="toc" class="report-nav"><ol>{nav}</ol></nav>')
            output.append(f'</section><section class="report-panel" id="c{num}">'
                          f'<div class="chapter-heading"><h2>{inline(block[3:])}</h2>'
                          f'<a class="chapter-link" href="#toc">{back}</a></div>')
        elif block.startswith('# '):
            output.append(f'<h1>{inline(block[2:])}</h1>')
        elif block.startswith('### '):
            attr = ' id="regions"' if block.startswith(('### 先找你','### Find your usual trip')) else ''
            tag = 'h2' if attr else 'h3'
            output.append(f'<{tag}{attr}>{inline(block[4:])}</{tag}>')
        elif block.startswith('<!-- table:'):
            table_key = block.split(':')[1].split()[0]
        elif block.startswith('|'):
            output.append(render_table(cells(block), table_key))
            table_key = ''
        elif block.startswith('<!-- map:'):
            key = block.split(':')[1].split()[0]
            figure, caption = render_map(key, en).split('<figcaption>')
            credit = CREDIT.replace('底圖 ©', 'Base map ©') if en else CREDIT
            note, refs = caption.split('</figcaption>')[0].split('<br>')
            refs = refs.strip().removeprefix(credit).removeprefix(' · ')
            if refs:
                name = re.search(r'<strong>(.*?)</strong>', figure)
                label = name[1] if name else 'Centenary Bridge'
                sources.append(f'<p>{label} · {refs}</p>')
            if key == 'centenary':
                note = 'A and B mark the banks.' if en else 'A、B 標示兩岸。'
            elif key == 'beenleigh':
                note = 'Squares mark approximate endpoints.' if en else '方點標示規劃端點的大致位置。'
            elif key != 'city':
                note = ''
            prefix = note + ' ' if note else ''
            output.append(f'{figure}<figcaption>{prefix}{credit}</figcaption></figure>')
        elif block.startswith('<!-- chart:'):
            key = block.split(':')[1].split()[0]
            output.append(f'<div id="plot-{key}"></div>')
        elif block.startswith('<details>') or block == '</details>':
            output.append(block)
        else:
            output.append(f'<p>{inline(block)}</p>')
        if block.startswith('<details>'):
            in_note = True
        if in_note:
            notes.append(output.pop())
        if block == '</details>':
            in_note = False
    finish_chapter()
    for key in charts:
        assert output.count(f'<div id="plot-{key}"></div>') == 1
    return '\n'.join(output) + '</section>', charts


def render(md):
    body, charts = article(md)
    return body + '</main>\n' + """
<script src="../../../scripts/report-core.js"></script>
<script>
(() => {
  const charts = ReportCore.createCharts(value => value, () => true);
  const figures = """ + json.dumps(charts, ensure_ascii=False) + """;
  Object.entries(figures).forEach(([id, chart]) => {
    document.getElementById('plot-' + id).appendChild(charts.build(chart));
  });
  charts.draw(true);
})();
</script>
"""


if __name__ == '__main__':
    shell = PAGE.read_text(encoding='utf8')
    prefix = shell[:shell.index('<h1>')].replace('五區總覽', '行程總覽')
    suffix = shell[shell.index('<script src="../../../scripts/site.js"'):]
    result = prefix + render(DRAFT.read_text(encoding='utf8')) + suffix
    assert result.count('<details') == result.count('</details>')
    assert all(f'id="{x}"' in result for x in re.findall('href="#([^"]+)"', result))
    PAGE.write_text(result, encoding='utf8')
