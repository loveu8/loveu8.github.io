"""python traffic.py INPUT_JSON OUTPUT_JS. INPUT_JSON is CKAN result.records."""
import json
import sys
from pathlib import Path

areas = {name + ' City' for name in ('Brisbane','Ipswich','Logan','Redland','Moreton Bay')}
sites = {}
for r in json.loads(Path(sys.argv[1]).read_text(encoding='utf8')):
    if r['LGA_NAME'] not in areas or r['TRAVEL_DIRECTION'] != 'BOTH DIRECTIONS':
        continue
    if r['TRAFFIC_YEAR'] != '2025' or r['COLLECTION_YEAR'] != '2025':
        continue
    lat, lon = float(r['SITE_LATITUDE']), float(r['SITE_LONGITUDE'])
    if not (-27.95 < lat < -26.95 and 152.45 < lon < 153.4):
        continue
    growth = r['GROWTH_PC_1YR']
    point = [r['SITE_ID'], r['ROAD_NAME'], r['DESCRIPTION'], round(lon,6),
             round(lat,6), int(r['AADT']), float(growth) if growth else None]
    if sites.setdefault(point[0], point) != point:
        raise ValueError(point[0])
rows = sorted(sites.values(), key=lambda x: (-x[5],x[0]))
if len(rows) != 289:
    raise ValueError('Check updated source coverage')
Path(sys.argv[2]).write_text('window.ROAD_COUNTS = '+json.dumps(rows)+';\n',encoding='utf8')
