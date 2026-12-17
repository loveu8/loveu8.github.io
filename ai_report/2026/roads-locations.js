(() => {
  const stations = new Map(window.ROAD_COUNTS.map(row => [row[0], row]));
  // Keys follow chapter and observation anchors. Station IDs are checked
  // against the published 2025 count in each row before adding any pin.
  const opening = ['135970', '135995', '135799', '136193'];
  const counts = {
    lead: opening,
    'c2-1': opening,
    'c6-1': ['136260', '160580', '162122'],
    'c7-2': ['140035', '136411'],
    'c9-1': ['136070', '135769', '131679', '140043', '136224', '135987']
  };
  // Place searches give context only, never a proposed alignment.
  const north = 'Gympie Road, Carseldine';
  const river = 'Coomera River, Coomera';
  const bridge = 'Centenary Bridge, Jindalee';
  const port = 'Port of Brisbane';
  const dohles = 'Dohles Rocks Road, Murrumba Downs';
  const areas = {
    'c1-1': ['Caboolture', 'Beenleigh', 'Ipswich', 'Brisbane Airport', 'Springfield'],
    'c3-3': [north, north, 'Gateway Motorway, Bracken Ridge'],
    'c4-3': [river, river, river],
    'c4-4': ['Coomera', 'Pimpama', river],
    'c5-2': [bridge, bridge],
    'c5-3': ['Ipswich', 'Logan City', 'Moreton Bay Region', 'Brisbane', 'Redland City'],
    'c6-2': [port, port],
    'c6-3': ['Port of Brisbane Motorway, Murarrie'],
    'c8-3': ['Wynnum Road, Murarrie', 'Loganlea'],
    'c8-4': ['Gateway Bridge, Murarrie', 'Loganlea', 'Paradise Road, Heathwood'],
    access: ['Victoria Park, Brisbane', 'Sleeman Sports Complex', 'Birkdale', 'Queensland Tennis Centre', 'Logan Central', 'Petrie'],
    'c9-3': [north, 'Gateway Motorway, Bracken Ridge', 'Pacific Motorway, Coomera'],
    'c9-4': [dohles, 'Pimpama', bridge, port, 'Logan Motorway, Heathwood']
  };

  // Section keys follow report rows. A point identifies a site, not a corridor.
  const projects = {
    'c3-2': ['moreton', 'bruce', 'gateway', 'gympie'],
    'c4-2': ['m1', 'm9'],
    'c5-1': ['northbound', 'southbound'],
    'c6-3': [null, 'lindum'],
    'c7-1': ['logan', 'park', 'bypass'],
    'c8-1': ['northbound southbound', 'bruce', 'lindum', 'm9', 'moreton', 'gympie']
  };

  function legend(zh) {
    const box = document.createElement('div');
    box.className = 'section-legend';
    const title = document.createElement('strong');
    title.textContent = zh ? '工程進度圖例' : 'Project status key';
    box.append(title);
    const labels = {
      open: ['綠實線 · 已通車或工項完成', 'Green solid · open or work completed'],
      work: ['橙實線 · 前期工程或施工中', 'Orange solid · early works or construction'],
      plan: ['藍虛線 · 規劃、設計或預留', 'Blue dashes · planned, in design or protected'],
      contract: ['藍點線 · 已簽約', 'Blue dots · contract awarded']
    };
    for (const [state, words] of Object.entries(labels)) {
      const entry = document.createElement('span');
      entry.className = state;
      entry.textContent = words[zh ? 0 : 1];
      box.append(entry);
    }
    const note = document.createElement('small');
    note.textContent = zh ? '只看 A、B 間的粗線判讀工程進度。底圖紅線是道路，沒有表示塞車或封路。' :
      'Read the bold A–B overlay for project status. Red roads on the base map do not indicate traffic or closures.';
    box.append(note);
    return box;
  }

  function sectionMap(key, part, zh) {
    const bridge = key === 'northbound' || key === 'southbound';
    const id = key === 'northbound' ? 'bridge' : key;
    const map = window.sectionMaps[id];
    if (!map || !part.end || part !== window.roadSections[key][0]) return null;
    const figure = document.createElement('figure');
    figure.className = 'section-map';
    const {width, height, points} = map;
    const path = points;
    const ns = 'http://www.w3.org/2000/svg';
    function svgNode(tag, attrs) {
      const node = document.createElementNS(ns, tag);
      for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
      return node;
    }
    const svg = svgNode('svg', {viewBox: [0,0,width,height].join(' '), role:'img',
      'aria-label': part.road + ' · A ' + part.start + ' · B ' + part.end});
    svg.append(svgNode('image', {width, height, href:'roads-basemaps/' + map.image + '.jpg'}));
    for (const cls of ['outline','alignment']) {
      svg.append(svgNode('polyline', {points:path.join(' '), class:cls}));
    }
    for (const [name,[x,y]] of [['A',path[0]],['B',path[path.length-1]]]) {
      const label = svgNode('text',{x,y:y+12,'text-anchor':'middle'});
      label.textContent = name;
      svg.append(svgNode('circle',{cx:x,cy:y,r:27}),label);
      const inward = x < width / 2 ? 1 : -1;
      const place = svgNode('text', {class:'map-place', x:x+inward*38, y:y+10,
        'text-anchor':inward === 1 ? 'start' : 'end'});
      place.textContent = (name === 'A' ? part.start : part.end).split(' / ')[0];
      const limit = Math.min(310, (inward === 1 ? width-x : x)-55);
      if (place.textContent.length * 18 > limit) {
        place.setAttribute('textLength', limit);
        place.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      svg.append(place);
    }
    const caption = document.createElement('figcaption');
    caption.textContent = bridge ?
      (zh ? 'A 到 B 為過河方向，線條僅示橋位與引道。' : 'A to B shows the crossing direction. Bridge and approaches are approximate.') :
      (zh ? '色線沿既有道路標示，施工範圍請查工程資料。' :
        'Colour follows the existing road. See project details for work limits.');
    if (key === 'gateway') caption.prepend(zh ? 'B 在 Pine River 南側引道。' : 'B is on the southern approach to Pine River. ');
    figure.append(svg, caption);
    return figure;
  }


  function addCredits(refs) {
    refs.append(document.createElement('br'), '© State of Queensland · ',
      link('QTopo', 'https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Basemaps/QldMap_Topo/MapServer'),
      ' · ', link('TMR', 'https://www.data.qld.gov.au/dataset/state-controlled-roads-queensland'),
      ' · ', link('CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/au/'));
  }

  function showMap(figure, part, zh) {
    const dialog = document.createElement('dialog');
    dialog.className = 'road-zoom ' + part.state;
    const bar = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = part.road + ' · ' + (zh ? part.zh : part.en);
    dialog.setAttribute('aria-label', title.textContent);
    const close = document.createElement('button');
    close.className = 'locate';
    close.textContent = zh ? '關閉' : 'Close';
    close.onclick = () => dialog.close();
    bar.append(title, close);
    const full = figure.cloneNode(true);
    full.querySelector('button').remove();
    dialog.append(bar, full);
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
    document.body.append(dialog);
    dialog.showModal();
  }

  function drawProjects(table, rows, key, lang) {
    const zh = lang === 'zh-TW';
    const wrap = document.createElement('div');
    wrap.className = 'project-list';
    const guide = legend(zh);
    const sections = projects[key];
    if (!sections.some(k => k && (window.sectionMaps[k] || k.includes('northbound')))) {
      guide.querySelector('small').remove();
    }
    const compare = document.createElement('button');
    compare.className = 'locate compare';
    function toggle(open) {
      table.hidden = !open;
      compare.setAttribute('aria-expanded', String(open));
      compare.textContent = open ? (zh ? '收合比較表' : 'Hide comparison') :
        (zh ? '查看比較表' : 'Compare projects');
    }
    toggle(false);
    compare.onclick = () => toggle(table.hidden);
    table.classList.add('project-table');
    table.before(guide, compare);
    table.after(wrap);

    rows.forEach((row, i) => {
      const fields = Array.from(row.cells, cell => {
        const copy = cell.cloneNode(true);
        const header = copy.querySelector('.cell-label');
        header.remove();
        return {label:header.textContent, text:copy.textContent.trim()};
      });
      const parts = sections[i]?.split(' ') || [null];
      for (const project of parts) {
        const card = document.createElement('section');
        card.className = 'project-card';
        const body = document.createElement('div');
        const title = document.createElement('h4');
        const segments = project ? window.roadSections[project] : [];
        title.textContent = key === 'c8-1' ? fields[0].text : (segments[0]?.road || fields[0].text);
        const date = document.createElement('div');
        date.className = 'section-date';
        date.textContent = zh ? '截至 2026 年 12 月 14 日' : 'As at 14 December 2026';
        body.append(date, title);
        const refs = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = zh ? '資料來源' : 'Sources';
        refs.append(summary);
        let previousPart;
        for (const part of segments) {
          const map = sectionMap(project, part, zh);
          const segment = document.createElement('div');
          segment.className = 'road-part ' + part.state;
          const status = document.createElement('strong');
          status.textContent = (part.road === segments[0].road ? '' : part.road.replace(/ · [12]$/, '') + ' · ') +
            (zh ? part.zh : part.en);
          const line = document.createElement('div');
          line.className = 'endpoints';
          const repeatsStart = previousPart?.start === part.start &&
            (!part.end || previousPart.end === part.end);
          previousPart = part;
          for (const [index, name] of [part.start, part.end].entries()) {
            if (!name || repeatsStart) continue;
            const prefix = map ? (index ? 'B · ' : 'A · ') : (index ? ' → ' : '');
            const displayName = name.endsWith(' / ' + part.road) ? name.split(' / ')[0] : name;
            line.append(link(prefix + displayName, google(name.replace(/[()]/g, '') + ', QLD, Australia')));
          }
          segment.append(status);
          if (line.childElementCount) segment.append(line);
          body.append(segment);
          refs.append(document.createElement('br'), link(part.road + ' · ' + part.claim, part.url));
          if (map) {
            card.classList.add('mapped', part.state);
            card.append(map);
            addCredits(refs);
            const zoom = document.createElement('button');
            zoom.className = 'map-expand';
            zoom.setAttribute('aria-label', (zh ? '放大地圖 ' : 'Enlarge map ') + part.road);
            const hint = document.createElement('span');
            zoom.append(hint);
            hint.textContent = zh ? '放大地圖 ⤢' : 'Enlarge ⤢';
            zoom.onclick = () => showMap(map, part, zh);
            map.append(zoom);
          }
        }
        if (!project) {
          const place = areas[key][i];
          body.append(link(zh ? '看周邊地圖' : 'View area', google(place + ', QLD, Australia')));
        }
        if (key === 'c3-2' && i === 0) title.textContent += ' · ' + fields[0].text;
        // The comparison table retains the full wording, including overlapping status fields.
        const repeatsStatus = (key === 'c3-2' && [1, 2].includes(i)) ||
          (key === 'c8-1' && [1, 2, 4, 5].includes(i));
        const facts = fields.slice(repeatsStatus ? 2 : 1);
        if (key === 'c8-1' && project === 'southbound') facts.pop();
        for (const field of facts) {
          const p = document.createElement('p');
          const label = document.createElement('b');
          label.textContent = field.label;
          p.append(label, field.text);
          body.append(p);
        }
        if (project) body.append(refs);
        card.prepend(body);
        wrap.append(card);
      }
    });
  }

  function link(label, url) {
    const a = document.createElement('a');
    a.textContent = label + ' ↗';
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }

  function google(query) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  }

  window.addRoadLocations = (report, lang, previous) => {
    const tr = (zh, en) => lang === 'en' ? en : zh;
    let index = 0;
    function addStation(row, site) {
      const [id, road, location, lon, lat, daily] = site;
      if (!row.textContent.includes(daily.toLocaleString('en-US'))) {
        throw new Error('Check traffic count for ' + id);
      }
      const x = (lon - 153.025) * 98.7;
      const y = (lat + 27.47) * 111.2;
      const bearing = Math.round(Math.atan2(x, y) * 4 / Math.PI + 8) % 8;
      const dir = tr(['北','東北','東','東南','南','西南','西','西北'],
        ['N','NE','E','SE','S','SW','W','NW'])[bearing];
      const km = Math.round(Math.hypot(x, y));
      const info = document.createElement('div');
      info.className = 'road-location';
      info.textContent = tr('市中心往' + dir + '，直線約 ' + km + ' 公里',
        '~' + km + ' km ' + dir + ' of Brisbane CBD (straight line)');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'locate';
      function toggle(open) {
        button.setAttribute('aria-expanded', String(open));
        button.textContent = open ? tr('收起地圖', 'Hide map') : tr('查看測站位置', 'Locate count site');
        button.setAttribute('aria-label', button.textContent + ' · ' + location + ' · ' + id);
      }
      info.append(button);
      row.cells[0].append(info);
      const panel = document.createElement('tr');
      panel.className = 'site-map';
      const cell = panel.insertCell();
      cell.colSpan = row.cells.length;
      const frame = document.createElement('iframe');
      frame.loading = 'lazy';
      frame.title = road + ' · ' + location;
      const bbox = [lon - .014, lat - .008, lon + .014, lat + .008];
      frame.src = 'https://www.openstreetmap.org/export/embed.html?layer=mapnik&bbox=' +
        bbox.join(',') + '&marker=' + lat + ',' + lon;
      const local = 'roads-map.html?lang=' + lang + '&site=' + id + '#map';
      cell.append(tr('測站 ', 'Count site ') + id + ' · ' + location, frame,
        link(tr('全區示意圖', 'Regional map'), local), ' · ',
        link('Google Maps', google(lat + ',' + lon)),
        document.createElement('br'),
        tr('圖釘只標示測站，車流量只代表該點。街道圖需連網。', 'Counts apply only at the pin. Street map requires internet.'));
      row.after(panel);
      function show(visible) {
        panel.hidden = !visible;
        toggle(visible);
      }
      show(previous[index++] ?? true);
      button.onclick = () => show(panel.hidden);
    }

    report.querySelectorAll('table').forEach(table => {
      const key = table.closest('article')?.id || 'lead';
      const rows = [...table.tBodies[0].rows];
      if (projects[key] && projects[key].length !== rows.length) throw new Error('Check sections ' + key);
      if (projects[key]) return drawProjects(table, rows, key, lang);
      const networkTotals = key === 'c7-2' && table !== table.closest('article').querySelector('table');
      const places = networkTotals ? ['Logan Motorway', 'Gateway Motorway'] : areas[key];
      rows.forEach((row, i) => {
        if (!networkTotals && counts[key]) addStation(row, stations.get(counts[key][i]));
        if (places?.[i]) {
          const place = places[i];
          const a = link(tr('看周邊地圖', 'View area') + ' · ' + place, google(place + ', QLD, Australia'));
          a.className = 'area-map';
          row.cells[0].append(a);
        }
      });
    });
  };
})();
