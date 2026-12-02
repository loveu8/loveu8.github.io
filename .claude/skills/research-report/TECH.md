# 研究專題報告：技術做法

全站通用規則（`file://` 不用 `fetch`、`check_tokens.py`、深淺色）在 `AGENTS.md`，這裡不重寫。範例路徑以布里斯本報告為準。

## 資料夾

`ai_report/<年>/reference/data/<專題>/`：

- `README.md`：指標定義、統計範圍、挑選規則、逐題查核紀錄。
- `sources.csv`（S-xxx）、`claims.csv`（C-xxx）：每個數字都掛在主張上，主張掛在來源上。
- `derived/`：由 `scripts/` 從 `raw/` 算出的表，進 git。
- `raw/`：原始下載；大檔與第三方網頁加進 `.gitignore`。
- 存下的網頁一律命名 `.html.txt`，放在被忽略的 `raw/pages/`：`check_tokens.py` 會掃所有 `.html`，第三方 CSS 會擋住 commit。

寫資料檔：

- 腳本接收輸出路徑，輸入都讀成功後才開輸出檔；資料檔不用 PowerShell `>` 寫（失敗時會留下半個檔，重跑就覆蓋）。
- CSV 用 Python `csv` 模組、附加模式加列；備註裡的英文逗號會弄壞手寫的列。
- 失效的來源網址：`url` 改填 Wayback 存檔，原網址與日期寫進 `note`。

## 網站資料由程式產生

稿件與 CSV 是唯一來源，網站的 `*.data.js` 不手改：

1. `scripts/report_text.py ZH_MD EN_MD DATA_JS`：把繁中、英文稿複製進 data.js。
2. `scripts/report_data.py DATA_DIR DATA_JS PAGE_JS`：依頁面實際引用的編號，從 CSV 與 `derived/` 重建主張、來源、經費和圖表數字；引用不存在的編號就停下、不寫檔。

新專題照這個模式寫自己的兩支腳本（用法寫在檔頭 docstring）。改到共用的 `scripts/report-core.js` 時，要證明其他報告的輸出不變（新舊版逐張比對圖表 HTML）。

## 抓取被擋的網站

權限被拒就不要繞過，請作者用瀏覽器下載。已知可行的路：

- 政府 PDF 回 403：先試 Wayback `https://web.archive.org/web/<時間>id_/<網址>`。
- data.qld.gov.au：資料頁和 CSV 連結對程式回空白（HTTP 202），CKAN API（`package_show`、`datastore_search`）可用。
- tmr.qld.gov.au、部分 PDF：用 Claude in Chrome 開同站一般頁面，在頁內 `fetch` PDF，再點 `<a download>` blob 連結；每個分頁只有第一次下載會存檔，每個檔開新分頁。
- 澳洲國家貨運資料中心 Power BI：勾選框不可靠；在頁內攔截 `querydata` 請求，再用同一模板送自訂查詢。「state」是澳洲港口所在州，不是貨物來源州；先看「最新資料月份」再標期間。

## PDF

這台機器的 `pdftotext` 在 `D:\project\GitBash\mingw64\bin`。表格先用 `-raw`；`-layout` 可能讓整欄錯一列（S-143 票價收入就錯過）。抽出的數字回原 PDF 對頁碼。

## PowerShell 5.1

- 讀含中文的檔案要加 `-Encoding utf8`，否則字串會亂碼；改檔用編輯工具，不經 `Get-Content` 再寫回。
- commit 訊息含引號時用 `git commit -F <檔>`，檔案用 Python 或 `[IO.File]::WriteAllText` 寫成不帶 BOM。

## 兩層驗證

1. 程式檢查：文字、錨點、引用編號都對得上；連結可用；`check_tokens.py` 沒有 `ERROR`。
2. 畫面：無頭 Chrome（CDP）截圖，涵蓋繁中／英文 × 深色／淺色 × 375／1280 寬，加上列印模式（`Emulation.setEmulatedMedia` print，約 718 寬，自己發 `beforeprint`）。逐張看重疊、溢出、標籤擠在一起。
   - 啟動：`chrome.exe --headless=new --remote-debugging-port=<埠> --hide-scrollbars --allow-file-access-from-files --user-data-dir=<暫存>`，用背景指令、關閉沙箱。
   - Windows 保留的埠範圍會變，先跑 `netsh interface ipv4 show excludedportrange protocol=tcp` 挑沒被保留的埠。
