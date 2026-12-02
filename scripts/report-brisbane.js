(function () {
  'use strict';

  const data = window.BRISBANE_TRANSPORT_REPORT;
  const report = document.getElementById('report');
  const sections = ['today', 'foundations', 'reforms', 'projects', 'games', 'funding', 'conclusions'];
  // Paragraphs per chapter (blank-line separated) that the figure positions in render() assume (Q85).
  const paragraphCounts = [5, 13, 13, 17, 9, 5, 11];
  // Q132 5-1: bus 432 dropped; M1 (index 0) is in chapter 3, the three railways in chapter 4.
  // The third field is the pressure each line mainly answers (Q132 item 8).
  const routes = [
    [['南向 Busway · Metro M1', 'South East Busway · Metro M1'], [
      ['Eight Mile Plains', 'open'], ['Cultural Centre', 'open'], ['Roma Street Busway']],
      ['離峰變密；尖峰班距不變（第 3 章）', 'More off-peak services; peak frequency unchanged (Chapter 3)']],
    [['市中心跨河鐵路', 'Cross River Rail'], [
      ['Dutton Park', 'works'], ['Boggo Road', 'works'], ['Woolloongabba', 'works'],
      ['Albert Street', 'works'], ['Roma Street', 'works'], ['Bowen Hills']],
      ['尖峰進城：市中心第二條過河鐵路', 'Peak trips into the city: a second rail river crossing in the city centre'],
      ['中段 · 跨河鐵路｜Dutton Park 至 Bowen Hills 新跨河路線', 'Centre · Cross River Rail | New crossing from Dutton Park to Bowen Hills']],
    [['南向鐵路', 'Southern rail corridor'], [
      ['Kuraby', 'upgrade'], ['Loganlea', 'upgrade'], ['Beenleigh', 'open'],
      ['Pimpama', 'open'], ['Hope Island', 'open'], ['Varsity Lakes']],
      ['尖峰進城、外圍：只停大站和每站都停的車分開跑，經過 Logan', 'Peak trips and the outskirts: trains stopping only at major stations and all-stations trains run separately, through Logan'],
      ['南段 · Logan 至黃金海岸鐵路｜Kuraby 至 Beenleigh 由兩條軌道增為四條', 'South · Logan and Gold Coast Faster Rail | Four tracks from Kuraby to Beenleigh']],
    [['陽光海岸 · The Wave', 'Sunshine Coast · The Wave'], [
      ['Beerwah', 'planned'], ['Caloundra', 'planned'], ['Birtinya', 'metro', ['轉乘陽光海岸 Metro 公車', 'Transfer to the Sunshine Coast Metro bus']],
      ['Sunshine Coast Airport']],
      ['外圍：Caloundra 接上鐵路', 'The outskirts: Caloundra joins the rail network'],
      ['北段 · The Wave｜Beerwah 至 Birtinya 新建鐵路', 'North · The Wave | New railway from Beerwah to Birtinya']]
  ];
  const railways = [3, 1, 2];
  const funding = [
    ['Cross River Rail', ['交付局、Queensland Rail 等；資本預算含私人融資', 'Delivery authority, Queensland Rail and others; capital budget includes private financing'], '0003', '0004'],
    ['Logan and Gold Coast Faster Rail', ['聯邦與州各半', 'Federal and state governments, equal shares'], '0014', '0017'],
    ['The Wave', ['一期聯邦與州各半；二、三期另有規劃經費', 'Stage 1 funded equally by federal and state governments; separate planning funds for stages 2 and 3'], '0023', '0026'],
    ['Brisbane Metro', ['市府與聯邦', 'Brisbane City Council and federal government'], '0029', '0032'],
    [['Brisbane Metro 擴建', 'Brisbane Metro extensions'], ['聯邦、州及協議所列其他出資', 'Federal, state and other contributions listed in the agreement'], '0036', '0040'],
    [['新版公車路網', 'New bus network'], ['州政府追加款；後續另有州、市分攤安排', 'State funding increase; subsequent state and council sharing arrangements'], '0041', null],
    [['50 分票價', '50-cent fares'], ['州政府', 'Queensland Government'], '0046', null],
    [['昆士蘭新車', 'Queensland Train Manufacturing Program'], ['州政府', 'Queensland Government'], '0057', '0058']
  ];
  const scope = {
    '0003': ['約略資本預算', 'Approximate capital budget'], '0014': ['主案預算', 'Main project budget'],
    '0023': ['一期預算', 'Stage 1 budget'], '0029': ['交付預算', 'Delivery budget'],
    '0036': ['商業論證', 'Business cases'], '0041': ['2024–25 追加款', '2024–25 funding increase'],
    '0046': ['2024–25 至 2028–29 政策估計', '2024–25 to 2028–29 policy estimate'],
    '0057': ['列車計畫資本預算', 'Train program capital budget']
  };

  const routeLegend = [
    '實線＝已營運；粗虛線＝既有服務營運中、沿線有擴建；細虛線＝新線施工中；點線＝規劃中。',
    'Solid = operating; thick dashes = operating with upgrade works; thin dashes = new line under construction; dots = planned.'
  ];

  function node(tag, value, attrs = {}) {
    const element = document.createElement(tag);
    if (value) element.textContent = value;
    for (const [key, field] of Object.entries(attrs)) element.setAttribute(key, field);
    return element;
  }

  function link(label, href) {
    return node('a', label, { href });
  }

  function inline(element, text) {
    const tokens = /\*\*(.+?)\*\*|\[([^\]]+?)\]\([^)]+\)|〔(C-[^〕]+)〕|\[(C-[^\]]+)\]/g;
    let end = 0;
    for (const match of text.matchAll(tokens)) {
      element.append(text.slice(end, match.index));
      if (match[1]) element.append(node('strong', match[1]));
      else if (match[2]) element.append(match[2]);
      else element.append(link(match[0], '#sources'));
      end = match.index + match[0].length;
    }
    element.append(text.slice(end));
    return element;
  }

  // Q134 / Q135 cards: one finding per card, in this order: conclusion title (h4), figure,
  // the sentence or two that explain it, one reading caution, then "Sources and method"
  // collapsed, ending with the card's claim IDs merged into one line.
  const CLAIMS = /\s*(?:〔(C-[^〕]+)〕|\[(C-[^\]]+)\])/g;
  function stripClaims(text) {
    const ids = [];
    const rest = text.replace(CLAIMS, (match, zh, en) => {
      ids.push(...(zh || en).split(/、|,\s*/));
      return '';
    });
    return { text: rest.trim(), ids };
  }

  function claimLinks(t, ids) {
    const first = (id) => Number(id.match(/\d+/)[0]);
    const unique = [...new Set(ids)].sort((a, b) => first(a) - first(b));
    const out = document.createDocumentFragment();
    unique.forEach((id, i) => {
      if (i) out.append(t(['、', ', ']));
      out.append(link(id, '#sources'));
    });
    return out;
  }

  // `visible` is the one caution left in view; `more` goes into the collapsed section.
  function note(t, visible, more) {
    const box = node('div', null, { class: 'card-note' });
    box.claimIds = [];
    const take = (text) => {
      const parts = stripClaims(text);
      box.claimIds.push(...parts.ids);
      return parts.text;
    };
    if (visible) box.append(inline(node('p', null, { class: 'figure-note' }), take(t(visible))));
    if (more) {
      const details = node('details', null, { class: 'card-more' });
      details.append(node('summary', t(['資料來源與計算方式', 'Sources and method'])),
        inline(node('p', null, { class: 'figure-note' }), take(t(more))));
      box.append(details);
    }
    return box;
  }

  // Turns a chart, table, timeline or map into a card and moves its explanation into it.
  function card(t, element, texts = []) {
    element.classList.add('chart-card', 'obs-card');
    const oldTitle = element.querySelector(':scope > .chart-title, :scope > h3');
    if (oldTitle) {
      const title = node('h4', null, { class: 'card-title' });
      title.innerHTML = oldTitle.innerHTML;
      oldTitle.replaceWith(title);
    }
    const box = element.querySelector(':scope > .card-note');
    const ids = [];
    if (texts.length) {
      const body = node('div', null, { class: 'card-text' });
      for (const text of texts) {
        const parts = stripClaims(text);
        ids.push(...parts.ids);
        prose(body, parts.text);
      }
      if (box) box.before(body);
      else element.append(body);
    }
    if (box) ids.push(...box.claimIds);
    if (ids.length) {
      const details = box && box.querySelector('details');
      if (details) {
        const line = node('p', t(['對應主張：', 'Claims: ']), { class: 'figure-note card-claims' });
        line.append(claimLinks(t, ids));
        details.append(line);
      } else {
        const target = (box && box.querySelector('.figure-note')) || element.appendChild(node('p', null, { class: 'figure-note' }));
        target.append(t([' 〔', ' [']), claimLinks(t, ids), t(['〕', ']']));
      }
    }
    return element;
  }

  // `number` (optional) returns the prefix for the next subheading, e.g. "2.1 " (Q121).
  function prose(parent, text, number) {
    let list = null;
    for (const line of text.split('\n')) {
      if (!line.trim()) { list = null; continue; }
      if (line.startsWith('- ')) {
        if (!list) { list = node('ul'); parent.append(list); }
        list.append(inline(node('li'), line.slice(2)));
      } else {
        const heading = line.startsWith('### ');
        parent.append(inline(node(heading ? 'h3' : 'p'), heading ? (number ? number() : '') + line.slice(4) : line));
      }
    }
  }

  function networkOverview(t) {
    const overview = node('section', null, { class: 'network-overview', 'aria-labelledby': 'network-overview-title' });
    overview.append(node('h3', t(['東南昆士蘭公共交通路網', 'South East Queensland public transport network']), {
      id: 'network-overview-title'
    }));
    overview.append(node('p', t([
      '先看火車、輕軌、Metro 和主要公車怎麼接。官方路網圖也標出部分未來路線，查今天可搭的班次或單一路線，請用行程規劃。',
      'See how trains, trams, Metro and key bus routes connect. The official map also shows some future routes. Use the journey planner to check a route or services running today.'
    ])));
    const references = [
      ['S-037', ['Translink 官方地圖入口', 'Official Translink maps']],
      ['S-144', ['東南昆士蘭路網圖（英文 PDF）', 'South East Queensland network map (PDF)']],
      ['S-146', ['行程規劃', 'Journey planner']],
      ['S-145', ['高頻公車圖（英文 PDF）', 'High-frequency bus map (PDF)']]
    ];
    const links = node('ul', null, { class: 'network-links' });
    for (const [id, label] of references) {
      const item = node('li', null, id === 'S-145' ? { class: 'network-link-extra' } : {});
      item.append(link(t(label), data.sources[id].url));
      links.append(item);
    }
    overview.append(links);
    return overview;
  }

  // Chapter 5 venue map (Q139): SEQ venues on the QAO list, neighbouring venues merged into one
  // numbered point; square = one of GIICA's three areas where demand exceeds capacity.
  // Coordinates are approximate; transport is GIICA's wording per venue (S-148, C-44).
  const venueSites = [
    [['Victoria Park', 'Victoria Park'], 153.022, -27.455, false, ['主場館、國家水上中心（2031）', 'Main stadium, National Aquatic Centre (2031)'],
      ['靠近車站｜跨河鐵路的新 Exhibition 站鄰近主場館與國家水上中心。Fortitude Valley、Roma Street 也是步行選項。', 'Near a station | The new Exhibition station on Cross River Rail is close to the stadium and aquatic centre. Fortitude Valley and Roma Street are also within walking distance.']],
    [['Chandler、Belmont', 'Chandler, Belmont'], 153.150, -27.508, true, ['Chandler 運動園區 5 處、射擊中心（2030）', 'Five Chandler Sports Precinct venues, shooting centre (2030)'],
      ['需接駁｜Chandler 賽時規劃大規模公車接駁。Belmont 射擊中心的接法未查到。', 'Shuttle connection | Large-scale Games bus shuttles are planned for Chandler. This report found no connection plan for the Belmont shooting centre.']],
    [['Birkdale', 'Birkdale'], 153.213, -27.497, true, ['Redland 激流中心（2030）', 'Redland Whitewater Centre (2030)'], ['接法未確認｜本篇未查到從南北鐵路走廊到場的賽時接法。', 'Connection unconfirmed | This report found no Games connection from the north–south rail corridor.']],
    [['Tennyson', 'Tennyson'], 153.004, -27.524, false, ['昆士蘭網球中心（2031）', 'Queensland Tennis Centre (2031)'], ['接法未確認｜本篇未查到從南北鐵路走廊到場的賽時接法。', 'Connection unconfirmed | This report found no Games connection from the north–south rail corridor.']],
    [['Logan Central', 'Logan Central'], 153.110, -27.640, false, ['Logan 室內運動中心（2030）', 'Logan Indoor Sports Centre (2030)'],
      ['靠近既有站｜Woodridge 站在 Kuraby 至 Beenleigh 的升級路段，場館也有公車可達。', 'Near an existing station | Woodridge is on the Kuraby–Beenleigh upgrade section. Buses also serve the venue area.']],
    [['Petrie', 'Petrie'], 152.980, -27.268, false, ['Moreton Bay 室內運動中心（2030）', 'Moreton Bay Indoor Sports Centre (2030)'],
      ['靠近既有站｜可由 Petrie 站前往。GIICA 也提出賽時公車接駁。', 'Near an existing station | Access is via Petrie station. GIICA also proposes Games bus shuttles.']],
    [['Southport、Labrador', 'Southport, Labrador'], 153.405, -27.955, true, ['黃金海岸體育館（2030）、曲棍球中心（2031）', 'Gold Coast Arena (2030), hockey centre (2031)'],
      ['需轉乘｜體育館離輕軌站不到 500 公尺，曲棍球中心離輕軌站約 2 公里。GIICA 也提出賽時公車接駁。', 'Transfer required | The arena is within 500 m of light rail and the hockey centre about 2 km away. GIICA also proposes Games bus shuttles.']],
    [['Kawana（Birtinya）', 'Kawana (Birtinya)'], 153.123, -26.738, true, ['陽光海岸體育場（2030）', 'Sunshine Coast Stadium (2030)'],
      ['取決於工程交付｜Birtinya 要等 The Wave 二期才會有鐵路，完工日期待確認。GIICA 也提出賽時公車接駁。', 'Depends on project delivery | Rail access to Birtinya requires The Wave Stage 2, whose completion date remains unconfirmed. GIICA also proposes Games bus shuttles.']],
    [['Parklands', 'Parklands'], 152.948, -26.597, true, ['陽光海岸登山車中心（2029）', 'Sunshine Coast Mountain Bike Centre (2029)'],
      ['需接駁｜GIICA 規劃從既有的 Nambour 站搭接駁公車前往。', 'Shuttle connection | GIICA proposes buses from the existing Nambour station.']]
  ];

  function corridorMap(t, venues) {
    // The data file still holds bus 432 as a fifth entry; it is no longer drawn (Q132 5-1).
    const corridors = window.BRISBANE_CORRIDORS.slice(0, routes.length);
    const boundaries = window.BRISBANE_LGA_BOUNDARIES;
    const localities = window.BRISBANE_ROUTE_LOCALITIES.slice(0, routes.length);
    const corridorIds = ["m1", "cross-river", "southern-rail", "the-wave"];
    const prefix = venues ? 'venue-map' : 'corridor-map';
    const figure = node('figure', null, { class: 'corridor-map', id: prefix });
    figure.append(node('h3', venues
      ? t(['2032 場館怎麼接上鐵路', 'How the 2032 venues connect to rail'])
      : t(['三項工程如何串起陽光海岸、布里斯本與黃金海岸', 'How three rail projects link the Sunshine Coast, Brisbane and the Gold Coast'])));
    const controls = node('div', null, { class: 'map-controls', role: 'group', 'aria-label': t(['選擇走廊', 'Select a corridor']) });
    const canvas = node('canvas', null, { role: 'img' });
    const projectColors = [null, '--chart-1', '--chart-3', '--chart-2'];
    const summary = node('p', null, { class: 'map-summary', id: prefix + '-summary', 'aria-live': 'polite' });
    const localitySummary = node("p", null, { class: "map-localities", id: prefix + "-localities" });
    canvas.setAttribute('aria-describedby', venues
      ? prefix + '-scenario ' + prefix + '-summary'
      : prefix + '-summary ' + prefix + '-localities');
    const legend = node('p', venues
      ? t(['編號對應下方場館。方形標出 GIICA 評估需求超過運能的地區（東區、黃金海岸、陽光海岸），圓形標出其他地點。',
        'Numbers match the venues below. Squares mark areas where GIICA found demand exceeds capacity (east, Gold Coast and Sunshine Coast). Circles mark other locations.'])
      : t([
        '灰色實線是既有鐵路，灰色點線是 Birtinya 轉乘往陽光海岸機場的 Metro，淡色線是已營運的 M1。新線走向為概略示意，站名用來標記工程接點與轉乘位置。',
        'Solid grey marks existing rail, dotted grey marks the Metro connection from Birtinya to Sunshine Coast Airport, and the pale line is the operating M1. New alignments are indicative. Station names identify project connections and the transfer.'
      ]), { class: 'figure-note' });
    const attribution = node('p', null, { class: 'figure-note' });
    attribution.append(
      link('Translink GTFS · CC BY 4.0', 'https://translink.com.au/about-translink/open-data'), ' · ',
      link('Cross River Rail', 'https://crossriverrail.qld.gov.au/about/rail-route/'), ' · ',
      link('The Wave', 'https://www.yoursay-projects.tmr.qld.gov.au/thewaverail/project-location-and-maps'), ' · ',
      link(t(['地方政府邊界', 'Council boundaries']), 'https://www.data.qld.gov.au/dataset/local-government-area-boundaries-queensland'), ' · ',
      link(t(['郊區邊界', 'Locality boundaries']), 'https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Boundaries/AdministrativeBoundaries/MapServer/2')
    );
    if (!venues) attribution.prepend(
      link(t(['官方 Sector One 路網圖', 'Official Sector One map']), 'https://www.tmr.qld.gov.au/projects/programs/european-train-control-system-program#project-map'), ' · ',
      link('SEQ Rail Connect (p. 14)', 'https://www.tmr.qld.gov.au/-/media/aboutus/corpinfo/Publications/SEQ-Rail-Connect/SEQ-Rail-Connect.pdf?la=en#page=14'), ' · '
    );
    const labels = [
      ['Eight Mile Plains → Mount Gravatt → South Brisbane → 市中心', 'Eight Mile Plains → Mount Gravatt → South Brisbane → city centre'],
      ['Dutton Park → Woolloongabba → Brisbane River → 市中心 → Bowen Hills', 'Dutton Park → Woolloongabba → Brisbane River → city centre → Bowen Hills'],
      ['Kuraby → Loganlea → Beenleigh → 黃金海岸；四線化範圍為 Kuraby 至 Beenleigh。', 'Kuraby → Loganlea → Beenleigh → Gold Coast. The upgrade from two tracks to four covers Kuraby to Beenleigh.'],
      ['Beerwah 接既有鐵路往布里斯本。規劃新線經 Caloundra 到 Birtinya，再轉公車經 Mountain Creek、Maroochydore 到機場。', 'Beerwah connects to the existing railway towards Brisbane. The planned line runs via Caloundra to Birtinya, where passengers would change to a bus via Mountain Creek and Maroochydore to the airport.']
    ];
    const places = [
      ['Sunshine Coast', 152.87, -26.70], ['Moreton Bay', 152.86, -27.15],
      ['Brisbane', 152.94, -27.43], ['Logan', 153.04, -27.73],
      ['Gold Coast', 153.27, -27.99], ['Redland', 153.22, -27.56], ['Ipswich', 152.71, -27.64],
      ['Noosa', 152.92, -26.42], ['Scenic Rim', 152.92, -28.00]
    ];
    const routeAreas = [
      ['布里斯本市', 'Brisbane City'], ['布里斯本市', 'Brisbane City'],
      ['布里斯本市 → Logan → 黃金海岸市', 'Brisbane City → Logan → Gold Coast City'],
      ['陽光海岸區', 'Sunshine Coast Region']
    ];
    const buttons = [];
    let selected = -1;

    function draw() {
      const ctx = canvas.getContext('2d');
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!ctx || !width || !height) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
      const css = getComputedStyle(canvas);
      const color = (name) => css.getPropertyValue(name).trim();
      const visible = selected < 0 ? corridors : [corridors[selected]];
      const longitudeScale = Math.cos(27.4 * Math.PI / 180);
      const points = visible.flatMap((route) => route.segments.flatMap(([, coords]) => coords))
        .concat(venues ? venueSites.map(([, lon, lat]) => [lon, lat]) : []);
      const xs = points.map(([lon]) => lon * longitudeScale);
      const ys = points.map(([, lat]) => lat);
      const xMin = Math.min(...xs), xMax = Math.max(...xs);
      const yMin = Math.min(...ys), yMax = Math.max(...ys);
      const pad = Math.min(width * 0.19, 112);
      const scale = Math.min((width - pad * 2) / Math.max(0.045, xMax - xMin),
        (height - 64) / Math.max(0.045, yMax - yMin));
      const project = (lon, lat) => [
        width / 2 + (lon * longitudeScale - (xMin + xMax) / 2) * scale,
        height / 2 - (lat - (yMin + yMax) / 2) * scale
      ];
      function line(coords, stroke, weight, dash = []) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = weight;
        ctx.setLineDash(dash);
        ctx.beginPath();
        coords.forEach(([lon, lat], index) => {
          const [x, y] = project(lon, lat);
          if (index) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = color('--color-surface-soft');
      ctx.fillRect(0, 0, width, height);
      const gridStep = scale > 4000 ? 0.02 : scale > 1200 ? 0.05 : 0.2;
      const left = ((xMin + xMax) / 2 - width / (2 * scale)) / longitudeScale;
      const right = left + width / (scale * longitudeScale);
      const bottom = (yMin + yMax) / 2 - height / (2 * scale);
      const top = bottom + height / scale;
      for (let x = Math.ceil(left / gridStep) * gridStep; x <= right; x += gridStep) {
        line([[x, bottom], [x, top]], color('--color-border-soft'), 1);
      }
      for (let y = Math.ceil(bottom / gridStep) * gridStep; y <= top; y += gridStep) {
        line([[left, y], [right, y]], color('--color-border-soft'), 1);
      }

      function drawAreas(areas, detail) {
        areas.forEach((polygons, index) => {
          ctx.fillStyle = color(index % 2 ? '--color-surface' : detail ? '--color-primary-soft' : '--color-surface-warm');
          ctx.strokeStyle = color(detail ? '--color-primary' : '--color-text-soft');
          ctx.lineWidth = detail ? 1.6 : 1.2;
          for (const rings of polygons) {
            ctx.beginPath();
            for (const ring of rings) {
              ring.forEach(([lon, lat], i) => {
                const [x, y] = project(lon, lat);
                if (i) ctx.lineTo(x, y);
                else ctx.moveTo(x, y);
              });
              ctx.closePath();
            }
            ctx.fill('evenodd');
            ctx.stroke();
          }
        });
      }
      drawAreas(Object.values(boundaries), false);
      if (selected >= 0) drawAreas(localities[selected].map(([, , polygons]) => polygons), true);
      line(window.BRISBANE_RIVER_REFERENCE, color('--color-primary-border'), 5);
      function routeDash(state, index) {
        if (state === 'open') return [];
        if (state === 'works') return [9, 5];
        if (index === 3 && state === 'indicative') return [5, 4];
        if (index === 3) return [1, 6];
        return [7, 6];
      }
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const coords of window.BRISBANE_RAIL_CONNECTIONS) {
        line(coords, color('--color-text-muted'), 2.5);
      }
      corridors.forEach((route, index) => {
        if (index === selected) return;
        for (const [state, coords] of route.segments) {
          // The M1 (index 0) is chapter 3's reform, drawn pale on the overview (Q132 5-2).
          const project = index > 0 && state !== 'open' && state !== 'indicativeBus';
          const stroke = color(index === 0 ? '--color-border' : selected < 0 && project ? projectColors[index] : '--color-text-muted');
          const weight = selected < 0 && project ? 5 : state === 'works' ? 4 : 2;
          line(coords, stroke, weight, routeDash(state, index));
        }
      });
      if (selected >= 0) {
        for (const [state, coords] of corridors[selected].segments) {
          const stroke = selected === 0 ? '--chart-1'
            : state === 'open' || state === 'indicativeBus' ? '--color-text-muted' : projectColors[selected];
          line(coords, color(stroke), state === 'works' ? 6 : 4,
            routeDash(state, selected));
        }
      }

      const fontSize = parseFloat(color('--fs-sm')) || 14;
      ctx.font = '600 ' + fontSize + 'px ' + css.fontFamily;
      ctx.textBaseline = 'middle';
      const usedLabels = [];
      function mapLabel(label, x, y, major = false) {
        if (x < 0 || x > width || y < 12 || y > height - 12) return;
        const textWidth = ctx.measureText(label).width;
        const start = x + textWidth + 14 < width ? x + 8 : x - textWidth - 8;
        if (start < 4 || usedLabels.some((box) => Math.abs(box.y - y) < 17 && start < box.end + 6 && start + textWidth > box.start - 6)) return;
        usedLabels.push({ start, end: start + textWidth, y });
        ctx.strokeStyle = color('--color-surface-soft');
        ctx.lineWidth = 4;
        ctx.strokeText(label, start, y);
        ctx.fillStyle = color(major ? '--color-text' : '--color-text-muted');
        ctx.fillText(label, start, y);
      }
      if (selected >= 0) {
        for (const [label, lon, lat] of corridors[selected].stops) {
          const [x, y] = project(lon, lat);
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fillStyle = color('--color-surface');
          ctx.fill();
          ctx.strokeStyle = color(projectColors[selected] || '--chart-1');
          ctx.lineWidth = 2;
          ctx.stroke();
          if (selected === 3 && label === 'Birtinya') {
            mapLabel(t(['Birtinya（轉乘 Metro）', 'Birtinya (Metro transfer)']), x, y, true);
          } else mapLabel(label, x, y, true);
        }
      }
      if (venues) {
        // Numbered markers on top; the list under the map carries names, years and transport.
        ctx.font = '700 ' + Math.round(fontSize * 0.86) + 'px ' + css.fontFamily;
        ctx.textAlign = 'center';
        venueSites.forEach(([, lon, lat, area], i) => {
          const [x, y] = project(lon, lat);
          const r = 10;
          ctx.beginPath();
          if (area) ctx.rect(x - r, y - r, r * 2, r * 2);
          else ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = color('--color-surface');
          ctx.fill();
          ctx.strokeStyle = color(area ? '--chart-3' : '--chart-2');
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = color('--color-text');
          ctx.fillText(String(i + 1), x, y + 1);
          usedLabels.push({ start: x - r, end: x + r, y });
        });
        ctx.textAlign = 'start';
        ctx.font = '600 ' + fontSize + 'px ' + css.fontFamily;
      }
      if (selected < 0) {
        if (!venues) {
          const transfer = corridors[3].stops.find(([label]) => label === 'Birtinya');
          const [x, y] = project(transfer[1], transfer[2]);
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fillStyle = color('--color-surface');
          ctx.fill();
          ctx.strokeStyle = color(projectColors[3]);
          ctx.lineWidth = 2;
          ctx.stroke();
          mapLabel(t(['Birtinya（轉乘 Metro）', 'Birtinya (Metro transfer)']), x, y, true);
        }
        for (const [label, lon, lat] of places) mapLabel(label, ...project(lon, lat), true);
      } else {
        if (selected === 1) {
          mapLabel(t(['布里斯本河', 'Brisbane River']), ...project(153.039, -27.476));
          mapLabel(t(['市中心', 'City centre']), ...project(153.026, -27.468));
        }
        for (const [label, coords] of localities[selected]) mapLabel(label, ...project(...coords));
        if (selected === 2 || selected === 3) {
          const north = selected === 2;
          const label = north ? t(['↑ 往布里斯本市中心', '↑ Towards Brisbane city centre'])
            : t(['↓ 往布里斯本市中心', '↓ Towards Brisbane city centre']);
          ctx.fillStyle = color('--color-text');
          ctx.fillText(label, 12, north ? 20 : height - 49);
        }
      }
      const scaleKm = [1, 2, 5, 10, 20].reduce((best, km) => km / 111 * scale < width / 4 ? km : best, 1);
      ctx.strokeStyle = color('--color-text-muted');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, height - 20);
      ctx.lineTo(12 + scaleKm / 111 * scale, height - 20);
      ctx.stroke();
      ctx.fillStyle = color('--color-text-muted');
      ctx.fillText(scaleKm + ' km', 12, height - 31);
      ctx.fillText('N', width - 22, 20);
    }

    if (venues) {
      canvas.setAttribute('aria-label', t(['東南昆士蘭奧運場館與鐵路地圖', 'Map of Games venues and railways in South East Queensland']));
      const scenario = node('p', t([
        '這張圖假設三項鐵路工程都已完成。The Wave 二期完工日期仍待確認，賽時停站與班表也尚未確定。',
        'The map assumes all three rail projects are complete. The Wave Stage 2 completion date and Games stopping patterns and timetables remain unconfirmed.'
      ]), { class: 'figure-note', id: prefix + '-scenario' });
      summary.textContent = t([
        '線路圖例：綠色虛線為 The Wave（Beerwah 至 Birtinya 新線），藍色虛線為跨河鐵路（Dutton Park 至 Bowen Hills），琥珀色粗虛線為 Logan 至黃金海岸鐵路由兩條軌道增為四條的路段（Kuraby 至 Beenleigh）。灰色實線為既有鐵路，灰色點線為 Birtinya 至陽光海岸機場的 Metro 接駁公車，淡灰細線為已營運的 Brisbane Metro M1。',
        'Line key: green dashes show The Wave (new rail from Beerwah to Birtinya), blue dashes show Cross River Rail (Dutton Park to Bowen Hills), and thick amber dashes show four-tracking for Logan and Gold Coast Faster Rail (Kuraby to Beenleigh). Solid grey shows existing rail, dotted grey shows the Metro connection from Birtinya to Sunshine Coast Airport, and thin pale grey shows the operating Brisbane Metro M1.'
      ]);
      summary.className = 'figure-note';
      const list = node('ol', null, { class: 'venue-list' });
      for (const [name, , , area, what, transport] of venueSites) {
        const item = node('li', null, { 'data-area': area ? 'demand' : 'other' });
        item.append(node('strong', t(name)), ' ', t(what), node('span', t(transport), { class: 'figure-note' }));
        list.append(item);
      }
      figure.append(scenario, canvas, summary, legend, list, venues, attribution);
      return { figure, draw };
    }

    function select(index) {
      selected = index;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index + 1)));
      const description = index < 0
        ? t(['規劃走廊由陽光海岸經布里斯本市中心連到黃金海岸。點選工程可放大查看。', 'The planned corridor links the Sunshine Coast and Gold Coast via central Brisbane. Select a project to zoom in.'])
        : t(labels[index]) + ' ' + t(['經過行政區：', 'Council areas: ']) + t(routeAreas[index]);
      canvas.setAttribute('aria-label', index < 0 ? t(['三條鐵路與 M1 總覽地圖', 'Map of the three railways and the M1']) : t(routes[index][0]));
      summary.textContent = description;
      localitySummary.replaceChildren();
      if (index >= 0) {
        const approximate = index === 1 || index === 3;
        const caption = approximate
          ? t(['概略走廊經過的郊區', 'Suburbs along the indicative corridor'])
          : t(['沿線郊區', 'Suburbs along the route']);
        localitySummary.append(node('strong', caption + ' '),
          localities[index].map(([name]) => name).join(' · '));
      }
      draw();
    }

    const names = [t(['總覽', 'Overview']), ...routes.map(([name]) => t(name))];
    names.forEach((name, i) => {
      const button = node('button', name, { type: 'button' });
      button.addEventListener('click', () => select(i - 1));
      controls.append(button);
      buttons.push(button);
    });
    const box = node('div', null, { class: 'card-note' });
    box.claimIds = [];
    box.append(legend, attribution);
    figure.append(controls, canvas, summary, localitySummary, box);
    select(corridorIds.indexOf(new URLSearchParams(location.search).get("corridor")));
    return { figure, draw };
  }

  // `which` picks rows of `routes`: chapter 3 shows the M1 alone, chapter 4 the three railways
  // with the pressure each mainly answers (Q132 5-2, item 8).
  function schematic(t, which, title, withPressure) {
    const figure = node('figure');
    figure.append(node('h3', t(title)));
    const status = { open: ['已營運', 'Operating'], works: ['新線施工中', 'New line under construction'], upgrade: ['營運中，沿線有擴建', 'Operating with upgrade works'], planned: ['規劃中', 'Planned'] };
    for (const index of which) {
      const [name, stops, pressure, project] = routes[index];
      const row = node('div', null, project ? { class: 'route', 'data-project': index } : { class: 'route' });
      row.append(node('strong', t(project || name)));
      if (withPressure) row.append(node('p', t(pressure), { class: 'figure-note' }));
      const list = node('ol', null, { role: 'list' });
      for (const [label, state, transfer] of stops) {
        const stop = node('li', null, state ? { 'data-state': state } : {});
        stop.append(node('strong', label));
        if (status[state] && (list.children.length === 0 || list.lastElementChild.dataset.state !== state)) {
          stop.append(node('span', t(status[state]), { class: 'figure-note' }));
        }
        if (transfer) stop.append(node('strong', t(transfer)));
        list.append(stop);
      }
      row.append(list);
      figure.append(row);
    }
    const box = node('div', null, { class: 'card-note' });
    box.claimIds = [];
    box.append(node('p', t(routeLegend) + ' ' + t(['只列主要節點，非等比例。', 'Selected stops, schematic only.']), { class: 'figure-note' }));
    figure.append(box);
    return figure;
  }

  // Chapter 4 (Q135 item 1): the map and the station diagram answer the same question, so they
  // share one card; the diagram's title becomes a subheading and the line legend is not repeated.
  function railwayCard(t, map) {
    const diagram = schematic(t, railways,
      ['三段工程與主要站點', 'The three project sections and key stops'], true);
    const box = map.figure.querySelector(':scope > .card-note');
    box.before(node('h5', diagram.querySelector('h3').textContent, { class: 'card-subtitle' }),
      ...diagram.querySelectorAll(':scope > .route'));
    box.append(node('p', t(['站點圖只列主要節點，非等比例。', 'The stop diagram shows selected stops only, not to scale.']), { class: 'figure-note' }));
    return map.figure;
  }

  // `compact`: short numeric cells, shown as "label  value" on one line on phones (Q135 item 2).
  function table(title, labels, rows, compact) {
    const figure = node('figure');
    figure.append(node('h3', title));
    const grid = node('table', null, { class: 'report-table' + (compact ? ' table-compact' : ''), role: 'table', 'aria-label': title });
    const head = node('thead', null, { role: 'rowgroup' });
    const headers = node('tr', null, { role: 'row' });
    for (const label of labels) headers.append(node('th', label, { scope: 'col', role: 'columnheader' }));
    head.append(headers);
    const body = node('tbody', null, { role: 'rowgroup' });
    for (const row of rows) {
      const tr = node('tr', null, { role: 'row' });
      row.forEach((value, index) => {
        const cell = index ? node('td', null, { role: 'cell' }) : node('th', null, { scope: 'row', role: 'rowheader' });
        if (index) cell.append(node('span', labels[index], { class: 'cell-label', 'aria-hidden': 'true' }));
        cell.append(value);
        tr.append(cell);
      });
      body.append(tr);
    }
    grid.append(head, body);
    figure.append(grid);
    return figure;
  }

  // F5, chapter 5 (Q60, Q66, Q82): project years carry a text category, never colour alone.
  function milestones(t) {
    const tags = {
      ok: ['依估計趕得上', 'Expected before the Games on current estimates'],
      tight: ['時程緊', 'Tight, with almost no margin']
    };
    const estimate = ['估計交付年份。', 'Estimated delivery year.'];
    const events = [
      ['2024-08', ['50 分票價試辦', '50-cent fare trial']],
      ['2025-01', ['M2 上路', 'M2 enters service']],
      ['2025-02', ['50 分票價常態化（Airtrain 除外）', '50-cent fares made permanent (excluding Airtrain)']],
      ['2025-06', ['M1 與新版公車路網第二階段上路', 'M1 and stage 2 of the new bus network begin']],
      ['2029', ['跨河鐵路首批載客', 'Cross River Rail first passenger services'],
        ['估計交付年份；交付局說明為首批載客。', 'Estimated delivery year; the delivery authority states this is when first passenger services are expected.'], 'ok'],
      // Q139: venue years (QAO, June 2025) sit between the rail projects.
      ['2029', ['場館 2 處完成', '2 venues complete'], ['陽光海岸登山車中心、Cairns 的 Barlow Park。', 'Sunshine Coast Mountain Bike Centre and Barlow Park in Cairns.']],
      ['2030', ['場館 12 處完成', '12 venues complete'], ['包括 Chandler 運動園區、陽光海岸體育場、Logan 和 Moreton Bay 室內運動中心。', 'Including the Chandler Sports Precinct, the Sunshine Coast Stadium and the Logan and Moreton Bay indoor sports centres.']],
      ['2031', ['Logan 至黃金海岸鐵路', 'Logan and Gold Coast Faster Rail'], estimate, 'tight'],
      ['2031', ['場館 5 處完成', '5 venues complete'], ['包括 Victoria Park 的主場館和國家水上中心。', 'Including the main stadium and the National Aquatic Centre at Victoria Park.']],
      ['2032', ['The Wave 一期', 'The Wave Stage 1'],
        ['估計交付年份；只到 Caloundra，陽光海岸體育場要靠二期，二期完工年份未定。Infrastructure Australia 指出一期主要工程須在 2031 年完成，才有時間測試並在奧運載客。',
          'Estimated delivery year; it reaches only Caloundra, and the Sunshine Coast Stadium depends on Stage 2, which has no completion year. Infrastructure Australia notes Stage 1 must reach practical completion by 2031 to operate for the Games.'], 'tight'],
      ['2032', ['布里斯本奧運', 'Brisbane 2032 Games']]
    ];
    const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const items = events.map(([date, title, body, tag]) => ({
      date,
      title: escape(t(title)) + (tag ? ' <span class="tl-tag tl-tag-' + tag + '">' + escape(t(tags[tag])) + '</span>' : ''),
      body: body ? escape(t(body)) : '',
      dim: date >= '2029'
    }));
    const section = node('div');
    section.append(node('h3', t(['場館和鐵路都擠在 2029 到 2032 年完成', 'Venues and railways are all due between 2029 and 2032'])),
      ReportCore.renderTimeline(items, (field) => field));
    section.append(note(t, [
      '工程年份是交付機構提供的估計，沒有區分完工或開始營運；場館年份是 2025 年 6 月的估計，審計署 2026 年版沒有逐場館更新。',
      'Project years are the delivery agencies’ estimates and do not distinguish completion from the start of operations; venue years are June 2025 estimates, not updated venue by venue in the audit office’s 2026 report.'
    ], [
      '工程與場館年份都是審計署列出、由交付機構提供的估計；跨河鐵路的首批載客另見交付局說法。場館 2031 年完成的 5 處是主場館、國家水上中心、昆士蘭網球中心、Rockhampton 划船場和黃金海岸曲棍球中心；2026 年 11 月州政府說主場館前期工程預定 2027 年年中完成，之後開始興建。審計署預計施工高峰在 2027 到 2031 年。G:link 二期的前例不畫進時間軸：它接上 Helensvale 火車站，啟用前公告預定 2017 年 12 月 18 日開始載客、比原定提前，運動會期間的州政府聲明也確認在 2018 年 4 月運動會前開始服務；總經費 4.2 億澳幣，規模遠小於這次的鐵路。〔C-03、C-04、C-06、C-07、C-25、C-26、C-43〕',
      'Project and venue years are estimates provided by the delivery agencies and listed by the Queensland Audit Office; for Cross River Rail’s first passenger services, see the delivery authority’s statement. The five venues due in 2031 are the main stadium, the National Aquatic Centre, the Queensland Tennis Centre, the Rockhampton rowing facility and the Gold Coast Hockey Centre; in November 2026 the state government said early works for the main stadium are due by mid-2027, with construction to start soon after. The audit office expects peak construction between 2027 and 2031. The G:link Stage 2 precedent is not on the timeline: it connects to Helensvale station; the pre-opening announcement scheduled passenger services from 18 December 2017, ahead of the original timeline, and a state statement during the Games confirmed service began before the April 2018 Games; it cost A$420 million in total, far smaller than the rail projects now. [C-03, C-04, C-06, C-07, C-25, C-26, C-43]'
    ]));
    return section;
  }

  // Chapter 5 (Q133 item 2): GIICA's forecast Games-time daily demand in three corridors (C-24).
  // Demand only: there is no capacity figure on the same basis, so none is drawn.
  function gamesDemandChart(charts, t) {
    const rows = [
      [['布里斯本東區', 'Brisbane east'], 5.1],
      [['黃金海岸（鐵路）', 'Gold Coast (rail)'], 19.3],
      [['陽光海岸', 'Sunshine Coast'], 12.6]
    ];
    const chart = charts.build({
      title: t(['GIICA：三處的奧運每日需求都超過現有運能（萬人次）', 'GIICA: Games-time daily demand exceeds existing capacity in all three corridors']),
      type: 'bar',
      data: rows.map(([label, wan]) => ({
        label: t(label), value: wan,
        display: t([wan.toFixed(1) + ' 萬', Math.round(wan * 10).toLocaleString('en-US') + ',000'])
      }))
    });
    chart.append(note(t, [
      'GIICA 的預測，不是實測；三處比較的運能對象不同，所以只畫需求。',
      'GIICA’s forecasts, not measurements; the three areas are compared with different kinds of capacity, so only demand is drawn.'
    ], [
      'GIICA 100 天審查報告的預測。東區和陽光海岸比的是現有公車能載多少人，黃金海岸比的是現有鐵路能載多少人。報告沒有提供可以直接比較的載客上限。申辦目標是前往場館的旅次九成以上靠大眾運輸、步行或自行車；平時布里斯本市區的全部旅次中，搭大眾運輸的約 8–10%。兩者範圍和方式都不同，不能直接比較，也推不出有多少平時開車的人需要改搭。〔C-24〕',
      'Forecasts from GIICA’s 100-day review. The eastern corridor and the Sunshine Coast are compared with current bus capacity, the Gold Coast with existing rail capacity; the report gives no capacity figures on the same basis. The bid target is for at least 90% of trips to venues to be by public transport, walking or cycling; on a normal day about 8–10% of all trips in Brisbane’s urban area are by public transport. The two cover different trips and modes, cannot be compared directly, and do not show how many people who usually drive would need to switch. [C-24]'
    ]));
    return chart;
  }

  // N1, chapter 2 (Q63): growth rate and people added, highest rate first, 11-LGA total last.
  function populationChart(charts, t) {
    const rows = data.figures.n1.map((row) => ({
      label: row.name === 'total' ? t(['11 個地方政府合計', '11 LGAs combined']) : row.name,
      value: row.pct,
      display: row.pct.toFixed(1) + '% · +' + row.change.toLocaleString('en-US')
    }));
    const chart = charts.build({
      title: t(['人口增幅最高的在外圍：Ipswich 和 Logan（2020→2025）', 'Population is growing fastest on the outskirts: Ipswich and Logan (2020→2025)']),
      type: 'bar', data: rows,
      labelsAboveWhenNarrow: true // Q91: on phones the long values left 10–28px bars
    });
    chart.append(note(t, [
      '比例最高的在外圍，增加人數最多的是 Brisbane 市；2025 年為初步數字。',
      'The highest growth rates are on the outskirts, and Brisbane City added the most people; 2025 figures are preliminary.'
    ], [
      '2020 年 6 月到 2025 年 6 月的估計常住人口，11 個地方政府由約 360 萬增至 401 萬。統計局列出 2024–25 年全州成長率最高的 Ripley、Morayfield、Greenbank–North Maclean，分別在 Ipswich、Moreton Bay 和 Logan 的外圍。昆士蘭政府統計處 2025 年版中推估，2031 年約 442 萬人（低、高推估 432 萬到 453 萬）；2021 到 2046 年 Ipswich 約從 23 萬增至 48 萬，Brisbane 市增約三分之一。〔C-01、C-16、C-27〕',
      'Estimated resident population, June 2020 to June 2025; the 11 local government areas rose from about 3.60 million to 4.01 million. The areas with the highest growth rate in the state in 2024–25 listed by the Australian Bureau of Statistics, Ripley, Morayfield and Greenbank–North Maclean, are on the outskirts of Ipswich, Moreton Bay and Logan. The Queensland Government Statistician’s Office 2025 edition projects about 4.42 million people by 2031 in the medium series (low and high series 4.32 to 4.53 million); from 2021 to 2046 Ipswich grows from about 230,000 to 480,000, and Brisbane City by about a third. [C-01, C-16, C-27]'
    ]));
    return chart;
  }

  // N12, chapter 2 (Q133): where people work, top five SA2s, 2021 Census (C-28).
  function jobsChart(charts, t) {
    const n12 = data.figures.n12;
    const chart = charts.build({
      title: t(['工作最集中在市中心：前五個地區有四個在市中心周邊（2021 年普查）', 'Jobs are most concentrated in the inner city: four of the top five areas surround it (2021 Census)']),
      type: 'bar',
      data: n12.areas.map((a) => ({
        label: a.name.replace(' - ', '–'), value: a.pct,
        display: a.pct.toFixed(1) + '% · ' + a.employed.toLocaleString('en-US')
      })),
      labelsAboveWhenNarrow: true
    });
    chart.append(note(t, [
      '只涵蓋大布里斯本統計區，不含黃金海岸；普查日在疫情期間。',
      'Covers only the Greater Brisbane statistical area, which excludes the Gold Coast; Census day fell during the pandemic.'
    ], [
      '工作地點在大布里斯本的 ' + n12.total.toLocaleString('en-US') + ' 名就業者中，各地區（統計局 SA2）所佔比例與人數。除了 Rocklea–Acacia Ridge，其餘四區在市中心周邊，合計約 19.4%。陽光海岸只含 Bribie Island 一小塊。〔C-28〕',
      'Share and number of the ' + n12.total.toLocaleString('en-US') + ' people working in Greater Brisbane, by ABS SA2 area. Apart from Rocklea–Acacia Ridge, the four areas surround the inner city and together hold about 19.4%. Only a small part of the Sunshine Coast, on Bribie Island, is included. [C-28]'
    ]));
    return chart;
  }

  // Chapter 2 (Q133): how today's network came about, as a short timeline (C-15).
  function networkHistory(t) {
    const events = [
      ['1996', ['黃金海岸鐵路陸續開通', 'Gold Coast railway opens in stages'],
        ['1998 年延伸到 Robina；時任總理 Keating 1992 年說黃金海岸到布里斯本一帶的發展缺少合適的大眾運輸。', 'Reached Robina in 1998; in 1992 then Prime Minister Keating said the Gold Coast–Brisbane region had developed without appropriate public transport.']],
      ['2001-04', ['South East Busway 一般營運', 'South East Busway begins regular services'],
        ['部長當時說，Eight Mile Plains 尖峰進城最長要一小時，走專用道約 18 分鐘。', 'The minister said a peak trip from Eight Mile Plains to the city could take up to an hour, against about 18 minutes on the busway.']],
      ['2001-05', ['Airtrain 通車', 'Airtrain opens'], ['連接機場、市區與黃金海岸。', 'Linking the airport, the city and the Gold Coast.']],
      ['2013', ['鐵路延伸到 Springfield', 'Rail reaches Springfield']],
      ['2016', ['鐵路延伸到 Redcliffe 半島', 'Rail reaches the Redcliffe Peninsula']]
    ];
    const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const section = node('div');
    section.append(node('h3', t(['現在的路網，是過去三十年一段段加上的', 'Today’s network was added piece by piece over thirty years'])),
      ReportCore.renderTimeline(events.map(([date, title, body]) => ({
        date, title: escape(t(title)), body: body ? escape(t(body)) : ''
      })), (field) => field));
    section.append(note(t, [
      '2001 年的 18 分鐘和 2026 年 M1 的 22 分鐘算法不同，不能拿來說變快或變慢。',
      'The 18 minutes in 2001 and the M1’s 22 minutes in 2026 are measured differently, so they cannot show whether the trip became faster or slower.'
    ], [
      '開通日期多為部長聲明或營運商自述；Springfield 線查不到官方說明的建設目的。2001 年的 18 分鐘是部長說法，2026 年 M1 表定 22 分鐘是站到站時間。〔C-08、C-15〕',
      'Opening dates are mostly from ministerial statements or operators’ own accounts; no official purpose was found for the Springfield line. The 18 minutes in 2001 is a minister’s statement, while the M1’s scheduled 22 minutes in 2026 is a stop-to-stop time. [C-08, C-15]'
    ]));
    return section;
  }

  // N2, chapter 2 (Q64, Q88): shares of people who travelled to work, 2016 Census.
  function commuteChart(charts, t) {
    const parts = [
      ['car', ['只開車或搭車', 'Car only (driver or passenger)'], '--chart-1'],
      ['pt', ['大眾運輸', 'Public transport'], '--chart-2'],
      ['other', ['其他', 'Other'], '--chart-3']
    ];
    const names = { total: ['11 個地方政府', '11 LGAs'], brisbane: ['Brisbane 市', 'Brisbane City'] };
    const groups = data.figures.n2.map((row) => ({
      label: t(names[row.name]), total: row.travelled,
      segments: parts.map(([key, label, colorVar]) => ({ label: t(label), value: row[key], colorVar }))
    }));
    const chart = charts.build({
      title: t(['2016 年普查：約八成只開車或搭車去上班', '2016 Census: about eight in ten went to work by car only']),
      type: 'stacked',
      data: {
        percent: true, unit: t(['人', 'people']), groups,
        legend: parts.map(([, label, colorVar]) => ({ label: t(label), colorVar }))
      }
    });
    chart.append(note(t, [
      '2016 年普查（疫情前），只計普查當天有出門上班的人。',
      '2016 Census (before the pandemic), counting only people who travelled to work on Census day.'
    ], [
      '柱頂為人數。大眾運輸只計原表可辨識的組合，其餘未拆分的多種方式組合歸入其他。2021 年普查日在疫情期間，在家工作佔全部就業者的比例從 5% 升到 17%，所以只畫 2016 年；2026 年普查的上班方式預計 2027 年 10 月發布。登記的乘用車每千人從 591 輛增至 607 輛（2020→2025），登記數不等於每天開車的人數。道路是背景，留到下一篇：TMR 績效簡報顯示 2022/23 州管道路抽樣路段每 10 公里早尖峰比前四年平均多 30 秒、晚尖峰多 39 秒（基準含疫情年份）；2022 年旅運調查的大眾運輸分擔率比 2017–2019 年低 1.9 個百分點，平均通勤時間卻短 9.8%；汽車會員組織 RACQ 的倡議文章說，2025 年尖峰七成以上主要路段比 2019 年慢。〔C-17、C-18、C-19、C-20、C-32〕',
      'The number above each column is the count of people who travelled to work. Public transport counts only the combinations identifiable in the original table; other combinations of several modes that the table does not split are grouped as other. Census day in 2021 fell during the pandemic, and the share of all employed people working from home rose from 5% to 17%, so the chart shows 2016 only; travel to work from the 2026 Census is expected in October 2027. Registered passenger cars per 1,000 people rose from 591 to 607 (2020→2025); registrations are not the number of people driving each day. Roads are background, left to the next report: a TMR performance snapshot shows travel time per 10 km on sampled state-controlled roads in 2022/23 was 30 seconds longer in the morning peak and 39 seconds longer in the afternoon peak than the previous four-year average (a baseline that includes pandemic years); the 2022 travel survey found the public transport mode share 1.9 percentage points lower than in 2017–2019, while average commuting time was 9.8% shorter; an advocacy article by RACQ, a motoring member organisation, says more than 70% of key road sections were slower in the 2025 peak than in 2019. [C-17, C-18, C-19, C-20, C-32]'
    ]));
    return chart;
  }

  const modes = {
    bus: ['--chart-1', ['公車', 'Bus']],
    rail: ['--chart-2', ['火車', 'Rail']],
    tram: ['--chart-3', ['輕軌', 'Light rail']],
    ferry: ['--chart-4', ['渡輪', 'Ferry']]
  };
  // 億 in Chinese, millions in English (the body text uses 2.14 億 / 214 million).
  function tripsLabel(t, millions, digits) {
    return t([(millions / 100).toFixed(2) + ' 億人次', millions.toFixed(digits) + ' million trips']);
  }

  // N6, chapter 1 (Q112–Q114): one card per mode under a one-line overview; 2025–26, growth
  // against 2018–19 (before the pandemic, Q113). Sizes are routes on a sampled weekday.
  function modeCards(t) {
    const n6 = data.figures.n6;
    const figure = node('figure', null, { class: 'mode-cards' });
    figure.append(node('h3', t(['四種運具一年載 2.14 億人次，公車佔六成（2025–26 年度）', 'The four modes carry 214 million trips a year, six in ten by bus (2025–26)'])));
    const overview = node('p', null, { class: 'mode-overview' });
    overview.append(node('span', tripsLabel(t, n6.total, 0), { class: 'stat-value' }),
      node('span', t(['一年的搭乘次數，比疫情前（2018–19 年度）多 ' + n6.totalGrowth + '%',
        'trips a year, ' + n6.totalGrowth + '% more than before the pandemic (2018–19)']), { class: 'stat-label' }));
    figure.append(overview);
    const size = {
      bus: (c) => t(['約 ' + c.routes + ' 條路線', 'About ' + c.routes + ' routes']),
      rail: (c) => t([c.lines + ' 條線・' + c.stations + ' 個車站', c.lines + ' lines · ' + c.stations + ' stations']),
      tram: (c) => t([c.routes + ' 條（黃金海岸）', c.routes + ' line (Gold Coast)']),
      ferry: (c) => t([c.routes + ' 條路線', c.routes + ' routes'])
    };
    const grid = node('ul', null, { class: 'stat-grid' });
    for (const card of n6.modes) {
      const name = modes[card.key][1];
      const cell = node('li', null, { class: 'stat-cell', 'data-mode': card.key }); // colour rule in report-brisbane.css
      cell.append(node('strong', t(name), { class: 'mode-name' }),
        // English drops "trips" from the big number so it stays on one line on phones.
        node('span', t([(card.trips / 100).toFixed(2) + ' 億人次', card.trips.toFixed(1) + ' million']), { class: 'n' }),
        node('span', size[card.key](card), { class: 'l' }),
        node('span', t(['佔 ' + card.share + '%', card.share + '% of trips']), { class: 'l' }),
        node('span', t(['比疫情前 +' + card.growth + '%', '+' + card.growth + '% on 2018–19']), { class: 'l' }));
      grid.append(cell);
    }
    figure.append(grid);
    figure.append(note(t, [
      '輕軌、渡輪的人數基數小，百分比看起來較大；成長以疫情前的 2018–19 年度為基準。',
      'Light rail and ferry start from small numbers, so their percentages look large; growth is measured against 2018–19, before the pandemic.'
    ], [
      '搭乘次數是運輸部年報的東南昆士蘭政府簽約服務；公車含 Brisbane Metro。路線數是 2026 年 10 月 14 日（週三）表定有班次的路線；火車線數取 Translink 火車時刻表總表，車站數取運輸部 2024–25 年報。2018–19 年度渡輪受 Queen’s Wharf 工程影響偏低。若從 2019–20 年度算起會多約四成，但那一年從 2020 年 3 月起受疫情影響。火車時刻表總表中途少列過一條、2026 年又改用 T1 到 T6 分組，線數的變動來自列法和改名。〔C-34、C-35〕',
      'Trips are TMR annual report figures for government contracted services in South East Queensland; bus includes Brisbane Metro. Route counts are routes with scheduled services on Wednesday 14 October 2026; the rail line count is from Translink’s list of all train timetables, and the station count from the TMR 2024–25 annual report. Ferry trips in 2018–19 were held down by Queen’s Wharf works. Counted from 2019–20 it would be about 40%, but that year was affected by the pandemic from March 2020. The timetable list dropped one line for a time and in 2026 switched to T1 to T6 groups, so changes in the line count come from how lines are listed and named. [C-34, C-35]'
    ]));
    return figure;
  }

  // N7, chapter 1 (Q107, Q116): trips a year by mode, stacked; replaces the N5 line (Q99).
  function modeTripsChart(charts, t) {
    const n7 = data.figures.n7;
    const keys = Object.keys(modes);
    const groups = n7.years.map((year, i) => ({
      // On phones "2018–19" does not fit eight slots; the short label is the end year ('19).
      label: year, shortLabel: '’' + year.slice(-2), total: Math.round(n7.total[i]),
      segments: keys.map((key) => ({ label: t(modes[key][1]), value: n7[key][i], colorVar: modes[key][0] }))
    }));
    const chart = charts.build({
      title: t(['搭乘次數已超過疫情前，增加的主要是公車（百萬人次）', 'Trips are above pre-pandemic levels, mainly on buses (millions)']),
      type: 'stacked',
      data: {
        unit: t(['百萬', 'million']), groups,
        legend: keys.map((key) => ({ label: t(modes[key][1]), colorVar: modes[key][0] }))
      }
    });
    chart.append(note(t, [
      '2019–20 到 2021–22 年度受疫情影響；窄螢幕上 ’19 指 2018–19 年度。',
      'The years 2019–20 to 2021–22 were affected by the pandemic; on narrow screens ’19 means 2018–19.'
    ], [
      '運輸部年報的東南昆士蘭政府簽約服務搭乘次數，柱頂是合計（四捨五入到百萬）。年度是 7 月到隔年 6 月；2019–20 年度從 2020 年 3 月起受疫情影響，2020–21、2021–22 年度最低。2024–25 年度起有 50 分票價。〔C-34〕',
      'TMR annual report trips on government contracted services in South East Queensland; the number above each column is the total, rounded to the nearest million. Years run from July to June; 2019–20 was affected by the pandemic from March 2020, and 2020–21 and 2021–22 were the lowest. 50-cent fares apply from 2024–25. [C-34]'
    ]));
    return chart;
  }

  // N8, chapter 1 (Q106, Q108): bus routes per LGA with population growth, largest first.
  function busRoutesTable(t) {
    const n8 = data.figures.n8;
    const signed = (n) => (n > 0 ? '+' : '') + n;
    const rows = n8.map((row) => [
      row.name === 'total' ? t(['11 個地方政府合計', '11 LGAs combined']) : row.name,
      String(row.routes2020), String(row.routes2026), signed(row.routes2026 - row.routes2020),
      row.popPct.toFixed(1) + '%'
    ]);
    const figure = table(t(['公車路線數六年幾乎沒變，人口成長最快的地方也只多幾條', 'Bus routes barely changed in six years, even where population grew fastest']),
      [t(['地方政府', 'Local government area']), t(['2020 年 4 月', 'April 2020']), t(['2026 年 10 月', 'October 2026']),
        t(['增減', 'Change']), t(['人口增幅（2020→2025）', 'Population growth, 2020→2025'])], rows, true);
    figure.append(note(t, [
      '路線數不看長度和班次；2020-04-01 在疫情封鎖期間。',
      'The count ignores route length and frequency; 1 April 2020 fell during the pandemic lockdown.'
    ], [
      '依人口由多到少排列。每條路線算在它多數站牌所在的地方政府，跨區路線只算一次。各抽查一個週三（2020-04-01、2026-10-14）的表定班表。期間最多是 2024 年 3 月的 446 條。布里斯本市減少的時間和 2025 年 Metro 與公車路網調整相近，但沒有逐條核對原因。Logan、Redland 約一半的路線跨區；Scenic Rim 沒有以它為主的路線。〔C-01、C-36〕',
      'Ordered by population, largest first. Each route is counted in the local government area holding most of its stops, so a route crossing areas is counted once. Scheduled timetable for one sampled Wednesday each (1 April 2020, 14 October 2026). The peak was 446 routes in March 2024. Brisbane City’s fall came around the time of the 2025 Metro and bus network changes, but the reason has not been checked route by route. About half of the routes in Logan and Redland cross areas; no route is based mainly in Scenic Rim. [C-01, C-36]'
    ]));
    return figure;
  }

  // N11, chapter 2 (Q127): inbound trains per hour by line, weekday peak / day / evening and Saturday.
  // A table, not bars: most cells are 2, so equal-length bars would hide the few sparse lines.
  function trainFrequencyTable(t) {
    const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
    const cell = (n) => (n < 1 ? node('span', fmt(n), { class: 'cell-sparse' }) : fmt(n));
    const rows = data.figures.n11.map((row) => {
      const line = row.line.replace('Redcliffe Peninsula', 'Redcliffe');
      return [t([line + ' 線（' + row.station + '）', line + ' (' + row.station + ')']),
        cell(row.peak), cell(row.day), cell(row.evening), cell(row.saturday)];
    });
    const figure = table(t(['尖峰一過，多數火車線每小時只剩 2 班', 'After the peak, most train lines drop to 2 trains an hour']),
      [t(['火車線（量測站）', 'Line (measuring station)']), t(['平日 7–9 點', 'Weekdays 7–9 am']),
        t(['平日 10–15 點', 'Weekdays 10 am–3 pm']), t(['平日 19–22 點', 'Weekdays 7–10 pm']),
        t(['週六 10–15 點', 'Saturday 10 am–3 pm'])], rows, true);
    figure.append(note(t, [
      '數字越大班次越密；每小時 2 班約 30 分鐘一班，標底色加粗的是不到每小時 1 班。',
      'Higher numbers mean more frequent trains; 2 an hour is about one every 30 minutes, and cells in bold with a shaded background are below 1 an hour.'
    ], [
      '2026 年 10 月的表定時刻表，抽查 10 月 21 日（週三）與 24 日（週六），沒有週日；表定班次不等於實際開出。每條線只量一個站：從市區出發、只有這條線停的第一站，所以只算這條線自己的班次。依平日早上的班次由多到少排列。以 Doomben 線的 Clayfield 為例：抽查的週三與週六 10–15 點，往市區直達最長分別隔 30 和 60 分鐘，附近另有 300、322 公車；已查的鐵路工程沒有公布這一站的週末增班。準點與多久來一班要分開看。2026 年 6 月，Citytrain 全路網尖峰準點率為 95.16%，全天班次履行率為 99.84%（依官方做法排除風災等無法控制的事件）。全網數字無法代表個別車站的候車時間。〔C-02、C-12、C-14、C-39〕',
      'October 2026 timetable, sampled on 21 October (Wednesday) and 24 October (Saturday); Sunday is not covered, and scheduled services are not the same as services actually run. Each line is measured at one station, the first one out from the city served only by that line, so only that line’s own trains are counted. Ordered by weekday morning frequency, highest first. Take Clayfield on the Doomben line: on the sampled Wednesday and Saturday between 10 am and 3 pm, the longest gaps between direct inbound trains were 30 and 60 minutes, and buses 300 and 322 run nearby; the rail projects checked have announced no weekend service increase for this station. Punctuality and frequency measure different things. In June 2026, Citytrain’s network-wide peak punctuality was 95.16%, and 99.84% of scheduled services were delivered across the day after excluding events beyond the operator’s control, such as storms. These network-wide figures do not describe waiting times at individual stations. [C-02, C-12, C-14, C-39]'
    ]));
    return figure;
  }

  // N5, chapter 2 (Q99, back in Q124): total trips a year, shown right before N4 so the scale
  // and the latest year (which has no population yet) are visible before dividing by population.
  // Millions in both languages, matching N7 in chapter 1.
  function tripsChart(charts, t) {
    const n5 = data.figures.n5;
    const at = (year) => n5.years.indexOf(year);
    const chart = charts.build({
      title: t(['每年搭乘次數：2024–25 年度才回到疫情前（百萬人次）', 'Trips a year only returned to pre-pandemic levels in 2024–25 (millions)']),
      type: 'line',
      data: {
        categories: n5.years,
        series: [{ label: t(['搭乘次數', 'Trips']), colorVar: '--chart-1', data: n5.millions }],
        bands: [{ from: at('2019–20'), to: at('2021–22'), label: t(['疫情', 'Pandemic']) }],
        labelAt: [at('2018–19'), at('2024–25')] // the years the text compares
      }
    });
    chart.append(note(t, [
      '總數沒有考慮人口增加，除以人口的結果見下一張卡。',
      'The totals do not allow for population growth; the next card divides them by population.'
    ], [
      'Translink 東南昆士蘭全路網一年的搭乘次數（一人一次單向移動），四捨五入到百萬。年度是 7 月到隔年 6 月，灰底是受疫情影響的年度。〔C-33〕',
      'A year’s passenger trips on the whole Translink network in South East Queensland (one person making one one-way journey), rounded to the nearest million. Years run from July to June, and the shaded years were affected by the pandemic. [C-33]'
    ]));
    return chart;
  }

  // N4, chapter 2 (Q96–Q98): public transport trips per person a year, the measure Australian
  // trend reports use (Q98). Pandemic years are shaded; 2025–26 waits for its population, so its
  // value is null and the slot stays empty, keeping the years aligned with N5 above (Q125).
  function ridershipChart(charts, t) {
    const n4 = data.figures.n4;
    const at = (year) => n4.years.indexOf(year);
    const chart = charts.build({
      title: t(['除以人口後，每人每年搭乘次數仍比疫情前少約一成', 'Per person, trips a year are still about one-tenth below pre-pandemic levels']),
      type: 'line',
      data: {
        categories: n4.years,
        series: [{ label: t(['每人每年搭乘次數', 'Trips per person a year']), colorVar: '--chart-1', data: n4.perPerson }],
        bands: [{ from: at('2019–20'), to: at('2021–22'), label: t(['疫情', 'Pandemic']) }],
        labelAt: [at('2018–19')] // the pre-pandemic year the text compares with
      }
    });
    chart.append(note(t, [
      '2025–26 年度的人口要到 2027 年才公布，所以這一年留空；搭乘次數增加不代表班次和座位夠用。',
      'Population for 2025–26 will not be published until 2027, so that year is left blank; more trips do not mean that services and seats are sufficient.'
    ], [
      'Translink 東南昆士蘭全路網的年度搭乘次數（一人一次單向移動），除以 11 個地方政府的年中估計常住人口；兩者範圍接近但不相同。年度是 7 月到隔年 6 月，灰底是受疫情影響的年度。疫情前每人每年約 53 到 55 次，表示搭乘次數跟著人口增加；2021–22 年度最低 30.7 次；2024–25 年度有 50 分票價先試辦、再常態化。〔C-33〕',
      'Annual passenger trips on the whole Translink network in South East Queensland (one person making one one-way journey), divided by the mid-year estimated resident population of the 11 local government areas; the two areas are close but not identical. Years run from July to June, and the shaded years were affected by the pandemic. Before the pandemic each person made about 53 to 55 trips a year, meaning trips grew in step with the population; the low was 30.7 in 2021–22; 50-cent fares were trialled and then made permanent during 2024–25. [C-33]'
    ]));
    return chart;
  }

  // N10, chapter 3 (Q123): average weekly trips per complete half year, whole SEQ network.
  // zh in 萬 (10,000s), en in millions, so point labels stay short.
  function weeklyTripsChart(charts, t) {
    const n10 = data.figures.n10;
    const at = (period) => n10.findIndex((row) => row.period === period);
    const zh = t([true, false]);
    const chart = charts.build({
      // Q132 item 2: the title states what the reader should see.
      title: t(['2025 年下半年，全路網每週搭乘人次比 2019 年同期多約一成（每半年平均，萬人次）', 'In the second half of 2025, weekly network trips were about 10% higher than in the same period in 2019 (half-year average, millions)']),
      type: 'line',
      data: {
        categories: n10.map((row) => {
          const [year, half] = row.period.split('H');
          return zh ? year + (half === '1' ? ' 上半' : ' 下半') : 'H' + half + ' ' + year;
        }),
        series: [{
          label: t(['每週平均（萬人次）', 'Weekly average (million trips)']),
          colorVar: '--chart-1',
          data: n10.map((row) => zh ? Math.round(row.trips / 1e4) : Math.round(row.trips / 1e4) / 100)
        }],
        bands: [
          { from: at('2020H1'), to: at('2022H1'), label: t(['疫情', 'Pandemic']) },
          { from: at('2024H2'), to: at('2025H2'), label: t(['50 分票價', '50-cent fares']) }
        ],
        labelAt: [at('2019H2'), at('2025H2')]
      }
    });
    chart.append(note(t, [
      '2026 年 1 月底到 4 月初缺資料，所以 2026 年不畫。',
      'Data are missing from late January to early April 2026, so 2026 is not shown.'
    ], [
      'Translink 每週公布的東南昆士蘭全路網搭乘次數（一人一次單向移動），依週結束日歸到上半年（1–6 月）或下半年（7–12 月）後取平均。50 分票價 2024 年 8 月 5 日起試辦、2025 年 2 月 10 日常態化；M1 於 2025 年 6 月上路。平日和週末合計，無法分開。2024 年上半年平均每週 324 萬人次，下半年 368 萬，涵蓋 8 月試辦前後。2026 年 4 至 8 月比前一年同期多約 7%。〔C-38〕',
      'Weekly passenger trips on the whole Translink network in South East Queensland (one person making one one-way journey), averaged by the half year (January–June or July–December) of each week’s end date. 50-cent fares began as a trial on 5 August 2024 and became permanent on 10 February 2025; the M1 began in June 2025. Weekdays and weekends are combined. Weekly trips averaged 3.24 million in the first half of 2024 and 3.68 million in the second half, which includes weeks before and after the August trial began. Trips from April to August 2026 were about 7% higher than in the same period a year earlier. [C-38]'
    ]));
    return chart;
  }

  // N9, chapter 2 (Q120): share of "limited space" cells by train line, weekday 7-9 am inbound,
  // most crowded first, all lines last.
  function crowdingChart(charts, t) {
    const name = (line) => {
      if (line === 'All train lines') return t(['所有火車線', 'All train lines']);
      const short = line.replace('Redcliffe Peninsula', 'Redcliffe').replace(/ Lines?$/, '');
      return t([short.replace('/', '／') + ' 線', short]);
    };
    const chart = charts.build({
      // Plain-language title with the data date (Q126): readers took 0% to mean no seats.
      title: t(['平日早上進城，從外圍來的線最擠：各火車線 7–9 點預測擁擠的比例（2025 年 6 月）', 'Lines from the outskirts are the most crowded: share forecast as crowded, weekdays 7–9 am inbound (June 2025)']),
      type: 'bar',
      data: data.figures.n9.map((row) => ({ label: name(row.line), value: row.limited, display: row.limited.toFixed(1) + '%' })),
      labelsAboveWhenNarrow: true // on phones "Ipswich/Rosewood" was clipped at the left edge
    });
    chart.append(note(t, [
      '比例越高越擠；單位是「站 × 15 分鐘」，不是班次或人數，看不出比以前擠了多少。',
      'The higher the share, the more crowded; the unit is stop × 15 minutes, not services or passengers, and the data cannot show how much more crowded than before.'
    ], [
      '0% 表示這段時間各站都預測有空位。Translink 服務空位預測（Service Capacity Tracker）把每條線、每一站、每 15 分鐘車上擠不擠分成三級：可能有空位、還有一些空位、空間有限（可能要站）；比例是週一到週五 7:00–8:45 各站各時段中，預測為「空間有限」的比例。開放資料 2025-06-06 更新，早於 Metro 上路；官方沒有公開預測根據哪段期間的搭乘資料，也沒有公開各級門檻。沒有班次的時段也算一格，比例可能偏低。7:30 前後最擠，9 點以後沒有。〔C-37〕',
      '0% means every stop in this period is forecast to have space. Translink’s Service Capacity Tracker rates how crowded trains will be for every line, stop and 15-minute period in three levels: space available, some space available, and limited space (you may have to stand). The share is the proportion of stop-and-period cells from 7:00 to 8:45 on weekdays forecast as “limited space”. The open data were last updated on 6 June 2025, before Metro started; Translink does not publish the period of travel data behind the forecasts or the thresholds for each level. Periods without a service also count as a cell, so the shares may be understated. It is busiest around 7:30 and there are none after 9 am. [C-37]'
    ]));
    return chart;
  }

  // N3, chapter 3 (Q65, Q87): scheduled inbound trunk services by hour, line chart.
  function hourlyChart(charts, t) {
    const n3 = data.figures.n3;
    const chart = charts.build({
      title: t(['M1 離峰從每小時 4 班變 12 班，早尖峰都是 12 班（Eight Mile Plains 往市區，表定）', 'M1 off-peak went from 4 services an hour to 12; the morning peak stayed at 12 (Eight Mile Plains inbound, scheduled)']),
      type: 'line',
      data: {
        categories: n3.hours.map((hour) => String(hour).padStart(2, '0') + t([' 時', ':00'])),
        series: [
          { label: t(['舊 111（2025-05-14 週三）', 'Old 111 (Wed 14 May 2025)']), colorVar: '--chart-1', data: n3.old },
          { label: t(['M1（2026-10-21 週三）', 'M1 (Wed 21 Oct 2026)']), colorVar: '--chart-2', data: n3.m1 }
        ],
        labelAt: [n3.hours.indexOf(9)] // Q92: the off-peak gap the text describes, 12 vs 4
      }
    });
    chart.append(note(t, [
      '07–08 時是早尖峰，兩年都是每小時 12 班；增加的主要在其他時段。',
      'In the morning peak, both years have 12 services in the hour starting at 7 am and 12 in the hour starting at 8 am; the increase is mainly at other times.'
    ], [
      '往市區方向的主線（舊 111／M1）。同站另有 555，未畫入（07 時 5→4 班、08 時 4→4 班）。表定班次，各抽查一個週三，不是實際行車紀錄。〔C-21〕',
      'Inbound trunk services (old 111 / M1). Route 555 also serves the stop and is not shown (7 am: 5 to 4 services; 8 am: 4 to 4). Scheduled timetable for one sampled Wednesday in each year, not operating records. [C-21]'
    ]));
    return chart;
  }

  // Q132 observation units: the title states the finding, the note holds how to read it and its limits.
  // Chapter 3, peak: same inbound frequency, capacity of the old 111 unknown.
  function peakTable(t) {
    const figure = table(t(['早上 7、8 點，舊 111 和 M1 都是每小時 12 班', 'At 7 and 8 am, the old 111 and the M1 both ran 12 services an hour']),
      [t(['路線（抽查日）', 'Route (sample day)']), t(['早上 7、8 點每小時班次', 'Services an hour, 7 and 8 am']),
        t(['每輛舒適載客', 'Comfortable capacity per vehicle']), t(['每小時名額', 'Places an hour'])],
      [[t(['舊 111（2025-05-14 週三）', 'Old 111 (Wed 14 May 2025)']), '12', t(['沒有公開資料', 'Not published']), t(['算不出', 'Cannot be calculated'])],
        [t(['M1（2026-10-21 週三）', 'M1 (Wed 21 Oct 2026)']), '12', t(['150 人', '150']), t(['約 1,800', 'About 1,800'])]]);
    figure.append(note(t, ['表定班次，各抽查一個週三。', 'Scheduled timetable, one sampled Wednesday each.'], [
      'Eight Mile Plains 往市區的主線。M1 每輛 150 人是官方的舒適載客，車長 24.4 公尺，市府說約是一般公車的兩倍長。同站另有 555，未計入（07 時 5 班變 4 班）。〔C-21〕',
      'Inbound trunk services at Eight Mile Plains. The M1’s 150 per vehicle is the official comfortable capacity; vehicles are 24.4 metres long, which the council says is about twice a standard bus. Route 555 also serves the stop and is not counted (7 am: 5 services to 4). [C-21]'
    ]));
    return figure;
  }

  // Chapter 4, peak: the inner-city bottleneck Cross River Rail answers (C-41), without the
  // disputed 2017 demand forecasts (S-182).
  function corridorTravelTimes(t) {
    const figure = table(t(['陽光海岸進城的車程估計與黃金海岸現行班表', 'Estimated Sunshine Coast trips to Brisbane and current Gold Coast timings']),
      [t(['路段', 'Section']), t(['搭車時間', 'Time on the train']), t(['時間依據', 'Basis'])],
      [
        ['Caloundra → Roma Street', t(['1 小時 23 分', '1 h 23 min']), t(['官方估計（早上尖峰）', 'Official estimate (morning peak)'])],
        ['Bells Creek (Aura) → Roma Street', t(['1 小時 18 分', '1 h 18 min']), t(['官方估計（早上尖峰）', 'Official estimate (morning peak)'])],
        ['Beerwah → Birtinya', t(['不到 20 分鐘', 'Under 20 min']), t(['官方估計（The Wave 新線）', 'Official estimate (new The Wave line)'])],
        [t(['布里斯本市中心跨河段', 'Central Brisbane river crossing']), '—', t(['新隧道未查到表定車程', 'No scheduled time found for the new tunnel'])],
        ['Roma Street → Helensvale', t(['1 小時 9 分', '1 h 9 min']), t(['現行班表（2026-11-30）', 'Current timetable (30 Nov 2026)'])],
        ['Roma Street → Varsity Lakes', t(['1 小時 23 分', '1 h 23 min']), t(['現行班表（2026-11-30）', 'Current timetable (30 Nov 2026)'])]
      ]);
    figure.append(note(t, [
      '北段是官方估計，南段是 2026-11-30 現行班表，未計等車。',
      'The northern times are official estimates. The southern times are from the timetable for 30 November 2026 and exclude waiting.'
    ], [
      '前往布里斯本機場，按目前路網規劃可在 Roma Street 轉搭 Airtrain 到國內或國際航廈。前往陽光海岸機場，則規劃在 Birtinya 轉乘陽光海岸 Metro 接駁公車。〔C-47、C-49〕',
      'Under the current network plan, passengers for Brisbane Airport can change at Roma Street for Airtrain to either terminal. Passengers for Sunshine Coast Airport would change at Birtinya for the Sunshine Coast Metro bus service. [C-47, C-49]'
    ]));
    return figure;
  }

  function crossRiverTable(t) {
    const figure = table(t(['11 條火車線擠進市中心兩個路段，跨河鐵路加一條過河路線', 'Eleven train lines squeeze into two city-centre sections; Cross River Rail adds a second river crossing']),
      [t(['項目', 'Item']), t(['2017 年工程評估', '2017 business case']), t(['跨河鐵路完工後（官方預期）', 'With Cross River Rail (official expectation)'])],
      [[t(['市中心的過河鐵路', 'Rail crossings of the river in the city centre']), t(['1 條（Merivale Bridge）', 'One (Merivale Bridge)']), t(['2 條', 'Two'])],
        [t(['匯入市中心的線', 'Lines feeding the city centre']), t(['西南 5 條、北邊 6 條，併入兩個路段', 'Five from the south-west and six from the north merge into two sections']),
          t(['新增四座地下站', 'Four new underground stations'])],
        [t(['上限（每方向）', 'Limit (each direction)']), t(['Merivale Bridge 路段尖峰每小時 24 列', '24 trains an hour in the peak through the Merivale Bridge section']),
          t(['新路段多達 24 列（未說明時段）', 'Up to 24 trains on the new line (no time period stated)'])],
        [t(['開始載客', 'First passengers']), '—', t(['2029 年（估計）', '2029 (estimate)'])]]);
    figure.append(note(t, [
      '完工後的 24 列沒有說明是每小時或尖峰，不能和 Merivale Bridge 的每小時 24 列相加。',
      'The 24 trains for the new line are not stated as per hour or in the peak, so they cannot be added to Merivale Bridge’s 24 an hour.'
    ], [
      '改建前資料出自州政府 2017 年的跨河鐵路工程評估第 3 章。同一份商業個案的需求預測，Infrastructure Australia 2017 年評為偏高（乘客成長比過去十年實際快 7 倍），所以這裡不用預測。完工後的 24 列出自交付局網站。〔C-06、C-23、C-41〕',
      'The pre-upgrade figures are from Chapter 3 of the state government’s 2017 Cross River Rail business case. Infrastructure Australia judged that business case’s demand forecasts too high in 2017 (patronage growing 7 times faster than in the previous decade), so no forecasts are used here. The 24 trains for the new line are from the delivery authority’s website. [C-06, C-23, C-41]'
    ]));
    return figure;
  }

  // Chapter 4, peak and outskirts: Logan and Gold Coast Faster Rail before and after (C-23).
  function loganTable(t) {
    // Q136: "express" in plain words: Gold Coast trains that stop only at major stations.
    const figure = table(t(['Logan 線：只停大站和每站都停的車擠在同樣兩條軌道上，四線化後分開跑', 'Logan line: trains stopping only at major stations and all-stations trains squeeze onto the same two tracks; with four tracks they run separately']),
      [t(['項目', 'Item']), t(['改建前（2022 年評估）', 'Before (2022 assessment)']), t(['增為四條軌道後（官方預期）', 'With four tracks (official expectation)'])],
      [[t(['Kuraby 至 Beenleigh 的軌道', 'Tracks, Kuraby to Beenleigh']), t(['2 條，只停大站和每站都停的車共用', 'Two, shared by trains stopping only at major stations and all-stations trains']), t(['4 條，兩種車分開跑', 'Four, with the two kinds of service separated'])],
        [t(['每小時上限', 'Limit an hour']), t(['最多 12 列', 'Up to 12 trains']), t(['未公布', 'Not published'])],
        [t(['尖峰', 'Peak']), t(['疫情前只停大站的車到 Altandi 已只剩站位', 'Before the pandemic, trains stopping only at major stations were standing room only by Altandi']),
          t(['預期每 5 分鐘一班、隨到隨搭（未指明車站）', 'Turn-up-and-go every 5 minutes expected (stations not specified)'])],
        [t(['估計交付', 'Estimated delivery']), '—', t(['2031 年', '2031'])]]);
    figure.append(note(t, [
      '沒有改建後的軌道上限，所以運能增加多少算不出。',
      'No post-upgrade track limit is given, so the added capacity cannot be calculated.'
    ], [
      'Infrastructure Australia 的 2022 年工程評估指出，當時尖峰每小時有兩班每站都停的車在 Bethania 等 4 到 6 分鐘，讓黃金海岸快車先過。每 5 分鐘一班是營運模擬的乘客候車體驗。交付年份取審計署列出的 2031 年。現在早上八點到 Loganlea，等 4 分鐘搭 08:04 的車，08:44 到 Central（抽查日表定）；以 2026 年 11 月 30 日班表為例，Kuraby 至 Beenleigh 這段，T5 黃金海岸快車只停 Loganlea 和 Beenleigh。T6 每站都停，含兩端共 9 站。完工後停站與班表仍要重新核對。〔C-09、C-23、C-46、C-49〕',
      'Business case evaluated by Infrastructure Australia in 2022; the trains stopping only at major stations are Gold Coast services, and in each peak hour two all-stations trains wait 4 to 6 minutes at Bethania to let them pass. Every 5 minutes is the passenger waiting experience from operational modelling. The delivery year is the 2031 listed by the Queensland Audit Office. Today, arriving at Loganlea at 8 am means a 4-minute wait for the 08:04, reaching Central at 08:44 (sampled timetable); the 30 November 2026 timetable shows T5 Gold Coast expresses stopping only at Loganlea and Beenleigh on the Kuraby–Beenleigh section. T6 stops at all nine stations, including both endpoints. Stopping patterns and timetables remain to be confirmed after the upgrade. [C-09, C-23, C-46, C-49]'
    ]));
    return figure;
  }

  // Chapter 7 (Q138): each project against the two layers, Games timing and post-Games fit with
  // population growth. Replaces the three-pressures table (author decision, 2026-11-29).
  function projectTable(t) {
    const figure = table(t(['三項鐵路工程的奧運時程與賽後用途', 'Games readiness and post-Games uses of the three rail projects']),
      [t(['工程', 'Project']), t(['第一個問題：三條鐵路趕得上嗎？', 'First question: ready for the Games?']), t(['第二個問題：奧運之後還用得上嗎？', 'Second question: still useful after the Games?']), t(['判斷', 'Judgement'])],
      [[t(['跨河鐵路', 'Cross River Rail']), t(['2029 年載客，依估計趕得上；主場館靠它的新 Exhibition 站', 'Passenger services in 2029, on track by current estimates; the main stadium relies on its new Exhibition station']),
        t(['解決市中心過河的瓶頸；工作最集中在市中心，官方說它讓其他鐵路的改善更可行', 'Relieves the city-centre river crossing; jobs are most concentrated in the inner city, and officially it makes other rail improvements more feasible']),
        t(['預計趕得上奧運，賽後增加跨河運能', 'Expected to be ready for the Games and add cross-river capacity afterwards'])],
        [t(['Logan 至黃金海岸鐵路', 'Logan and Gold Coast Faster Rail']), t(['2031 年，時程緊', '2031, tight']),
          t(['經過五年人口增幅第二的 Logan（17.4%），通往黃金海岸', 'Runs through Logan, with the second-fastest five-year growth (17.4%), to the Gold Coast']),
          t(['賽後服務人口成長區，奧運前交付時程緊', 'Serves growing areas after the Games, with a tight delivery schedule'])],
        [t(['The Wave 一期', 'The Wave Stage 1']), t(['2032 年只到 Caloundra；陽光海岸體育場要靠二期，二期完工年份未定', '2032, reaching only Caloundra; the Sunshine Coast Stadium depends on Stage 2, which has no completion year']),
          t(['陽光海岸五年人口增加 12.9%；舊版鐵路到 Maroochydore 的模型顯示，主要受益的是往返布里斯本等地的旅客', 'The Sunshine Coast grew 12.9% in five years. An earlier model with rail to Maroochydore found the main benefit was for trips to and from Brisbane and other regions']),
          t(['主要幫到跨區旅行；賽時到場館要靠二期', 'Mainly helps travel between regions; reaching the venue depends on Stage 2'])],
        [t(['Ipswich（缺口）', 'Ipswich (gap)']), t(['查核範圍內沒有鐵路擴建；GIICA 九大計畫也沒有', 'No rail extension within the scope checked, and none in GIICA’s nine programs']),
          t(['推估成長最快，2021 到 2046 年約翻倍', 'Projected to grow fastest, roughly doubling from 2021 to 2046']),
          t(['人口在長，卻沒有工程', 'Population growing, but no project'])]]);
    figure.append(note(t, [
      '賽後用途依路線是否經過人口成長區或就業中心判斷，實際效益仍待通車後的搭乘資料。',
      'Post-Games uses are assessed by whether routes serve growing areas or employment centres. Measuring the benefits requires ridership data after opening.'
    ], [
      '年份是審計署列出、由交付機構提供的估計。工程清單依挑選規則選出，「沒有」只代表查核範圍內沒有。ETCS 數位訊號的五個路段、Brisbane Metro 擴建的四個方向都不往 Ipswich，Metro 擴建仍在研究。GIICA 的人口推估是昆士蘭政府統計處 2023 年版，和第 2 章的版次不同，所以表中人口用第 2 章的數字。跨河鐵路「讓其他鐵路的改善更可行」是官方說法，和「工作最集中在市中心」合起來看是本篇的推論。要確認原本開車的人是否改搭大眾運輸，仍須追蹤同一批通勤者。〔C-01、C-06、C-07、C-23、C-27、C-30、C-32、C-44、C-45、C-46〕',
      'Years are estimated delivery years provided by the delivery agencies and listed by the Queensland Audit Office. The project list follows the selection rules, so “none” means none within the scope checked. None of the five ETCS digital signalling sections or four proposed Brisbane Metro extensions run towards Ipswich. The Metro extensions are still under study. GIICA’s population projections are from the Queensland Government Statistician’s Office 2023 edition, a different edition from Chapter 2, so the table uses Chapter 2’s figures. That Cross River Rail makes other rail improvements more feasible is the official description; reading it together with jobs being concentrated in the inner city is this report’s inference. Confirming whether drivers themselves switched to public transport would require following the same commuters over time. [C-01, C-06, C-07, C-23, C-27, C-30, C-32, C-44, C-45, C-46]'
    ]));
    return figure;
  }

  // F8 and F9, chapter 6 (Q59): 億澳幣 in Chinese, A$ million in English, at the source's precision.
  function moneyChart(charts, t, lang, title, rows, noteText) {
    const zh = lang !== 'en';
    const values = rows.map(([label, id]) => {
      const amount = Number(data.funding[id].amount);
      const value = zh ? amount / 1e8 : amount / 1e6;
      const display = zh ? value.toFixed(2)
        : value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      return { label: Array.isArray(label) ? t(label) : label, value, display };
    });
    const chart = charts.build({ title: t(title), type: 'bar', data: values });
    chart.append(note(t, noteText, null)); // short, so shown in full (Q134 item 1)
    return chart;
  }

  // `noteBox` comes from note().
  function comparisonChart(charts, title, suffix, values, noteBox) {
    const chart = charts.build({
      title, suffix, type: 'bar',
      data: values.map(([label, value]) => ({ label, value }))
    });
    chart.append(noteBox);
    return chart;
  }

  function finance(t, lang) {
    function displayAmount(id, value) {
      if (id === '0003') return t(['約 98 億澳幣', 'about A$9.8 billion']);
      // English follows the body text (Q93, U04): A$ billion from a billion up, otherwise A$ million.
      if (lang === 'en') {
        const n = Number(value);
        return n >= 1e9
          ? 'A$' + (n / 1e9).toLocaleString('en-AU', { maximumFractionDigits: 4 }) + ' billion'
          : 'A$' + (n / 1e6).toLocaleString('en-AU', { maximumFractionDigits: 1 }) + ' million';
      }
      return new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 3 }).format(Number(value) / 1e8) + ' 億澳幣';
    }
    function amount(id, label, showEnd = false) {
      const record = data.funding[id];
      const result = node('span');
      result.append(label + ' ');
      const source = data.sources[record.source_id];
      result.append(link(displayAmount(id, record.amount), source.url));
      if (showEnd && record.period_end) result.append(' · ', node('span', record.period_end, { class: 'fund-date' }));
      return result;
    }
    const paid = {
      '0040': ['聯邦已付', 'Federal payments']
    };
    const label = t(['累計支出', 'Cumulative expenditure']);
    const rows = funding.map(([name, funder, budget, spent]) => [
      Array.isArray(name) ? t(name) : name, t(funder), amount(budget, t(scope[budget])),
      spent ? amount(spent, paid[spent] ? t(paid[spent]) : label, true)
        : t(['未取得同範圍的累計支出', 'No cumulative spending figure found for this scope'])
    ]);
    const figure = table(t(['八項工程與政策的財源', 'Funding for eight projects and policies']),
      [t(['項目', 'Item']), t(['出資者', 'Funders']), t(['金額與用途', 'Amount and scope']), t(['支出或付款（截至日）', 'Expenditure or payments (as at the date shown)'])], rows);
    figure.append(note(t, [
      '部分工程總額已含未來營運維護，不是逐年、逐線的營運費；點金額可開啟來源。',
      'Some project totals already include future operations and maintenance, not year-by-year or line-by-line operating costs; select an amount to open its source.'
    ], [
      '跨河鐵路全案連同相關工程估計約 190.41 億，其中隧道與地下站的設計、興建與維護約 124 億；新列車計畫 95 億含興建與 20 年營運維護。表中兩案都用資本預算，跨河鐵路採審計摘要的約 98 億（細表 98.25 億）。Metro 開通準備與新版公車路網有共同項目。審計署列出跨河鐵路 2024 年 12 月主體成本 106 億中，含 26 億未來營運與維護（未寫涵蓋幾年）；這些是併在工程總額裡的估計。〔C-13、C-31〕',
      'Cross River Rail’s whole project, together with associated works, is estimated at about A$19.041 billion, of which about A$12.4 billion is for the design, construction and maintenance of the tunnels and underground stations; the Queensland Train Manufacturing Program’s A$9.5 billion includes construction and 20 years of operations and maintenance. The table uses capital budgets for both. For Cross River Rail it uses the audit summary figure of about A$9.8 billion; the detailed audit table gives A$9.825 billion. Metro launch preparation and the new bus network share some work. The Queensland Audit Office lists Cross River Rail’s core project cost in December 2024 as A$10.6 billion, including A$2.6 billion for future operations and maintenance (without stating how many years it covers); these are estimates folded into project totals. [C-13, C-31]'
    ]));
    return figure;
  }

  function sources(t) {
    const footer = node('section', null, { id: 'sources', class: 'report-panel' });
    footer.append(node('h2', t(['資料來源', 'Sources'])));
    const claims = node('details', null, { open: '' });
    claims.append(node('summary', t(['主張與來源編號', 'Claims and source IDs'])));
    const list = node('ul');
    for (const [id, ids] of Object.entries(data.claims)) {
      const item = node('li', id + ' · ');
      ids.forEach((sourceId, index) => {
        if (index) item.append(', ');
        item.append(link(sourceId, data.sources[sourceId].url));
      });
      list.append(item);
    }
    claims.append(list);
    const references = node('ul', null, { class: 'source-list' });
    for (const [id, source] of Object.entries(data.sources)) {
      const entry = node('li');
      entry.append(link(id + ' · ' + source.title, source.url));
      references.append(entry);
    }
    const details = node('details');
    details.append(node('summary', t(['完整來源名稱', 'Full source titles'])), references);
    footer.append(claims, details);
    return footer;
  }

  const charts = ReportCore.createCharts((field) => field, () => Site.getLang() !== "en");
  let mapObserver;
  let redrawMap;
  function render(lang) {
    const content = data[lang];
    const t = (labels) => labels[lang === 'en' ? 1 : 0];
    document.title = content.title;
    if (mapObserver) mapObserver.disconnect();
    const map = corridorMap(t);
    const venueMap = corridorMap(t, note(t, [
      '場館位置是 2025 年 3 月的州政府方案，之後仍可能調整。',
      'Venue locations are the state government’s March 2025 plan and may still change.'
    ], [
      '只畫審計署列出、在東南昆士蘭的新建與升級場館（16 處），相鄰的 Chandler 與 Belmont、Southport 與 Labrador 各合為一點，位置為概略；沿用的既有場館，例如在 Gabba 打的板球，不在這份清單上。審計署共列 19 處，GIICA 網站列 17 處，差的是黃金海岸市政府出資交付的 2 處。東南昆士蘭以外的 Toowoomba（馬術）、Rockhampton（划船）、Cairns（Barlow Park）不畫。交通是 GIICA 100 天審查各場館段落的寫法；射擊、網球、激流中心沒有查到。年份是審計署 2025 年 6 月列出的估計。〔C-43、C-44〕',
      'Shows only the new and upgraded venues in South East Queensland on the audit office’s list (16 venues), with neighbouring Chandler and Belmont, and Southport and Labrador, each merged into one point; locations are approximate. Existing venues used as they are, such as the Gabba for cricket, are not on this list. The audit office lists 19 venues and GIICA’s website 17; the difference is the 2 delivered and funded by the City of Gold Coast. Toowoomba (equestrian), Rockhampton (rowing) and Cairns (Barlow Park), outside South East Queensland, are not drawn. Transport follows the wording of each venue section in GIICA’s 100-day review; nothing was found for the shooting, tennis and whitewater venues. Years are the audit office’s June 2025 estimates. [C-43, C-44]'
    ]));
    charts.clear();
    const cover = node('header', null, { class: 'report-panel' });
    cover.append(node('h1', content.title), node('p', t(['資料查核至 2026-11-29', 'Research checked to 29 November 2026']), { class: 'report-meta' }));
    if (content.lead) prose(cover, content.lead);
    const nav = node('nav', null, { class: 'report-nav', 'aria-label': t(['章節導覽', 'Chapters']) });
    const chapters = node('ol');
    content.chapters.forEach((chapter, i) => {
      const entry = node('li');
      entry.append(link(chapter.title, '#' + sections[i]));
      chapters.append(entry);
    });
    nav.append(chapters);
    cover.append(nav);
    const panels = content.chapters.map((chapter, i) => {
      const section = node('section', null, { id: sections[i], class: 'report-panel' });
      const heading = node('div', null, { class: 'chapter-heading' });
      const share = link(t(['章節連結', 'Section link']), '#' + sections[i]);
      share.className = 'chapter-link';
      heading.append(node('h2', (i + 1) + '. ' + chapter.title), share);
      section.append(heading);
      // Q135 cards: chapter -> paragraph number -> () => [first, ...rest]. `first` becomes a card
      // holding that paragraph as its explanation (figure, then the sentences); each of `rest`
      // becomes a card of its own right after it. One finding per card (item 1).
      const cards = {
        0: {
          1: () => [modeCards(t)],
          2: () => [modeTripsChart(charts, t)],
          3: () => [busRoutesTable(t)]
        },
        1: {
          1: () => [populationChart(charts, t)],
          2: () => [jobsChart(charts, t)],
          4: () => [networkHistory(t), networkOverview(t)],
          6: () => [commuteChart(charts, t)],
          7: () => [tripsChart(charts, t)],
          8: () => [ridershipChart(charts, t)],
          9: () => [crowdingChart(charts, t)],
          11: () => [trainFrequencyTable(t)]
        },
        // Chapter 3: the M1 diagram goes with "what changed", N10 with the weekly trips (item 1).
        2: {
          2: () => [schematic(t, [0], ['M1：從 Eight Mile Plains 沿公車專用道進市中心', 'M1: from Eight Mile Plains along the busway into the city centre'])],
          3: () => [weeklyTripsChart(charts, t)],
          4: () => [comparisonChart(charts,
            t(['兩個五月，M1 走廊上車刷卡紀錄從 19.4 萬增至 38.3 萬筆', 'Card taps at boarding on the M1 corridor, two Mays: 194,000 to 383,000']), '',
            [['111 + 160 · 2025-05', 193986], ['M1 · 2026-05', 382655]],
            note(t, ['轉乘一次就多一筆紀錄，這不代表搭車的人加倍。', 'Each transfer adds another record, so this does not mean the number of people travelling doubled.'],
              ['只計 go card 和感應銀行卡。同期路網也有調整，也無法區分新乘客和原本乘客搭得更多。兩個月份都在 50 分票價常態化之後；上車紀錄也無法看出有多少人從開車改搭。〔C-04〕',
                'Go card and contactless bank cards only. The network changed at the same time, and the data cannot separate new passengers from existing passengers travelling more. Both months fall after 50-cent fares became permanent; boarding records also cannot show how many people switched from driving. [C-04]']))],
          6: () => [peakTable(t)],
          7: () => [comparisonChart(charts,
            t(['Garden City 直達市區的班次，從 149 班減為 93 班', 'Direct services from Garden City to the city fell from 149 to 93']), '',
            [[t(['2025-05-14 週三', 'Wed 14 May 2025']), 149], [t(['2026-10-21 週三', 'Wed 21 Oct 2026']), 93]],
            note(t, ['原本搭 160 的人，有些可能要到 Upper Mt Gravatt 轉搭 M1；沒有轉乘紀錄可以確認。', 'Some former 160 passengers may need to transfer to the M1 at Upper Mt Gravatt; there are no transfer records to confirm this.'],
              ['從 Garden City 車廠站牌（MacGregor St，兩個站牌）直達 Cultural Centre 的全天表定班次，2026 年只剩 150 路。〔C-22〕',
                'All-day scheduled direct services from the Garden City depot stops (MacGregor St, two stops) to Cultural Centre; in 2026 only route 150 remains. [C-22]']))],
          9: () => [hourlyChart(charts, t)]
        },
        // Chapter 4 pairs the project updates and outer-area analysis with their figures.
        3: {
          7: () => [crossRiverTable(t)],
          8: () => [loganTable(t)],
          14: () => [comparisonChart(charts,
            // Q137: the source sentence gives no year, so the title carries none.
            t(['舊方案模擬：陽光海岸當地的出行，兩種情境都近九成靠汽車', 'Earlier model: nearly nine in ten local Sunshine Coast trips were by car under either scenario']), '%',
            [[t(['沒有這條鐵路', 'Without the railway']), 87.7], [t(['有到 Maroochydore 的整條鐵路', 'With the full railway to Maroochydore']), 87.3]],
            note(t, ['模型模擬的是到 Maroochydore 的整條鐵路，現在的規劃已改，只能當參考。', 'The model simulated a full railway to Maroochydore; the plan has since changed, so these figures are for reference only.'],
              ['2024 年商業個案的需求模型；現在的規劃改為鐵路到 Birtinya，再接往機場的 Metro 式服務。比例是陽光海岸產生的旅次中，私人車輛（開車或搭車）佔的比例；原文這句沒寫年份，同段談的是 2046 年的整條鐵路。同一份商業個案說，大眾運輸分擔率只從 1.4% 升到 1.9%；推估到 2046 年，陽光海岸約 93% 的就業者在當地工作。〔C-23〕',
                'The demand model in the 2024 business case; the current plan has changed to rail to Birtinya followed by a Metro-style service to the airport. The share is private vehicles (as driver or passenger) among trips produced on the Sunshine Coast; the source sentence gives no year, and the same paragraph discusses the full railway in 2046. The same business case says the public transport mode share rises only from 1.4% to 1.9%, and that by 2046 about 93% of Sunshine Coast workers are projected to work locally. [C-23]']))]
        },
        // Chapter 5 (Q139): venues, Games demand, then the timeline with the bullets as its explanation.
        4: { 2: () => [venueMap.figure], 3: () => [gamesDemandChart(charts, t)], 6: () => [milestones(t)] },
        // Chapter 6 (Q133 item 2): funding table, then subsidy and fare revenue as separate units.
        5: {
          1: () => [finance(t, lang)],
          2: () => [moneyChart(charts, t, lang, ['昆士蘭州編列近 30 億澳幣補助大眾運輸營運（億澳幣）', 'Queensland budgets nearly A$3 billion for public transport operations (A$ million)'],
            [[['2025–26 估計實支', '2025–26 estimated actual'], '0053'], [['2026–27 預算', '2026–27 budget'], '0054']],
            ['由昆士蘭州政府編列，補助東南昆士蘭的公車、火車與渡輪營運。州的一般財源包括州稅、礦業公司因採礦繳的權利金，以及聯邦分配的商品及服務稅（GST）。預算有列補助總額，但沒有分列這筆補助由各項收入支應多少。〔C-11〕',
              'The Queensland Government budgets this contribution to bus, rail and ferry operating costs in South East Queensland. The state’s general revenue includes state taxes, mining royalties and its share of Commonwealth GST. The budget lists the total subsidy without a breakdown by revenue source. [C-11]'])],
          3: () => [moneyChart(charts, t, lang, ['50 分票價實施後，昆士蘭交通部門記錄的票價收入少了約七成（億澳幣）', 'Since 50-cent fares, departmental fare revenue has fallen by about 70% (A$ million)'],
            [['2023–24', '0044'], ['2024–25', '0045'], ['2025–26', '0076']],
            ['乘客每趟仍付 50 分，昆士蘭州則透過州預算支應低票價政策。州政府估計，自 2024–25 年起五年的收入減額合計約 15.22 億澳幣。這是政策估計，本圖是交通部門記錄的票價收入，上圖則是東南昆士蘭的一般營運補助。三者涵蓋範圍不同，公開資料無法用來核對州政府實際補了多少票收。〔C-11〕',
              'Passengers still pay 50 cents per trip, and Queensland supports the lower fare through the state budget. The state estimated a revenue reduction of about A$1.522 billion over five years from 2024–25. That is a policy estimate. This chart shows departmental fare revenue, while the chart above shows the general operating subsidy for South East Queensland. Their coverage differs, so the published figures do not show how much of the recorded fare decline the state reimbursed. [C-11]'])]
        },
        6: {}
      }[i] || {};
      // Cards without an explanation paragraph, placed after paragraph p (chapter 7's table
      // follows its lead-in, Q138).
      const after = {
        3: { 1: () => [railwayCard(t, map)], 3: () => [corridorTravelTimes(t)] },
        6: { 2: () => [projectTable(t)] }
      }[i] || {};
      const paragraphs = chapter.body.split('\n\n');
      if (paragraphs.length !== paragraphCounts[i]) {
        console.error('Chapter ' + (i + 1) + ' has ' + paragraphs.length + ' paragraphs; figure positions assume ' + paragraphCounts[i] + '.');
      }
      let subheadings = 0;
      const number = () => (i + 1) + '.' + (++subheadings) + ' ';
      paragraphs.forEach((paragraph, p) => {
        if (cards[p]) {
          const [first, ...rest] = cards[p]();
          section.append(card(t, first, [paragraph]), ...rest.map((element) => card(t, element)));
        } else prose(section, paragraph, number);
        if (after[p]) section.append(...after[p]().map((element) => card(t, element)));
      });
      return section;
    });
    report.replaceChildren(cover, ...panels, sources(t));
    charts.draw(true);
    redrawMap = () => { map.draw(); venueMap.draw(); };
    redrawMap();
    mapObserver = new ResizeObserver(redrawMap);
    for (const m of [map, venueMap]) {
      mapObserver.observe(m.figure);
      mapObserver.observe(m.figure.querySelector("canvas"));
    }
  }

  // Q134 item 3: paper cannot be clicked, so printing opens every collapsed note and
  // restores the reader's own open/closed state afterwards.
  let printOpened = [];
  window.addEventListener('beforeprint', () => {
    printOpened = [...document.querySelectorAll('details.card-more:not([open])')];
    printOpened.forEach((details) => { details.open = true; });
  });
  window.addEventListener('afterprint', () => {
    printOpened.forEach((details) => { details.open = false; });
    printOpened = [];
  });

  render(Site.getLang());
  Site.onLangChange(render);
  const onThemeChange = () => redrawMap();
  new MutationObserver(onThemeChange).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", onThemeChange);
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({ behavior: 'instant' });
}());
