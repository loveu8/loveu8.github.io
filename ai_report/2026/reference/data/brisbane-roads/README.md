# 大布里斯本道路研究

截至布里斯本時間 2026-12-14 當日公開的資料。另記發布日期、觀測期間與後續更新。無日期網頁僅作線索，歷史狀態須有可定年的佐證。

以大布里斯本境內路段為主，境外只說明銜接。官方明列支援奧運，或有文件說明改善日常壅塞、跨城鎮繞路，符合任一即收。分期分列，跨走廊工程只計一次。

- 瓶頸按路段與方向記錄。日均車流以輛／日標示年份及方向，不能單獨證明壅塞。尖離峰車程差為同起訖、方向、可比期間的尖峰減離峰分鐘數。
- 工程按規劃、經費承諾、施工、已通車記錄，區分部分與全線。澳元總預算與各級政府出資分列。預計通車日和實際通車日分列。只有官方明列賽事用途才記為奧運任務。
- 日常效益記新增連接與替代路線。省時以同路線、同時段可比條件下的前後分鐘差表示。區分實測、官方預測、研究推論、待確認。缺值不排名。

## Section maps · 2026-12-17

© State of Queensland. Background exports from [QTopo](https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Basemaps/QldMap_Topo/MapServer) (2026). Adapted [TMR state controlled roads](https://www.data.qld.gov.au/dataset/state-controlled-roads-queensland) ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/au/)). [State road information service](https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Transportation/StateRoadInformation/MapServer) layers 6 (roads) and 3 (bridges), envelope 152.80,-27.71,153.23,-27.20, EPSG:4326, maxAllowableOffset 0.00008. Selected and clipped positions in section-lines.json are illustrative road references, not engineering limits. No new progress claims.

- Bruce 3047 with Dohles Rocks underpass and Anzac Ave overpass. Gateway 1790 and 5273 from Bracken Ridge Rd to the southern approach.
- M1 1906 towards Logan Motorway overpass. Logan 5153, 347, 5784.
- Centenary approaches near 1757, with separate TMR crossing points New Centenary Bridge Northbound and Brisbane River (Outbound). A and B indicate travel direction, not suburb centres.

Run `python -B scripts/section_maps.py` from this directory to regenerate maps.js offline. Add `--download` to refresh QTopo JPEGs after geometry changes. The images and overlays share the same EPSG:3857 extent. Recheck all endpoints visually after a refresh.
