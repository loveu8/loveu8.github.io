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
  const lindum = 'Lindum Station, Wynnum West';
  const dohles = 'Dohles Rocks Road, Murrumba Downs';
  const areas = {
    'c1-1': ['Caboolture', 'Beenleigh', 'Ipswich', 'Brisbane Airport', 'Springfield'],
    'c3-2': ['Caboolture West', dohles, 'Pine River Bridge, Bald Hills', north],
    'c3-3': [north, north, 'Gateway Motorway, Bracken Ridge'],
    'c4-2': ['Pacific Motorway, Daisy Hill', 'Pimpama'],
    'c4-3': [river, river, river],
    'c4-4': ['Coomera', 'Pimpama', river],
    'c5-1': [bridge, bridge],
    'c5-2': [bridge, bridge],
    'c5-3': ['Ipswich', 'Logan City', 'Moreton Bay Region', 'Brisbane', 'Redland City'],
    'c6-2': [port, port],
    'c6-3': ['Port of Brisbane Motorway, Murarrie', lindum],
    'c7-1': ['Logan Motorway, Heathwood', 'Park Ridge', 'Ipswich'],
    'c8-1': [bridge, dohles, lindum, 'Pimpama', 'Narangba', north],
    'c8-3': ['Wynnum Road, Murarrie', 'Loganlea'],
    'c8-4': ['Gateway Bridge, Murarrie', 'Loganlea', 'Paradise Road, Heathwood'],
    access: ['Victoria Park, Brisbane', 'Sleeman Sports Complex', 'Birkdale', 'Queensland Tennis Centre', 'Logan Central', 'Petrie'],
    'c9-3': [north, 'Gateway Motorway, Bracken Ridge', 'Pacific Motorway, Coomera'],
    'c9-4': [dohles, 'Pimpama', bridge, port, 'Logan Motorway, Heathwood']
  };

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

  window.addRoadLocations = (report, lang) => {
    const tr = (zh, en) => lang === 'en' ? en : zh;
    let active;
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
      toggle(false);
      info.append(button);
      row.cells[0].append(info);
      button.onclick = () => {
        const closing = button.getAttribute('aria-expanded') === 'true';
        if (active) active();
        if (closing) return;
        toggle(true);
        const panel = document.createElement('tr');
        panel.className = 'site-map';
        const cell = panel.insertCell();
        cell.colSpan = row.cells.length;
        const frame = document.createElement('iframe');
        frame.title = road + ' · ' + location;
        const bbox = [lon - .014, lat - .008, lon + .014, lat + .008];
        frame.src = 'https://www.openstreetmap.org/export/embed.html?layer=mapnik&bbox=' +
          bbox.join(',') + '&marker=' + lat + ',' + lon;
        const local = 'roads-map.html?lang=' + lang + '&site=' + id + '#map';
        cell.append(tr('測站 ', 'Count site ') + id + ' · ' + location, frame,
          link(tr('全區示意圖', 'Regional map'), local), ' · ',
          link('Google Maps', google(lat + ',' + lon)),
          document.createElement('br'),
          tr('圖釘是測站位置。街道圖需連網。', 'The pin marks the count site. Street map requires internet.'));
        row.after(panel);
        active = () => { panel.remove(); toggle(false); active = null; };
        button.scrollIntoView({block: 'start'});
      };
    }

    report.querySelectorAll('table').forEach(table => {
      const key = table.closest('article')?.id || 'lead';
      const rows = [...table.tBodies[0].rows];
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
