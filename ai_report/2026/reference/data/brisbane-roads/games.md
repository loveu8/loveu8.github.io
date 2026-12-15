# 2032 賽事需要哪些道路？哪些已經能走？

截至 2026-12-14，首批 11 筆投資有一筆能按編號對上昆州賽事法規，位於大布里斯本以南。另補一筆區內的北側走廊規劃，州交通廳明列支援賽事。兩案都缺可核實的賽前通車日。首批唯一已確認開放的方向是西區 Centenary Bridge 北向，未查到它承擔特定賽事任務。

## 兩種賽事關聯

**南往黃金海岸｜Coomera Connector 第二期。** [昆州法規 2026 年 7 月 21 日版](https://www.legislation.qld.gov.au/view/whole/html/inforce/2026-07-21/act-2021-025)附表 4 第二部分明列 3646282，範圍從 Coomera 的 Shipper Drive 到 Pimpama 的 Yawalpah Road。附表依據 2025–29 投資計畫，以編號和端點對照 2026–30 版。先前的提案紀錄 C-037 可更新為法規已有列名（C-097）。未核實 12 月 14 日法規整合版本，引用時保留版本日期。

[8 月公告](https://statements.qld.gov.au/statements/105858)徵求設計意向（C-101），[9 月工程頁](https://www.tmr.qld.gov.au/projects/coomera-connector-stage-2-shipper-drive-to-yawalpah-road)仍待協商施工經費（C-072）。只作區外銜接，日後應看 Pimpama 到 Coomera 能否分擔 M1 車流。第一期進度不能代用。

**從內城往北｜Gympie Road。** 從 Herston 沿 Bowen Bridge Road、Lutwyche Road 和 Gympie Road 到 Carseldine。[州交通廳 12 月 2 日更新](https://www.tmr.qld.gov.au/projects/gympie-road-planning-program)明列支援奧運與帕運，仍在早期規劃。新增的 3655457 落在最高 5,000 萬澳元的規劃投資級距，實際工程總價未定（C-098–099）。日常評估可比較同方向尖峰車程與公車準點率。此段與更北的 Gateway 工程分列。

## 首批投資逐筆核對

依[預算](budget.md)及[交付紀錄](delivery.md)對照。表內「未確認」表示本輪來源未明列該案的賽事任務，仍可能服務觀眾或居民。未公布日期也無法據此判定來不及。

| 投資編號 | 路段 | 賽事關聯 | 截點可確認的交付範圍 |
|---|---|---|---|
| 1510417 | Gateway，Bracken Ridge 至 Pine River | 未確認 | 前期工程，未確認開放日 |
| 1509103 | Bruce，Gateway 至 Dohles Rocks 第一期 | 未確認 | 與上案共約，未確認開放日 |
| 1739444 | Dohles Rocks 至 Anzac 第一期 | 未確認 | 中央分隔帶拓寬完成，兩座匝道開放日待核 |
| 3217683 | Gateway 至 Dohles Rocks 第二期 | 未確認 | 詳細設計，跨河橋梁開放日待核 |
| 2543934 | M1，Daisy Hill 至 Logan Motorway | 未確認 | 規劃中，不能套用北側已完工路段 |
| 3646282 | Coomera Connector 第二期 | 附表列名 | 設計徵詢，施工經費待協商 |
| 669801 | Centenary Bridge | 未確認 | 2025 年底北向開放，南向整修中。2027 年為舊版完工預估 |
| 2369175 | Rocklea 至 Darra 剩餘路段 | 未確認 | 規劃費 |
| 3792301 | Brisbane River 至 Fig Tree Pocket | 未確認 | 可行性評估費 |
| 1213128 | Lindum 平交道 | 未確認 | 見下方共同時程 |
| 2330976 | Lindum 號誌改善 | 未確認 | 同一地點，不能重複計算通車效益 |

[市府 2026 年 6 月更新](https://www.brisbane.qld.gov.au/content/dam/brisbanecitycouncil/corpwebsite/projects/documents/project-update-june-2026.pdf)預計 2026 年底至 2027 年初招標，2027 年中展開主體施工（C-100）。公告談整體平交道改善，未逐筆拆分兩項投資。車站無障礙工程已完成，道路開放日仍待確認。

[來源](sources.csv) · [逐項證據](claims.csv)

## 奧運場館附近，平常有多少車？

沿用大眾運輸篇第 5 章的場館區示意點，選取五個研究行政區內的六組，未納入黃金海岸一組和陽光海岸兩組。每組從 289 個測站按直線距離取最近一站。更換入口或增加測站可能改變結果。 GIICA 名錄 S-069 僅供地名交叉核對。座標取 scripts/report-brisbane.js 的 venueSites。經緯度差各乘 98.7、111.2 公里後以畢氏定理估距，排序後取一位小數。C-098、C-127、C-128、C-129、C-130、C-131、C-132、C-133

| 場館區 | 最近的樣本測站 | 直線約距 | 2025 年雙向日均輛次 |
| --- | --- | ---: | ---: |
| Victoria Park・布里斯本體育場、國家水上中心 | Pacific Motorway（136070） | 1.7 公里 | 104,698 |
| Chandler / Belmont・Chandler 運動園區、Belmont 射擊中心 | Old Cleveland Rd（135769） | 1.6 公里 | 55,535 |
| Birkdale・Redland 激流中心 | Birkdale Rd（131679） | 1.0 公里 | 15,748 |
| Tennyson・昆士蘭網球中心 | Ipswich Motorway（140043） | 3.7 公里 | 54,280 |
| Logan Central・Logan 室內運動中心 | Springwood Connection Rd（136224） | 0.4 公里 | 23,115 |
| Petrie・Moreton Bay 室內運動中心 | Redcliffe Rd（135987） | 0.2 公里 | 32,198 |

## 第 23 輪場館聯外核對

### 開車看比賽，車要停在哪裡？

先看球場當天開不開放停車。以 Tennyson 的昆士蘭網球中心為例，平常去打球可以免費停車，遇到大型活動，場內停車場就不開放。若要改搭接駁車，查路線時要把目的地設在轉乘點。

下表依場館日常指引和 GIICA 於 2025 年 3 月提出的交通評估整理。接駁點是當時的規劃構想，2032 年的班次、觀眾車位與停車費仍待確認。

| 場館區 | 出發前先查哪裡？ | 2025 年評估的賽時交通構想 |
| --- | --- | --- |
| Victoria Park | 從 Exhibition 站步行到主場館 | 評估提出新步道銜接車站和 Brisbane Metro。觀眾停車待確認。 |
| Chandler／Belmont | Chandler 園區可從 Tilley Road 或 Old Cleveland Road 進入，設有停車位。 | 評估指出 Tilley Road 車流與 Old Cleveland Road 接駁車需要協調。Belmont 另查，不能沿用 Chandler 入口。 |
| Birkdale | 先看 Birkdale 火車站和 Carindale 轉運站 | 評估提出在 Birkdale 站停車轉乘，並利用 Carindale 轉運。車位與班次待確認。 |
| Tennyson | 網球中心平常多數時間可從 King Arthur Terrace 進場免費停車，大型活動期間停車場不開放。 | 評估提出從 Corinda 站和 Rocklea 停車轉乘點接駁，並改善 Yeerongpilly 站到球場的通行能力。 |
| Logan Central | 從 Woodridge 站前往室內運動中心 | 評估提出提升車站容量，並從 Browns Plains、Daisy Hill 停車轉乘，另以 Darra 站為轉運點。 |
| Petrie | 從 Petrie 站前往室內運動中心 | 評估提出接駁車銜接車站停車轉乘設施。場館旁能否停車仍待確認。 |

通行費和停車費分開算。假設開小客車去 Chandler，去回各經過一次 Gateway 橋的 Murarrie 收費點，按 2026 年 7 月費率合計 12.04 澳元。若行程沒經過該站，就不用付這筆錢。這個例子未計其他收費點、停車或接駁費。

賽後可以先看兩段路。到 Tennyson 打球的人，從 Yeerongpilly 站走到球場是否更方便？住在 Chandler 附近的人，活動散場時經過 Tilley Road 路口要等多久？前者可量步行時間，後者可比較有活動和沒活動的同時段車程。

<details><summary>停車與接駁資料來源</summary>

[GIICA 百日評估](https://cdn.giica.au/documents/100%20Day%20Review%20Report%20-%208%20March%202025%20APPROVED.pdf) · [Chandler 交通指引](https://sleemansports.com.au/plan-your-visit/getting-here) · [網球中心常見問題](https://www.queenslandtenniscentre.com.au/about/faqs/)｜C-108、C-134、C-135、C-136、C-137、C-138、C-139、C-140、C-141
</details>

S-070 按各場館 connectivity 段落、Victoria Park 選址表及 Chandler 接駁討論核對。S-071、S-072 是未標日期的日常指引，不推定賽時開放。
