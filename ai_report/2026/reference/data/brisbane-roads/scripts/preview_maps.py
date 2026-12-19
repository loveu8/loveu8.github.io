"""Two inline maps for the Chinese editorial preview. Pixel positions follow QTopo, north up."""
import csv
import json
from pathlib import Path
from html import escape

BASE = Path(__file__).resolve().parents[1]
IMAGES = BASE.parents[2] / 'roads-basemaps'
CREDIT = ('底圖 © State of Queensland · '
          '<a href="https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Basemaps/QldMap_Topo/MapServer">QTopo</a>'
          ' · <a href="https://creativecommons.org/licenses/by/3.0/au/">CC BY 3.0</a>')


def read_rows():
    with (BASE / 'sections.csv').open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def sections():
    rows = read_rows()
    result = {}
    for key in ('northbound', 'southbound', 'm1', 'm9'):
        row, = [r for r in rows if r['project'] == key]
        result[key] = row
    return result


def label(x, y, text, side='right'):
    return (f'<span class="pin-label {side}" style="left:{x}%;top:{y}%">'
            f'{escape(text)}</span>')


def panel(image, w, h, lines, labels, alt):
    assert (IMAGES / (image + '.jpg')).is_file()
    return f"""<div class="route-view" role="img" aria-label="{escape(alt)}">
<img width="{w}" height="{h}" src="../roads-basemaps/{image}.jpg" alt="">
<svg viewBox="0 0 {w} {h}" aria-hidden="true">{lines}</svg>
{labels}<span class="route-north">↑ 北</span></div>"""


def road(points, arrow):
    line = ' '.join(f'{x},{y}' for x, y in points)
    return (f'<polyline points="{line}" class="route-halo"/>'
            f'<polyline points="{line}" class="route-line"/>'
            f'<path d="{arrow}" class="route-arrow"/>')


def basemaps():
    raw = (IMAGES / 'maps.js').read_text(encoding='utf8')
    return json.loads(raw.split('=', 1)[1].strip().rstrip(';'))


def west(rows, en):
    maps = basemaps()
    cards = []
    for key, image_id, title, turn in [
        ('northbound', 'bridge', '早上北上 · A → B', -1),
        ('southbound', 'southbound', '傍晚南下 · B → A', 1)
    ]:
        if en:
            title = 'Morning northbound · A → B' if turn < 0 else 'Evening southbound · B → A'
        row = rows[key]
        status = row['en' if en else 'zh']
        data = maps[image_id]
        assert (data['width'], data['height']) == (720, 720)
        start, _, end = data['points']
        assert (end[1] - start[1]) * turn > 0
        a, b = (start, end) if turn == -1 else (end, start)
        arrow = ('M360 233 l-46 79 36 -10 30 23 Z' if turn == -1
                 else 'M356 368 l-22 -86 30 21 36 -11 Z')
        marks = road(data['points'], arrow)
        labels = ''
        for (x, y), name, place in [(a, 'A', 'Jindalee'), (b, 'B', 'Kenmore' if en else 'Kenmore 側')]:
            marks += f'<circle cx="{x}" cy="{y}" r="24" class="route-point"/>'
            labels += label(x / 7.2, y / 7.2, name + ' · ' + place, 'left')
        alt = f"{row['start']} → {row['end']}，{status}"
        view = panel('bridge', 720, 720, marks, labels, alt)
        cards.append(f'<div class="{key}"><strong>{title}</strong>{view}<b>{row["start"]} → {row["end"]}</b><br>{status}</div>')
    if en:
        return f"""<figure class="route-demo" id="map-centenary">
<div class="bridge-pair">{''.join(cards)}</div>
<figcaption>North is up in both maps. A and B indicate the banks, not construction limits. The southbound crossing remains open. No opening date has been confirmed for all three lanes.<br>
{CREDIT} · <a href="https://www.tmr.qld.gov.au/projects/centenary-bridge-upgrade">TMR bridge works</a> · C-073</figcaption></figure>"""
    return f"""<figure class="route-demo" id="map-centenary">
<div class="bridge-pair">{''.join(cards)}</div>
<figcaption>兩圖上方都是北。箭頭只示意過河方向及引道，A、B 代表兩岸，並非施工界線。南向仍能通行，三車道開放日期待確認。<br>
{CREDIT} · <a href="https://www.tmr.qld.gov.au/projects/centenary-bridge-upgrade">TMR 橋梁工程</a> · C-073</figcaption></figure>"""


def south(rows, en):
    # QTopo EPSG:3857 bbox 17041986,-3236371,17072986,-3200371, 930 x 1080.
    # Reference points read from the base and TMR project map, not surveyed limits.
    m1, m9 = rows['m1'], rows['m9']
    assert m9['state'] == 'plan' and m1['state'] == 'plan'
    line = road([(402,389),(381,350),(354,324),(329,275),(308,231),
                 (252,163),(213,126),(181,109),(145,73),(122,29)],
                'M184 110 l85 12 -29 22 -4 37 Z')
    line += '<circle class="route-point" cx="388" cy="390" r="21"/>'
    for x,y in [(829,818),(793,941)]:
        line += f'<rect class="route-end" x="{x-19}" y="{y-19}" width="38" height="38"/>'
    labels = (label(17, 6, 'M1 to Brisbane' if en else 'M1 往布里斯本') + label(29, 15, 'Daisy Hill')
              + label(36, 25, 'Logan Motorway') + label(42, 36, 'Beenleigh')
              + label(89, 75.7, 'Pimpama · Yawalpah Rd', 'left')
              + label(85.3, 87.1, 'Coomera · Shipper Dr', 'left'))
    alt = 'Beenleigh 北邊是通往布里斯本的 M1，M9 第二期兩端都在南邊。'
    if en:
        alt = 'The M1 runs north from Beenleigh towards Brisbane. Both M9 Stage 2 endpoints are south of Beenleigh.'
    view = panel('beenleigh', 930, 1080, line, labels, alt)
    if en:
        return f"""<figure id="map-beenleigh" class="route-demo"><div class="south-layout">{view}
<div><strong>Heading north from Beenleigh</strong>
<p><b>↖ North · existing M1</b><br>Follow the blue line past the Logan Motorway junction towards Daisy Hill. The road is open. Funding for widening remains uncertain.</p>
<p><b>□ South · M9 Stage 2</b><br>{m9['start']} to {m9['end']}. Both squares lie south of Beenleigh. This section cannot directly replace the M1 on the drive north.</p></div></div>
<figcaption>Blue shows the northbound direction. Squares mark approximate endpoints only. Red roads on the base map do not indicate project status.<br>
{CREDIT} · <a href="https://www.tmr.qld.gov.au/projects/coomera-connector-stage-2-shipper-drive-to-yawalpah-road">TMR project map</a> · {m1['claim']} · {m9['claim']} · C-154</figcaption></figure>"""
    return f"""<figure id="map-beenleigh" class="route-demo">
<div class="south-layout">{view}
<div><strong>從 Beenleigh 往北走</strong>
<p><b>↖ 北上 · 既有 M1</b><br>沿藍線往北，先經 Logan Motorway 交會處，再到 Daisy Hill。這段路可以走，拓寬案的後續財源待確認。</p>
<p><b>□ 南側 · M9 第二期</b><br>{m9['start']} 至 {m9['end']}。兩個方點都在出發地以南，規劃路段無法直接替代北上的 M1。</p>
</div></div>
<figcaption>藍線只表示北上方向。方點為規劃端點附近的位置，不畫未通車路線。底圖紅線是道路，與工程進度無關。<br>
{CREDIT} · <a href="https://www.tmr.qld.gov.au/projects/coomera-connector-stage-2-shipper-drive-to-yawalpah-road">TMR 第二期位置圖</a> · {m1['claim']}、{m9['claim']}、C-154</figcaption></figure>"""


# QTopo exports: centre (longitude, latitude) and extent (metres), EPSG:3857.
# Labels are selected individually to keep place names off the route on narrow screens.
FRAMES = {
    'city': (153.012, -27.45, 103000, 102000),
    'northsites': (153.0187, -27.2925, 1550, 1560),
    'gympie': (153.022, -27.38, 12900, 16900),
    'ripley': (152.781, -27.661, 3900, 4500),
    'east': (153.14, -27.413, 18500, 16700),
    'lindum': (153.145, -27.441, 1150, 1150)
}


def coordinates(key, lon, lat):
    from math import asinh, radians, tan
    cx, cy, w, h = FRAMES[key]
    dx = radians(lon - cx)
    dy = asinh(tan(radians(cy))) - asinh(tan(radians(lat)))
    return (50 + 637813700 * dx / w, 50 + 637813700 * dy / h)


def local_map(key, en):
    def t(zh, english):
        return english if en else zh

    points = []
    marks = ''
    source = ''
    if key in FRAMES:
        w = 900
        h = round(w * FRAMES[key][3] / FRAMES[key][2])
    else:
        data = basemaps()[key]
        w, h = data['width'], data['height']
        line = ' '.join(f'{x},{y}' for x, y in data['points'])
        marks = (f'<polyline points="{line}" class="route-halo"/>'
                 f'<polyline points="{line}" class="route-line"/>')
        for (x, y), name, side in zip([data['points'][0], data['points'][-1]],
                                      ['A', 'B'], ['right', 'left'] if key != 'gateway' else ['left','right']):
            points.append((100*x/w, 100*y/h, name, side))

    if key in ('bruce', 'gateway', 'logan'):
        row = next(row for row in read_rows() if row['project'] == key and row['road'].startswith({'bruce':'Bruce', 'gateway':'Gateway', 'logan':'Logan'}[key]) and row['end'])
        title = row['road']
        names = [row[k].split(' / ')[0] for k in ('start','end')]
        if key == 'logan':
            names[1] = 'Pacific Motorway (M1)'
        if key == 'gateway':
            names[1] = t('Pine River 南側引道','Pine River southern approach')
        body = f'<b>A · {names[0]}<br>B · {names[1]}</b></p><p>' + {
            'bruce': t('分隔帶已拓寬。A 點附近的北上入口與南下出口仍待興建。',
                       'The median has been widened. The northbound entry and southbound exit near A are still to come.'),
            'gateway': t('前期工程在 A 附近。B 在河的南側，第二期兩座新橋不在這條色線內。',
                         'Early works are near A. The line ends south of the river and excludes the two Stage 2 bridges.'),
            'logan': t('這是收費道路全段。從 Springfield 來的車由 Centenary Motorway 接入，未必走完全程。',
                       'This shows the whole toll road. Drivers from Springfield join via the Centenary Motorway and may use only part of it.')
        }[key]
        source = row['claim']
    elif key == 'city':
        for lon,lat,name,side in [(152.95,-27.084,'Caboolture','left'),(153.025,-27.47,'CBD','right'),
                                  (153.116,-27.386,'Airport','left'),(152.76,-27.615,'Ipswich','above'),
                                  (152.90,-27.68,'Springfield','below'),(153.20,-27.716,'Beenleigh','above')]:
            points.append((*coordinates(key,lon,lat),name,side))
        title = t('以 Brisbane CBD 為中心','Start at Brisbane CBD')
        body = t('北上找 Caboolture，往南看 Beenleigh。西邊是 Ipswich，機場在東北方。跨區行程從西南方的 Springfield 出發。',
                 'Caboolture lies north and Beenleigh south. Ipswich is west and the airport north-east. The cross-suburban trip starts in Springfield to the south-west.')
        body += '</p><p><a href="../roads-map.html">' + t('查看互動路網','Explore the road network') + '</a>'
    elif key in ('northsites','east'):
        raw = (IMAGES.parent/'roads-traffic.data.js').read_text(encoding='utf8')
        sites = {s[0]: s for s in json.JSONDecoder().raw_decode(raw.split('=',1)[1].strip())[0]}
        if key == 'northsites':
            title = t('兩站隔得近，記錄的是不同位置','Two nearby counters on different roads')
            locations = [('135995','Bruce Hwy','left'),('135970','Pine River','right')]
            body = t('北側的 Bruce Highway 測站靠近 Dohles Rocks Road。往南到橋上，是 Gympie Arterial Road 的測站。',
                     'The northern counter is on the Bruce Highway near Dohles Rocks Road. The southern counter is on Gympie Arterial Road on the bridge.')
            source = 'C-103 · C-104'
        else:
            title = t('往北過橋，往東進港','North across the river, east to the port')
            locations = [('136260','1','left'),('160580','2','left'),('162122','3','right')]
            points += [(32,27,t('機場','Airport'),'above'),(73,32,t('港口','Port'),'above')]
            body = t('三個點沿港區高速公路由西往東排列。第 2 站重車數最多，第 3 站重車占比最高。', 'The three counters run west to east along the Port of Brisbane Motorway. Site 2 has the most heavy vehicles and site 3 the highest proportion.')
            body += '</p><p>1 · Oregon St<br>2 · Lindum Rd<br>3 · Pritchard St'
        for site, text, side in locations:
            points.append((*coordinates(key,*sites[site][3:5]),text,side))
    elif key == 'gympie':
        title = t('往市區的 Gympie Road','Gympie Road towards the city')
        points = [(42,10,'Carseldine','right'),(59,89,'Herston','left')]
        body = t('兩點標出規劃研究的兩端地區。既有道路可通行，未來改善方案仍在比較，沒有畫出隧道路線。',
                 'The dots identify the two areas at either end of the study. The existing road is open. Options remain under review and no tunnel alignment is shown.')
        source = 'C-098'
    elif key == 'ripley':
        title = t('Ripley Road 第一期','Ripley Road Stage 1')
        points = [(38.5,33.4,'A','left'),(50.7,57.4,'B','right')]
        marks = ('<polyline points="347,347 361,375 412,486 456,596" class="route-halo"/>'
                 '<polyline points="347,347 361,375 412,486 456,596" class="route-line"/>')
        body = '<b>A · Cunningham Highway<br>B · Monterea Road</b></p><p>' + t(
            '住在 B 附近，要往北上公路，先走這段。色線沿既有道路標示。','From B, follow this stretch north to reach the highway at A. The line follows the existing road.')
        source = 'C-041 · C-158'
    elif key == 'lindum':
        title = t('Lindum 平交道與車站','Lindum crossing and station')
        points = [(37.5,66,t('平交道','Crossing'),'left'),(48.4,60.5,t('車站','Station'),'right')]
        body = t('Lindum Road 與 Kianawah Road 相接處有平交道，車站在旁邊。車站無障礙工程與道路改善分別施工。',
                 'The crossing is where Lindum Road meets Kianawah Road, beside the station. Station access and crossing works are separate projects.')
        source = '<a href="https://www.brisbane.qld.gov.au/content/dam/brisbanecitycouncil/corpwebsite/projects/documents/project-plan-lindum-rail-crossing-upgrade-wynnum-west.pdf">' + t('市府工程圖','Council plan') + '</a> · C-100'
    else:
        raise ValueError(key)
    labels = ''
    for x,y,name,side in points:
        assert 0 < x < 100 and 0 < y < 100
        marks += f'<circle class="route-point" cx="{x*w/100:.1f}" cy="{y*h/100:.1f}" r="16"/>'
        labels += label(x,y,name,side)
    alt = title + ' · ' + ' / '.join(p[2] for p in points)
    view = panel(key,w,h,marks,labels,alt)
    note = t('位置示意，底圖紅線不代表塞車或封路。','Locations are approximate. Red roads on the base map do not indicate congestion or closures.')
    return f'<figure class="route-demo" id="map-{key}"><div class="south-layout">{view}<div><strong>{title}</strong><p>{body}</p></div></div><figcaption>{note}<br>{CREDIT}{" · "+source if source else ""}</figcaption></figure>'


def render_map(key, en=False):
    if key in ('centenary','beenleigh'):
        result = (west if key == 'centenary' else south)(sections(), en)
    else:
        result = local_map(key, en)
    return result.replace('↑ 北','↑ N').replace('底圖 ©','Base map ©') if en else result
