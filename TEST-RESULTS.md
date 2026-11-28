# 驗證紀錄

日期：2026-11-28（台灣）

| 項目 | 狀態 | 證據與限制 |
|---|---|---|
| npm test | 通過 | 57 tests / 57 pass / 0 fail，使用實際 engine.ts 與 validation.ts 經 Node 24 stripTypeScriptTypes 執行 |
| TS／TSX語法檢查 | 通過 | 使用環境內建Babel parser解析9個檔案：App、main、engine、types、validation、db、Vite設定、Playwright設定及E2E腳本；這不等於TypeScript語意型別檢查 |
| 十題資料結構基本檢查 | 通過 | 模擬題標記、六段內容、正確答案與100分規準 |
| 判分／精熟／XP | 通過 | 客觀題、排序、配對、自評門檻、同日去重、七級邊界 |
| 間隔複習 | 通過 | 台灣跨日、跨月、閏日、1/3/7/14/30、錯誤縮短、提前練習不推進 |
| JSON基本往返 | 通過 | 核心測試保留草稿與紀錄；不是完整UI匯入驗收 |
| PNG圖示產生 | 通過 | 192及512 PNG簽章與尺寸 |
| npm install | 受阻 | registry.npmjs.org DNS解析失敗 ENOTFOUND；未完成安裝 |
| npm run typecheck | 未通過／受阻 | 未取得專案要求的 TypeScript 與型別套件，不能宣稱完整型別檢查通過 |
| npm run build | 未通過／受阻 | 缺少建置依賴，未產生可部署dist |
| 瀏覽器E2E | 未執行 | 已提供Playwright腳本，需先安裝套件及完成build |
| 360–430px實際操作 | 待驗收 | 響應式CSS及五種寬度測試腳本已寫，未宣稱實機通過 |
| IndexedDB與離線重開 | 待驗收 | 已實作與提供測試腳本，尚未完成瀏覽器執行 |
| 匯入／還原驗證 | 邏輯測試通過／UI待驗收 | 題庫與完整備份、配對草稿、損毀JSON、無效日期、重複ID、錯誤答案及紀錄關聯均有測試；瀏覽器檔案操作尚未驗收 |
| Android安裝／語音 | 待真機驗收 | manifest與PNG產生器已寫；需HTTPS及裝置權限 |
| 前端密鑰 | 無設計需求 | 本程式無付費AI、API密鑰、帳號或遠端後端 |
| 706系統隔離 | 已遵守 | 所有變更位於新principal-quest資料夾 |

命令列對工作目錄僅有讀取權限，已透過允許的檔案編輯介面完成原始碼寫入；暫存目錄可寫入。沒有繞過限制或要求放寬權限。套件安裝未成功，未偽造lockfile、dist或瀏覽器通過結果。

## 可重現驗收步驟

Node 24環境執行 `npm install && npm run typecheck && npm test && npm run build`，接著 `npx playwright install chromium` 與 `npm run test:e2e`。正式網址另以 Android Chrome 檢查安裝、語音與飛航模式重開。

## v1.0.1 更新

- 再次於可寫入暫存資料夾執行 npm install，仍回報 registry.npmjs.org ENOTFOUND。
- 每日題目推薦優先到期複習與新題；未完成訓練的錯題也會於翌日進入推薦。
- 執行期驗證不再依賴第三方套件，完整驗證函式已納入本機單元測試。
- 重新檢查9個TypeScript／TSX檔案語法，全部通過。這不替代語意型別檢查或build。
- 新增Verify.cmd，尚待可連網的一般Windows終端機完成依賴安裝與整合驗收。

## v1.1.0 GitHub Pages及PWA測試

57 tests / 57 pass / 0 fail。新增根目錄與/Principal/的快取清單、離線首頁回退、快取清理隔離、安裝資訊路徑、損毀字元偵測等13項測試。這些使用Service Worker模擬環境驗證程式邏輯，不冒稱真機離線驗收。修改過的5個TS／TSX檔案也通過語法解析。GitHub工作流程已加入正式型別／建置／Playwright驗收作為發布門檻，尚待實際遠端執行結果。
