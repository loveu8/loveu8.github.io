(() => {
  const stations = new Map(window.ROAD_COUNTS.map(row => [row[0], row]));
  // Keys come from explicit manuscript markers. Station IDs are checked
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

  // Match a named section, even when the comparison table is reordered.
  const projects = {
    'c3-2': [['Waraba','moreton'],['Dohles Rocks','bruce'],['Bracken Ridge','gateway'],['Carseldine','gympie']],
    'c4-2': [['Daisy Hill','m1'],['Pimpama','m9']],
    'c5-1': [['Jindalee.*Kenmore','northbound'],['Kenmore.*Jindalee','southbound']],
    'c6-3': [['Gateway',null],['Lindum','lindum']],
    'c7-1': [['Logan Motorway','logan'],['Park Ridge','park'],['Western Ipswich','bypass']],
    'c8-1': [['Centenary','northbound southbound'],['Bruce','bruce'],['Lindum','lindum'],
             ['M9','m9'],['Moreton','moreton'],['Gympie','gympie']]
  };
  const figures = {bruce:'bruce', gateway:'gateway', gympie:'gympie', m1:'beenleigh', m9:'beenleigh',
    northbound:'centenary', southbound:'centenary', lindum:'lindum', logan:'logan'};

  function legend(zh) {
    const box = document.createElement('div');
    box.className = 'section-legend';
    const title = document.createElement('strong');
    title.textContent = zh ? '工程卡線型代表工程進度' : 'Project card lines show work status';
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
    return box;
  }

  function zoomControls(report, zh) {
    report.querySelectorAll('.route-view').forEach(view => {
      const button = document.createElement('button');
      button.className = 'locate route-zoom-button';
      const title = view.getAttribute('aria-label');
      button.setAttribute('aria-label', (zh ? '放大地圖 ' : 'Enlarge map ') + title);
      const hint = document.createElement('span');
      hint.textContent = zh ? '放大 ⤢' : 'Enlarge ⤢';
      button.append(hint);
      button.onclick = () => {
        const dialog = document.createElement('dialog');
        dialog.className = 'road-zoom';
        dialog.setAttribute('aria-label', title);
        const bar = document.createElement('div');
        const close = document.createElement('button');
        close.className = 'locate';
        close.textContent = zh ? '關閉' : 'Close';
        close.onclick = () => dialog.close();
        const enlarged = view.cloneNode(true);

        const wrap = document.createElement('section');
        wrap.className = view.parentElement.className;
        wrap.classList.remove('south-layout');
        wrap.append(enlarged);
        bar.append(title, close);
        dialog.append(bar, wrap);
        dialog.addEventListener('close', () => dialog.remove(), {once:true});
        dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
        document.body.append(dialog);
        dialog.showModal();
      };
      if (view.parentElement.classList.contains('south-layout')) {
        const box = document.createElement('div');
        view.replaceWith(box);
        box.append(view, button);
      } else {
        view.after(button);
      }

    });
  }

  function drawProjects(table, rows, key, lang) {
    const zh = lang === 'zh-TW';
    const wrap = document.createElement('div');
    wrap.className = 'project-list';
    const guide = legend(zh);
    const notes = table.closest('.report-panel').querySelector('.chapter-notes');
    let refs = notes.querySelector('.project-refs');
    if (!refs) {
      refs = document.createElement('details');
      refs.className = 'project-refs';
      const summary = document.createElement('summary');
      summary.textContent = zh ? '工程來源' : 'Project sources';
      refs.append(summary);
      notes.append(refs);
    }
    const sections = projects[key];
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
      const matches = sections.filter(([pattern]) => new RegExp(pattern).test(fields[0].text));
      if (matches.length !== 1) throw new Error('Check project ' + fields[0].text);
      const parts = matches[0][1]?.split(' ') || [null];
      for (const project of parts) {
        const card = document.createElement('section');
        card.className = 'project-card';
        const body = document.createElement('div');
        const title = document.createElement('h4');
        const segments = project ? window.roadSections[project] : [];
        title.textContent = key === 'c8-1' ? fields[0].text : (segments[0]?.road || fields[0].text);
        body.append(title);
        let previousPart;
        for (const part of segments) {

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
            const prefix = index ? ' → ' : '';
            const displayName = name.endsWith(' / ' + part.road) ? name.split(' / ')[0] : name;
            line.append(link(prefix + displayName, google(name.replace(/[()]/g, '') + ', QLD, Australia')));
          }
          segment.append(status);
          if (line.childElementCount) segment.append(line);
          body.append(segment);
          refs.append(document.createElement('br'), link(part.road + ' · ' + part.claim, part.url));
        }
        if (figures[project]) {
          const jump = document.createElement('a');
          jump.href = '#map-' + figures[project];
          jump.textContent = zh ? '查看路段圖' : 'See section map';
          body.append(jump);
        }
        if (!project) {
          const place = areas[key][0];
          body.append(link(zh ? '看周邊地圖' : 'View area', google(place + ', QLD, Australia')));
        }
        if (key === 'c3-2' && project === 'moreton') title.textContent += ' · ' + fields[0].text;
        // The comparison table retains the full wording, including overlapping status fields.
        const repeatsStatus = (key === 'c3-2' && ['bruce','gateway'].includes(project)) ||
          (key === 'c8-1' && ['bruce','lindum','moreton','gympie'].includes(project));
        const facts = fields.slice(repeatsStatus ? 2 : 1);
        if (key === 'c8-1' && project === 'southbound') facts.pop();
        for (const field of facts) {
          const p = document.createElement('p');
          const label = document.createElement('b');
          label.textContent = field.label;
          p.append(label, field.text);
          body.append(p);
        }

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
      show(previous[index++] ?? !row.closest('details'));
      button.onclick = () => show(panel.hidden);
    }

    zoomControls(report, lang !== 'en');
    report.querySelectorAll('table[data-table]').forEach(table => {
      const key = table.dataset.table;
      const rows = [...table.tBodies[0].rows];
      if (projects[key] && projects[key].length !== rows.length) throw new Error('Check sections ' + key);
      if (projects[key]) return drawProjects(table, rows, key, lang);
      const networkTotals = key === 'network';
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
