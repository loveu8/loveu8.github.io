(() => {
const $=id=>document.getElementById(id);
const towns=[
 ['Brisbane CBD',153.025,27.47,'Brisbane',-1],
 ['Caboolture',152.95,27.085,'Moreton Bay',1],
 ['Morayfield',152.95,27.106,'Moreton Bay',1],
 ['Narangba',152.96,27.2,'Moreton Bay',-1],
 ['North Lakes',153.015,27.24,'Moreton Bay',1],
 ['Strathpine',152.99,27.305,'Moreton Bay',-1],
 ['Brisbane Airport',153.12,27.39,'Brisbane',1],
 ['Cleveland',153.265,27.525,'Redland',1],
 ['Ipswich',152.76,27.615,'Ipswich',-1],
 ['Rosewood',152.59,27.64,'Ipswich',-1],
 ['Redbank Plains',152.86,27.645,'Ipswich',1],
 ['Springfield',152.92,27.68,'Ipswich',-1],
 ['Ripley',152.8,27.72,'Ipswich',-1],
 ['Logan Central',153.105,27.64,'Logan',1],
 ['Park Ridge',153.04,27.705,'Logan',1],
 ['Beenleigh',153.2,27.716,'Logan',1],
 ['Flagstone',152.95,27.81,'Logan',-1],
 ['Jimboomba',153.025,27.83,'Logan',1],
 ['Yarrabilba',153.11,27.82,'Logan',1],
 ['Coomera',153.32,27.87,'Gold Coast',1],
 ['Waraba',152.865,27.085,'Moreton Bay',-1]
];
const growth={Brisbane:36.6,Ipswich:105.7,Logan:90.2,'Moreton Bay':63.6,Redland:30.8};
const districts={
 Waraba:['Waraba (Caboolture West)','規劃約 30,000 戶，供約 70,000 人居住。','Around 30,000 homes for about 70,000 people.','位於 Caboolture 西側，是未來 Moreton Motorway 規劃服務的發展區。','West of Caboolture, this growth area is among those the future Moreton Motorway aims to serve.','https://www.moretonbay.qld.gov.au/Services/Building-Development/Planning-Schemes/Waraba-PDA','https://www.tmr.qld.gov.au/projects/north-brisbane-bruce-highway-western-alternative-planning'],
 Morayfield:['Morayfield South','市府預計未來數十年可容納最多 26,000 人。','Council projects up to 26,000 residents over the coming decades.','地圖標的是 Morayfield，預測只涵蓋南側發展區。西側是規劃走廊，東側是現有 Bruce Highway。','The pin marks Morayfield. The projection covers only the southern growth area. The future corridor lies west and the Bruce Highway east.','https://www.moretonbay.qld.gov.au/News/Media/Morayfield-South-ready-to-accommodate-future-growth','https://www.tmr.qld.gov.au/projects/north-brisbane-bruce-highway-western-alternative-planning'],
 Narangba:['Narangba','這裡是走廊規劃的分界。','This is the boundary between planning stages.','往北至 Elimbah 已保護超過 30 公里的走廊。往南至 Bald Hills 的第 3 段仍在規劃。虛線只畫北段，尚未通車。','Over 30 km north to Elimbah is protected. Stage 3 south to Bald Hills remains in planning. The dashed northern section is not open to traffic.','https://www.yoursay-projects.tmr.qld.gov.au/bhwa/planning%20stages','https://www.tmr.qld.gov.au/projects/north-brisbane-bruce-highway-western-alternative-planning'],
 Ripley:['Ripley Valley','可能容納 48,750 戶、131,000 人。','Potential for 48,750 homes and 131,000 people.','Ripley Road 第一期協議涵蓋 Cunningham Highway 至 Monterea Road，規劃拓寬為四線道。','The Stage 1 agreement covers widening Ripley Road from Cunningham Highway to Monterea Road to four lanes.','https://www.edq.qld.gov.au/projects/ripley-valley/','https://statements.qld.gov.au/statements/100858'],
 Flagstone:['Greater Flagstone','約 51,500 戶、最多 138,000 人。','About 51,500 homes and up to 138,000 people.','往北看 Teviot Road。市府預期新住宅與商業發展會增加這條路的車流。','Look north to Teviot Road. Council expects housing and business growth to increase traffic.','https://www.edq.qld.gov.au/projects/greater-flagstone/','https://www.logan.qld.gov.au/roads-transport-and-infrastructure/road-upgrades/road-upgrade-projects/Teviot-Road-Upgrade'],
 Yarrabilba:['Yarrabilba','最多 20,000 戶、50,000 人。','Up to 20,000 homes and 50,000 people.','往 Logan Village 的 Waterford–Tamborine Road 路口改善工程於 2018 年 9 月完成。','The Waterford–Tamborine Road intersection project towards Logan Village was completed in September 2018.','https://www.edq.qld.gov.au/projects/yarrabilba/','https://www.tmr.qld.gov.au/-/media/aboutus/corpinfo/publications/Annual-report/2018_19/TMR-2018-19-Annual-Report.pdf#page=109']
};
const roads=[
 ['Bruce Hwy',425,53,'153.00 27.04 152.99 27.16 153.02 27.27 153.01 27.32'],
 ['Gateway',508,389,'153.01 27.32 153.09 27.37 153.11 27.46 153.11 27.54 153.1 27.58'],
 ['Pacific M1',599,639,'153.025 27.47 153.05 27.53 153.1 27.58 153.19 27.69 153.25 27.77 153.31 27.87'],
 ['Ipswich Mwy',190,447,'153.01 27.55 152.96 27.58 152.84 27.6 152.81 27.59'],
 ['Centenary',312,435,'152.98 27.49 152.96 27.54 152.95 27.61 152.91 27.68 152.76 27.66'],
 ['Logan Mwy',458,560,'152.91 27.61 152.97 27.65 153.05 27.67 153.19 27.69'],
 ['Moreton',202,160,'152.955 27.015 152.91 27.09 152.93 27.20',1],
 ['Western Ipswich',24,372,'152.63 27.57 152.66 27.61 152.68 27.67',1],
 ['Moggill',260,360,'152.96 27.52 152.87 27.53 152.77 27.58',1]
];
const xy=(x,y)=>[(x-152.38)*665,(y-26.94)*750];
const el=(tag,attrs,parent=$('map'),label)=>{
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
 if(label)node.textContent=label;
 parent.append(node);return node;
};
const borders=Object.entries(window.BRISBANE_LGA_BOUNDARIES).map(([name,polys])=>{
 const d=polys.flatMap(poly=>poly.map(ring=>'M'+ring.map(([x,y])=>xy(x,-y).join(',')).join('L')+'Z')).join('');
 return [name,el('path',{d,stroke:'var(--color-border)','fill-rule':'evenodd'})];
});
const routeGroup=el('g',{});
let zoom=1, selected=0;
// Approximate clusters from report-brisbane.js, limited to the five study LGAs.
const venues=[
 ['Victoria Park',153.022,27.455,'布里斯本體育場、國家水上中心','Brisbane Stadium and National Aquatic Centre',-25,-26],
 ['Chandler / Belmont',153.150,27.508,'Chandler 運動園區、Belmont 射擊中心','Chandler Sports Precinct and Belmont shooting centre',-8,32],
 ['Birkdale',153.213,27.497,'Redland 激流中心','Redland Whitewater Centre',26,-20],
 ['Tennyson',153.004,27.524,'昆士蘭網球中心','Queensland Tennis Centre',-28,18],
 ['Logan Central',153.110,27.640,'Logan 室內運動中心','Logan Indoor Sports Centre',-30,-12],
 ['Petrie',152.980,27.268,'Moreton Bay 室內運動中心','Moreton Bay Indoor Sports Centre',-28,-20]
];
const access=[
 [
  "從 Exhibition 站步行到主場館。評估提出新步道銜接車站和 Brisbane Metro。觀眾停車待確認。",
  "Victoria Park option: pedestrian access from Exhibition and links to Brisbane Metro."
 ],
 [
  "Chandler 園區可從 Tilley Road 或 Old Cleveland Road 進入，設有停車位。評估指出 Tilley Road 車流與 Old Cleveland Road 接駁車需要協調。2024 年方案提出在 Chandler 園內轉車往 Belmont。Belmont 平日正門是 Old Cleveland Road 上的 Memorial Gate，賽時入口待確認。",
  "Sleeman has parking and entrances on Tilley and Old Cleveland roads. Chandler: coordinate Tilley Road traffic with Old Cleveland Road shuttle operations. The 2024 plan proposes a transfer inside Chandler for Belmont. Belmont’s usual main entrance is Memorial Gate on Old Cleveland Road. Games access remains unconfirmed."
 ],
 [
  "先看 Birkdale 火車站和 Carindale 轉運站。評估提出在 Birkdale 站停車轉乘，並利用 Carindale 轉運。車位與班次待確認。",
  "Redland: Birkdale station park and ride and Carindale transit hub identified as needs."
 ],
 [
  "網球中心一年中大部分時間都可從 King Arthur Terrace 進場免費停車，大型活動期間停車場不開放。評估提出從 Corinda 站和 Rocklea 停車轉乘點接駁，並改善 Yeerongpilly 站到球場的通行能力。",
  "Free parking off King Arthur Terrace most of the year, closed during major events. Tennis: Corinda and Rocklea shuttles and improvements between Yeerongpilly station and venue."
 ],
 [
  "2024 年方案估計從 Woodridge 站步行至新館約 750 公尺。2025 年評估提出增加車站可容納的旅客人數，並從 Browns Plains、Daisy Hill 停車轉乘，另以 Darra 站為轉運點。",
  "Logan: about 750 m on foot from Woodridge station (2024 plan). The 2025 review calls for more Woodridge capacity, Browns Plains and Daisy Hill park and ride, Darra rail hub."
 ],
 [
  "從 Petrie 站前往室內運動中心。評估提出安排接駁車，方便旅客在車站停車後轉乘。場館旁能否停車仍待確認。",
  "Moreton Bay: link shuttles with Petrie station park and ride."
 ]
];
const layers=[true,false,false,false,location.hash==='#venues'];
let venue=-1;
const counts=el('g',{});
const places=el('g',{}), highlighted=el('g',{});
let station=0,focusSite=false;
const data=window.ROAD_COUNTS;
const requestedSite=new URLSearchParams(location.search).get('site');
const siteIndex=data.findIndex(row=>row[0]===requestedSite);
if(siteIndex>=0){
 station=siteIndex;
 layers[3]=focusSite=true;
 zoom=2;
}
const pins=el('g',{});
function nearest(i){
 const [,x,y]=venues[i];
 const distance=r=>Math.hypot((r[3]-x)*98.7,(r[4]+y)*111.2);
 const row=data.reduce((a,b)=>distance(a)<distance(b)?a:b);
 return [data.indexOf(row),distance(row).toFixed(1)];
}
function chooseVenue(i){
 venue=i;
 if(i>=0){
  station=nearest(i)[0];
  focusSite=false;
  zoom=2;
  layers[3]=true;
  $('layers').querySelectorAll('input')[3].checked=true;
 }else zoom=1;
 draw();
}
function drawVenues(){
 pins.replaceChildren();
 $('venues').hidden=!layers[4];
 if(!layers[4])return;
 $('venue').value=venue;
 $('venueLabel').textContent=tr('奧運場館區（示意）','Games venue areas (approx.)');
 $('transit').textContent=tr('大眾運輸篇第 5 章','Transit report, chapter 5');
 let note=tr('選擇編號，查看六個場館區附近的測站。','Select a number to see a nearby traffic count.');
 if(venue>=0){
  const [i,km]=nearest(venue), [id,road,,, ,daily]=data[i];
  const v=venues[venue];
  note=tr(v[3],v[4])+' · '+road+' ('+id+') · '+tr('距示意點約 '+km+' 公里，2025 年雙向日均 '+daily.toLocaleString('en-US')+' 輛次。','About '+km+' km from marker, '+daily.toLocaleString('en-US')+' vehicles/day in 2025, both ways. ');
 }
 $('venueNote').textContent=note+tr(' 以直線距離從 289 站選最近一站。數字不代表賽日車流，連線只標位置。',' Nearest of 289 sites by straight-line distance. Counts do not predict Games traffic. Lines are pointers only.');
 $('accessLink').href='roads-report.html?lang='+Site.getLang()+'#access';
 $('accessLink').textContent=tr('看六區停車與接駁比較（中文）','Parking and connections');
 $('venueAccess').hidden=venue<0;
 if(venue>=0)$('venueAccess').textContent=tr('日常指引與 2024–25 年規劃（賽時安排待確認） · ','Visitor guidance and 2024–25 plans (Games arrangements unconfirmed) · ')+tr(...access[venue]);
 venues.forEach(([name,x,y,zh,en,dx,dy],i)=>{
  const [a,b]=xy(x,y);
  const g=el('g',{class:'venue-pin',transform:'translate('+a+' '+b+') scale('+1/Math.sqrt(zoom)+')'},pins);
  el('title',{},g,name+' · '+tr(zh,en));
  el('line',{x2:dx,y2:dy,stroke:'var(--color-violet)','stroke-width':2},g);
  el('circle',{r:4,fill:'var(--color-violet)'},g);
  el('circle',{cx:dx,cy:dy,r:15,fill:i===venue?'var(--color-violet)':'var(--color-surface)',stroke:'var(--color-violet)','stroke-width':3},g);
  el('text',{x:dx,y:dy,'text-anchor':'middle','dominant-baseline':'central',class:i===venue?'picked':''},g,String(i+1));
  g.onclick=()=>chooseVenue(i);
 });
}
function listSites(){
 const ids=data.map((_,i)=>i);
 if($('sortTraffic').selectedIndex===1)ids.sort((a,b)=>(data[b][6]??-Infinity)-(data[a][6]??-Infinity));
 $('station').replaceChildren(...ids.map(i=>{
  const [id,road,,,,daily,rate]=data[i];
  const n=$('sortTraffic').selectedIndex===1?(rate===null?'—':rate+'%'):daily.toLocaleString('en-US');
  return new Option(n+' · '+road+' · '+id,i);
 }));
 $('station').value=station;
}
function chooseSite(i){
 venue=-1;station=i;focusSite=true;zoom=Math.max(zoom,2);draw();
}
function drawCounts(){
 counts.replaceChildren();
 highlighted.replaceChildren();
 $('traffic').hidden=!layers[3];
 if(!layers[3])return;
 $('station').value=station;
 const [id,road,location,,,daily,rate]=data[station];
 const label=document.createElement('strong');
 label.textContent=daily.toLocaleString('en-US')+tr(' 輛／日',' vehicles/day');
 $('reading').replaceChildren(label,road+' · '+id,document.createElement('br'),location,document.createElement('br'),
 tr('年增率 ','Annual change ')+(rate===null?'—':(rate>0?'+':'')+rate+'%'),document.createElement('br'),
 tr('2025 年雙向年平均日車流。圓越大，車流越多。紅點是所選測站。缺值以 — 表示。','2025 two-way annual average daily traffic. Larger circles mean more traffic. Red marks the selection. Dash means unavailable.'));
 for(const i of [...Array.from(data.keys()).filter(j=>j!==station),station]){
  const [code,name,,lon,lat,n]=data[i], [cx,cy]=xy(lon,-lat);
  const dot=el('circle',{cx,cy,r:(i===station?13:Math.max(3,11*Math.sqrt(n/180000)))/Math.sqrt(zoom),class:i===station?'count chosen':'count'},i===station?highlighted:counts);
  el('title',{},dot,name+' · '+code+' · '+n);
  dot.onclick=()=>chooseSite(i);
 }
}
const tr=(zh,en)=>Site.getLang()==='en'?en:zh;
function draw(){
 const [name,x,y,area]=towns[selected], [cx,cy]=layers[3]&&focusSite?xy(data[station][3],-data[station][4]):venue>=0?xy(venues[venue][1],venues[venue][2]):xy(x,y);
 drawCounts();drawVenues();
 const w=800/zoom,h=820/zoom;
 $('map').setAttribute('viewBox',[Math.max(0,Math.min(800-w,cx-w/2)),Math.max(0,Math.min(820-h,cy-h/2)),w,h].join(' '));
 for(const [id,path] of borders){
  const key=Object.keys(growth).find(k=>k.toUpperCase()===id);
  path.setAttribute('fill',!key?'var(--color-surface-soft)':layers[2]?'color-mix(in srgb,var(--chart-2) '+Math.round(growth[key]*.55)+'%,var(--color-surface))':'var(--color-surface)');
  path.setAttribute('stroke',id===area.toUpperCase()?'var(--color-primary)':'var(--color-border)');
  path.setAttribute('stroke-width',id===area.toUpperCase()?3:1);
 }
 routeGroup.replaceChildren();places.replaceChildren();
 for(const [title,l,t,points,f=0] of roads){
  if(!layers[f])continue;
  const a=points.split(' ').map(Number);
  const p=[];for(let i=0;i<a.length;i+=2)p.push(xy(a[i],a[i+1]));
  el('polyline',{points:p.join(' '),class:f?'route future':'route'},routeGroup);
  el('text',{x:l,y:t,class:'roadname'},routeGroup,title);
 }
 towns.forEach(([n,a,b,region,side],i)=>{
  const [px,py]=xy(a,b),active=i===selected;
  const g=el('g',{class:active?'town active':'town',transform:'translate('+px+' '+py+') scale('+1/Math.sqrt(zoom)+')'},places);
  if(districts[n])el('circle',{r:14,fill:'none',stroke:'var(--chart-3)','stroke-width':3},g);
  el('circle',{r:active?10:6,fill:active?'var(--color-accent-strong)':'var(--color-primary-strong)',stroke:'var(--color-surface)','stroke-width':3},g);
  const offset={Caboolture:-10,Rosewood:22,'Redbank Plains':-17,Springfield:4,Jimboomba:34,Yarrabilba:-5,'Park Ridge':32,Beenleigh:-6};
  if(n==='Waraba')el('line',{x1:-10,y1:-10,x2:-20,y2:-28,stroke:'var(--color-primary)'},g);
  el('text',{x:side*(districts[n]?18:14),y:n==='Waraba'?-32:offset[n]??7,'text-anchor':side<0?'end':'start'},g,n);
  g.onclick=()=>{venue=-1;focusSite=false;selected=i;draw()};
 });
 if(zoom>1){
  const box=$('map').getBoundingClientRect();
  for(const label of $('map').querySelectorAll('text')){
   const r=label.getBoundingClientRect();
   if(r.left<box.left||r.right>box.right||r.top<box.top||r.bottom>box.bottom)label.setAttribute('visibility','hidden');
  }
 }
 $('town').value=selected;
 const dx=(x-153.025)*98.7,dy=(27.47-y)*111.2;
 const dir=Math.round(Math.atan2(dx,dy)*4/Math.PI+8)%8;
 const direction=tr(['北','東北','東','東南','南','西南','西','西北'],['N','NE','E','SE','S','SW','W','NW'])[dir];
 const km=Math.round(Math.hypot(dx,dy));
 const head=document.createElement('strong');head.textContent=name;
 $('info').replaceChildren(head,selected?tr('市中心往'+direction+'，直線約 '+km+' 公里',km+' km '+direction+' of the CBD in a straight line'):tr('從市中心出發，北方朝上','Start downtown · north is up'),document.createElement('br'),area+tr(' 地方政府區',' LGA'));
 if(growth[area])$('info').append(document.createElement('br'),tr('全區人口預測 2021–46 ','LGA population 2021–46 ')+'+'+growth[area]+'%');
 for(const button of $('districts').querySelectorAll('button'))button.setAttribute('aria-pressed',button.textContent===name);
 if(districts[name]){
  const [district,zh,en,roadZh,roadEn,source,road]=districts[name];
  const note=document.createElement('p');
  const scope=['Ripley','Flagstone','Yarrabilba','Waraba'].includes(name)?tr(' 優先發展區完工規模（無指定年份）',' priority development area at full development (no target year). '):' · ';
  note.textContent=district+scope+tr(zh,en)+' '+tr(roadZh,roadEn);
  $('info').append(note);
  for(const [title,url] of [[tr('發展區規劃','Development'),source],[tr('道路資料','Road project'),road]]){
   const a=document.createElement('a');a.href=url;a.textContent=title;a.target='_blank';a.rel='noopener';$('info').append(a,'　');
  }
 }
 $('key').textContent=tr('藍實線為現有道路，褐虛線為預留走廊。','Blue lines show roads. Dashed lines show future corridors.')+(layers[2]?tr(' 綠色越深，地方政府區預測人口增幅越高。',' Darker green means higher projected growth.'):'');
}
function init(){
 document.querySelector('h1').textContent=tr('從市中心認識大布里斯本','Greater Brisbane from the CBD');
 $('intro').textContent=tr('北 ↑　點地名看方位，按 ＋ 放大所選城鎮。','North ↑ · Choose a place and press + to zoom in.');
 $('choose').textContent=tr('選擇城鎮或地標','Choose a place');
 $('reset').setAttribute('aria-label',tr('回到全圖','Reset map'));
 $('layers').replaceChildren();
 $('venue').replaceChildren(new Option(tr('顯示全部六區','All six areas'),-1),...venues.map(([name],i)=>new Option((i+1)+' · '+name,i)));
 $('venue').onchange=e=>chooseVenue(Number(e.target.value));
 const heading=document.createElement('b');heading.textContent=tr('探索北部、西部與南部（圈選地名）','Explore the north, west and south (rings)');
 $('districts').replaceChildren(heading);
 for(const name of Object.keys(districts)){
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>{
   venue=-1;focusSite=false;selected=towns.findIndex(t=>t[0]===name);
   const north=towns[selected][3]==='Moreton Bay';
   zoom=north?1.75:1;
   if(north){
    layers[1]=true;
    $('layers').querySelectorAll('input')[1].checked=true;
   }
   draw();
  };
  $('districts').append(b);
 }
 $('sortLabel').textContent=tr('排序方式','Sort by');
 $('siteLabel').textContent=tr('州管道路測站（地圖範圍內 289 站）','State roads · 289 sites in map sample');
 const sort=$('sortTraffic'),order=sort.selectedIndex;
 sort.replaceChildren(new Option(tr('日車流量由高到低','Daily traffic ↓')),new Option(tr('年增率由高到低','Annual change ↓')));
 sort.selectedIndex=Math.max(0,order);listSites();
 [tr('主要道路','Main roads'),tr('未來走廊示意','Future corridors'),tr('人口成長預測','Population growth'),tr('2025 年車流量','2025 traffic counts'),tr('奧運場館','Games venues')].forEach((label,i)=>{
  const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=layers[i];
  c.onchange=()=>{layers[i]=c.checked;if(i===4&&!c.checked&&venue>=0){venue=-1;zoom=1}if(i===3&&venue<0){focusSite=c.checked;zoom=1}draw()};l.append(c,label);$('layers').append(l);
 });
 $('note').textContent=tr('研究草圖 · 城鎮為約略位置，線條僅示方向，不供導航。人口增幅採 2021–2046 年五區規劃預測，灰色區域未比較。','Research sketch · Approximate locations and routes, not for navigation. Growth covers five LGAs in 2021–2046. Grey areas excluded.');
 draw();
}
towns.forEach(([n],i)=>$('town').add(new Option(n,i)));
$('station').onchange=e=>chooseSite(Number(e.target.value));
$('sortTraffic').onchange=()=>{listSites();chooseSite(Number($('station').options[0].value))};
$('town').onchange=e=>{venue=-1;focusSite=false;selected=Number(e.target.value);draw()};
$('plus').onclick=()=>{zoom=Math.min(3,zoom+.5);draw()};
$('minus').onclick=()=>{zoom=Math.max(1,zoom-.5);draw()};
$('reset').onclick=()=>{venue=-1;focusSite=false;zoom=1;selected=0;draw()};
Site.onLangChange(init);init();
})();
