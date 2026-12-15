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

## 四站歷年雙向年平均每日車流（輛次）

[昆州交通廳歷年試算表](https://www.data.qld.gov.au/dataset/5d74e022-a302-4f40-a594-f1840c92f671/resource/b856deab-ab20-48f1-85c6-2715e3a1d42c/download/aadt_2015_2025.xlsx)，工作表 aadt_2015_2025。依 SITE_ID 篩選 BOTH DIRECTIONS，取 AADT。交通年與採集年不同時以「—」表示，原表沿用 2017 年值。四站各有 11 列，站名描述與座標在各年一致。對應 C-103 至 C-106。

| 年度 | Pine River 135970 | Bruce 135995 | M1 135799 | South Pine 136193 |
| --- | ---: | ---: | ---: | ---: |
| 2015 | 146,085 | 146,347 | 146,043 | 24,510 |
| 2016 | 148,150 | 153,808 | 149,586 | 25,738 |
| 2017 | 152,332 | 154,048 | 123,354 | 25,054 |
| 2018 | 155,901 | 155,597 | — | — |
| 2019 | 158,844 | 161,790 | — | — |
| 2020 | 141,525 | 149,029 | — | 17,867 |
| 2021 | 161,129 | 152,863 | — | 18,099 |
| 2022 | 161,338 | 161,086 | — | 17,704 |
| 2023 | 165,884 | 165,113 | — | 19,189 |
| 2024 | 167,645 | 167,648 | 162,307 | 18,822 |
| 2025 | 179,550 | 168,230 | 167,788 | 22,943 |

## 跨區測站與收費道路（S-059、S-068）

140035（-27.601312, 152.883074）與 136411（-27.386951, 153.095108）各取同名路段在樣本中 2025 年車流最高的測站，位置及描述四年一致。增幅以 2025 除以 2022 再減一。

| 路段（雙向日均車流，輛次） | 2022 | 2023 | 2024 | 2025 | 三年增幅 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ipswich Motorway，Railway Terrace 對面 | 117,415 | 120,642 | 126,185 | 127,738 | 8.8% |
| Gateway Motorway 北段 | 104,194 | 110,872 | 112,362 | 113,355 | 8.8% |

如果你常走 Logan Motorway，也可以看營運商公布的收費道路日均車流。兩條路都有成長，Logan 的增幅較大。

| 收費道路 | 2024 財年 | 2025 財年 | 年增幅 |
| --- | ---: | ---: | ---: |
| Logan Motorway | 約 20.5 萬次／日 | 約 20.9 萬次／日 | 1.8% |
| Gateway Motorway | 約 12.8 萬次／日 | 約 12.8 萬次／日 | 0.5% |

[營運商簡報](https://www.transurban.com/content/dam/investor-centre/03/250820-TQ-SIX-FY25-investor-presentation.pdf#page=45) 採全年欄，單位千次，按 100% 道路權益呈現。
