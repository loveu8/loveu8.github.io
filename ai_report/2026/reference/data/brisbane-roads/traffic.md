# 哪裡的車流最多？何時開車較久？

## 州管道路，2025 年

[昆州 TMR 車流普查](https://www.data.qld.gov.au/dataset/traffic-census-for-the-queensland-state-declared-road-network)於 2026-08-06 更新。取 Brisbane、Ipswich、Logan、Moreton Bay、Redland 五個地方政府區在製圖取樣框內的紀錄。交通年和採集年均須為 2025，僅取雙向合計。292 筆中測站 135763 對應四筆相同讀數，只算一次。289 站中 251 站有官方一年增幅（C-049 至 052）。

| 測站 | 位置 | 雙向年平均每日車流（輛） | 官方一年增幅 |
|---|---|---:|---:|
| 135970 | Gympie Arterial Road，Pine River Bridge | 179,550 | 7.10% |
| 135995 | Bruce Highway，Dohles Rocks Road 南方 500 公尺 | 168,230 | 0.35% |
| 135799 | Pacific Motorway，Underwood Road 橋處 | 167,788 | 3.38% |
| 136193 | South Pine Road，Leitchs Road 與 Linkfield Road 之間 | 22,943 | 21.89% |

前三列依車流量排序，末列是一年增幅最高者。測站只代表經過該點的車流。同一輛車可通過多站，不累加為全區旅次，也不以車流量判定堵車程度。

## 市管走廊，2026 年 10 月

依 [BCC 月報](https://data.brisbane.qld.gov.au/explore/dataset/traffic-management-key-corridor-monthly-performance-report/)及[路段表](https://data.brisbane.qld.gov.au/explore/dataset/traffic-management-key-corridor-monthly-performance-report-routes/)的 site_id 配對。Inner City Bypass 兩端是 Hale Street／Milton Road 與 Cooksley Street／Kingsford Smith Drive（C-053 至 055）。

| 方向 | 早上 7–9 時 | 下午 4–7 時 | 早峰比晚峰多 |
|---|---:|---:|---:|
| 往東（3） | 487 秒 | 419 秒 | 68 秒 |
| 往西（4） | 605 秒 | 424 秒 | 181 秒 |

兩方向分別比較同一段路，兩個時段都屬尖峰。沒有同月離峰基準，不能把差值當作塞車損失。市府走廊編號與州管測站編號各自獨立。

## 重建研究地圖

取 [CKAN JSON](https://www.data.qld.gov.au/api/3/action/datastore_search?resource_id=dd96f1cd-f7ee-4c00-b5bc-2eb4f0b16952&limit=8000) 的 result.records 陣列存為本機 JSON，確認來源共有 7,155 列。從本目錄執行 `python scripts/traffic.py INPUT_JSON ../../../roads-traffic.data.js`。範圍為南緯 26.95 至 27.95 度、東經 152.45 至 153.4 度。測站使用官方座標，簡化道路線不保證穿過測站。地圖可直接離線開啟。
