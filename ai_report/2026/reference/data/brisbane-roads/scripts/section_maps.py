"""Build georeferenced section overlays. Pass --download to refresh QTopo exports."""
import json
import math
import sys
from pathlib import Path
from urllib.request import urlopen

base = Path(__file__).resolve().parents[1]
out = base.parents[2] / "roads-basemaps"
endpoint = "https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Basemaps/QldMap_Topo/MapServer/export?"
routes = json.loads((base / "section-lines.json").read_text(encoding="utf8"))
maps = {}
for key, points in routes.items():
    xy = [(6378137 * math.radians(lon), 6378137 * math.asinh(math.tan(math.radians(lat))))
          for lon, lat in points]
    xs, ys = zip(*xy)
    w, h = (900, 540) if key == "logan" else (720, 720)
    scale = max((max(xs)-min(xs))/w, (max(ys)-min(ys))/h) * 1.32
    left = (min(xs)+max(xs)-w*scale)/2
    bottom = (min(ys)+max(ys)-h*scale)/2
    bbox = ",".join(f"{n:.3f}" for n in (left, bottom, left+w*scale, bottom+h*scale))
    url = endpoint + f"bbox={bbox}&bboxSR=3857&imageSR=3857&size={w},{h}&format=jpg&f=image"
    image = "bridge" if key == "southbound" else key
    target = out / (image + ".jpg")
    if key == image and "--download" in sys.argv and (len(sys.argv) == 2 or key in sys.argv[2:]):
        with urlopen(url, timeout=60) as response:
            content = response.read()
        assert content.startswith(bytes.fromhex("ffd8")), content[:80]
        target.write_bytes(content)
    assert target.is_file()
    maps[key] = dict(image=image, width=w, height=h, points=[[round((x-left)/scale, 1), round(h-(y-bottom)/scale, 1)] for x,y in xy])
(out / "maps.js").write_text("window.sectionMaps = " + json.dumps(maps) + ";\n", encoding="utf8")
