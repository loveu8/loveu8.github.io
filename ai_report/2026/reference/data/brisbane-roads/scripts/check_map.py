"""Usage: python scripts/check_map.py 3GBRI.geojson qtrip.csv"""
import ast
import csv
import json
from pathlib import Path
import sys

base = Path(__file__).resolve().parents[1]
site = base.parents[2]
feature, = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))["features"]
assert feature["properties"]["gccsa_code_2021"] == "3GBRI"
assert feature["geometry"]["type"] == "MultiPolygon"
region = feature["geometry"]["coordinates"]

def inside(x, y, polygons):
    for polygon in polygons:
        odd = False
        for ring in polygon:
            a, b = ring[-1]
            for c, d in ring:
                if (b > y) != (d > y) and x < (c-a)*(y-b)/(d-b)+a:
                    odd = not odd
                a, b = c, d
        if odd:
            return True
    return False

def data(file, name):
    return json.loads((site/file).read_text(encoding="utf8").split(name+" = ")[1].split(";")[0])

lgas = data("brisbane-corridors.data.js", "BRISBANE_LGA_BOUNDARIES")
counts = data("roads-traffic.data.js", "ROAD_COUNTS")
towns = ast.literal_eval((site/"roads-map.js").read_text(encoding="utf8").split("const towns=")[1].split(";")[0])
print("LGA mismatch", [t for t,x,y,l,_ in towns if not inside(x,-y,lgas[l.upper()])])
print("Outside towns", [t for t,x,y,l,_ in towns if not inside(x,-y,region)])
print("Outside sites", [s[0] for s in counts if not inside(*s[3:5],region)])
assert len({s[0] for s in counts}) == len(counts) == 289
assert sum(s[6] is not None for s in counts) == 251
with (base/"claims.csv").open(encoding="utf-8-sig") as f:
    ids = {r[3].split()[0] for r in csv.reader(f) if r[0] in {f"C-{i:03}" for i in range(56,67)}}
with Path(sys.argv[2]).open(encoding="utf-8-sig") as f:
    rows = [r for r in csv.reader(f) if r[3] in ids]
assert len(ids) == len(rows) == 11
for r in rows:
    print(r[3], inside(float(r[-1]),float(r[-2]),region) if all(r[-2:]) else "unknown")
growth = ast.literal_eval("{" + ",".join(repr(k.strip("'"))+":"+v for k,v in
    (p.split(":") for p in (site/"roads-map.js").read_text(encoding="utf8").split("const growth={")[1].split("}")[0].split(","))) + "}")
with (base/"growth.md").open(encoding="utf-8-sig") as f:
    projected = {}
    for line in f:
        fields = [v.strip() for v in line.split("|")]
        if len(fields)>4 and fields[1] in growth:
            start,end = [int(v.replace(",","")) for v in fields[2:4]]
            projected[fields[1]] = round(100*(end/start-1),1)
assert projected == growth and len(growth)==5
