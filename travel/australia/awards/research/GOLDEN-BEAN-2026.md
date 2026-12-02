# Golden Bean 2026 名單轉錄（2026-12-02）

## 為什麼用第三方名單

- 官方還沒公布完整結果：`goldenbean.com.au/pages/2026-winners` 回 404，`/pages/past-winners` 只列到 2025，首頁只有總冠軍橫幅（2026-10-28、2026-12-02 兩次檢查）。
- 2026-11-23 使用者在 Codex 決定「先採用 Best Bean Deals 的名單，來源要備註」。這和 D4「只用官方資料」不同，算新的決定，正式編號等名單比對完再一起記。
- Codex 擬的來源備註：「2026 Golden Bean Australasia 獎項暫採 Best Bean Deals 公開彙整，涵蓋目前可查的部分獎牌。咖啡廳營業資訊另依各店來源查核。」

## 來源

- 彙整頁：https://bestbeandeals.com.au/awards/golden-bean/2026 （Best Bean Deals，澳洲咖啡豆比價網站；頁面沒有更新日期；2026-12-02 讀取）
- 頁面自己說明：「Golden Bean hasn't published the full 2026 medal list yet. Below are the category Golds Golden Bean announced, plus medals roasters have announced themselves.」「We'll add every medallist when the full results are out.」
- 賽事：2026-06-16～20，Latitude Coffee Roasters（North Lakes, Brisbane）；752 支咖啡、12 個類別。

## 轉錄結果

`golden_bean_2026_bestbeandeals.csv`：80 筆（金 9、銀 15、銅 56），照頁面原樣抄，`entry_source_url` 是彙整頁每筆附的來源。

## 頁面內文提到、但表格裡沒有的（要另外查）

| 項目 | 彙整頁內文 | 表格 |
|---|---|---|
| 總冠軍 | Sam Shih，Espresso Club（Brisbane） | 沒有冠軍列 |
| 亞軍 | Michael Yeh，O'GaBee（Brisbane） | — |
| Small Chain 冠軍 | Espresso Club | — |
| Large Chain 冠軍 | Grinders Coffee（第一次拿這一組） | 沒有 Grinders |
| 分類金牌 | 內文說官方公布 10 面，昆士蘭拿 6 面 | 只有 9 面金牌，少 1 面 |
| Auro | 內文說 19 面（金 1、銀 5、銅 13） | 銅牌只有 12 面，少 1 面 |
| O'GaBee | 內文寫「(22)」 | 一筆都沒有 |

## O'GaBee 自家得獎頁（2026-12-02）

- 來源：https://ogabee.com.au/pages/our-awards
- 2026 只寫總數，沒有咖啡名和類別：「Overall Champion Runner Up」；Gold 1、Silver 6、Bronze 15（合計 22，和彙整頁內文的「(22)」一致）。
- 彙整頁表格只有 9 面金牌、內文說官方 10 面，缺的那面很可能是 O'GaBee 的金牌，但類別未知。
- BeanScene 賽後報導已讀（見下一節）：O'GaBee 的金牌不在報導列的 10 面裡。

## BeanScene 賽後報導（2026-12-02 用使用者的 Chrome 讀取）

- 來源：https://www.beanscenemag.com.au/golden-bean-australasia-wraps-up-2026-competition/ （Meg Kennedy，2026-06-23；自動讀取回 403，改用 Claude in Chrome）
- 總冠軍：Sam Shi，Espresso Club（Brisbane）；文中說他是替澳洲小品牌代烘的 contract roaster。官網首頁拼 Sam Shih（衝突 C5 不變，人名不上網站）
- 總亞軍：Michael Yeh，O'Gabee Coffee（Brisbane）
- Small Chain 總冠軍：Espresso Club；Large Chain 總冠軍：Grinders Coffee（Large Chain 組限 20 家店以上的企業）
- 報導寫 12 個類別，但只列 10 面分類金牌：

| 類別 | 金牌（照報導原文） | 和彙整頁比 |
|---|---|---|
| Espresso | One of Six Coffee Roasters (Toowoomba) | 同 Six of One（報導把名字寫反） |
| Milk-Based Coffee | Espresso Club (Brisbane) | 同 |
| Pour-Over Filter | Latitude Coffee (Brisbane) | 同 |
| Alternative Milk | Auro Specialty Coffee (Adelaide) | 同 |
| Decaf | Yahava KoffeeWorks (Western Australia) | 同 |
| Elite | White Horse Coffee (Sydney) | 同 |
| Large Franchise Espresso | Nomad Coffee Group (Melbourne) | **彙整頁表格沒有，這是缺的第 10 面** |
| Large Franchise Milk | Omina Coffee (Brisbane) | 同 |
| Small Chain Espresso | Espresso Club | 同 |
| Small Chain Milk | Espresso Club | 同 |

- 沒列金牌的類別：Super Automatic，另有一個類別報導沒提名稱。O'GaBee 自稱的那 1 面金牌不在這 10 面裡，應該是在這兩個類別之一，或是沒列出的組別；類別仍未知。

## 和現有資料比對（2026-12-02）

門檻照 D1：冠軍或金牌才過門檻；銀牌只給已過門檻的店當「也推薦」；銅牌不顯示。

**有 2026 金牌或冠軍的品牌**

| 品牌 | 2026 | 現有資料 | 要做的事 |
|---|---|---|---|
| O'GaBee & Co | 總亞軍；金 1（類別未知）、銀 6、銅 15 | 地圖上（VERIFIED，Brisbane 4 間） | 補 2026 獎項；金牌類別要找來源 |
| Latitude Coffee | Pour Over/Filter 金 | CANDIDATES PARTIAL（North Lakes 烘焙廠看不出能現場喝）；待決定：BaseCamp 算不算自家咖啡店 | 跟 BaseCamp 那題一起決定 |
| White Horse Coffee | Elite 金 | CANDIDATES PARTIAL（Kirrawee 烘焙廠只有外送） | 重查門市；Codex 找到 Sutherland 的店 |
| Espresso Club Australia | 總冠軍、Small Chain 冠軍、金 3 | REJECTED（咖啡師訓練學校，沒有咖啡店） | 除非查到新門市，維持不收 |
| Grinders Coffee | Large Chain 冠軍 | 先前排除（超市包裝豆，D2） | 維持不收 |
| Six of One Coffee Roasters | Espresso 金 | 沒有 | 新候選，查門市（Toowoomba） |
| Auro Speciality Coffee | Alternative Milk 金；銀 5、銅 12（內文說 13） | 沒有 | 新候選，查門市（Adelaide） |
| Yahava Koffeeworks | Decaf 金；銅 2 | 沒有 | 新候選，查門市（WA） |
| Omina Coffee | Large Chain Milk 金 | 沒有 | 新候選；Large Chain 組，要先看是不是連鎖或超市品牌 |

**只有銀牌或銅牌的品牌（照 D1 不過門檻）**：Veneziano（已因世界百大上地圖）、Walcha、Degani、Pastel、Ampol Foodary、Coffee Chakra、Nomad、The Coffee Club、ALDI／Black Bag、Zest、Leaf Bean Machine、Mila、Marnka & Co.

**名單裡沒有、但地圖上已有的 Golden Bean 店**：Glee、Coffee Mentality、Peak Coffee、Coffee Presto。名單不完整，沒出現不代表沒得獎。

Codex（2026-11-23）算的「10 個品牌有咖啡廳」沒有套 D1 門檻，裡面 Veneziano、Degani、Pastel、Coffee Chakra、Leaf Bean Machine 只有銀、銅牌。

**決定（使用者 2026-12-02）**：2026 照 D1 原門檻（冠軍或金牌），銀、銅牌品牌不因 2026 成績上地圖。我的建議和理由：和其他賽事同一把尺；名單是烘豆商自己發表的，收銀銅牌會變成比誰愛宣傳；新候選只剩 4 家（Six of One、Auro、Yahava、Omina）。

**決定（使用者 2026-12-02）**：O'GaBee 2026 只記總亞軍（BeanScene、自家官網），那 1 面類別不明的金牌等官方結果公布（2027-08 定期更新）再補。理由：其他獎牌都有類別和品項，只寫「金牌 1 面」對照不到；O'GaBee 已因 2024、2025 金牌上地圖，不影響上不上網站。

## 已知限制

- 19 筆沒寫類別，15 筆沒寫咖啡名（頁面寫「—」），1 筆（Mila Coffee Co）沒附來源。
- 第 42 筆是紐西蘭的 The Coffee Club，照 D4 不收。
- 名單是「烘豆商自己公布＋官方公布的金牌」，所以自己沒發表的店不會出現；銅牌照 D1 本來就不顯示。
