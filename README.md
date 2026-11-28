# Principal Quest Mobile｜校長勇者之路

獨立、手機優先的校長甄選記憶訓練 PWA。繁體中文；React + TypeScript + Vite + IndexedDB + Service Worker。沒有後端、帳號、付費 AI、前端 API 密鑰，也不讀寫既有 706 系統。

## GitHub與Chrome安裝（v1.1.0）

請先閱讀 [GITHUB-UPLOAD.md](GITHUB-UPLOAD.md)。已加入GitHub Actions，推送至main後自動進行型別檢查、測試、建置與瀏覽器驗收，全部通過才發布Pages。網站、安裝捷徑及離線快取皆支援儲存庫子路徑。這裡提供的是部署準備完成的原始碼，尚未宣稱遠端部署成功。

## 目前交付狀態

原始碼與十題題庫已實作。**57 項核心及匯入驗證單元測試通過；本環境 npm 套件下載因 DNS / 網路限制失敗，完整型別檢查、正式建置與瀏覽器端驗收尚未完成，不應視為已驗收產品。** 詳見 TEST-RESULTS.md。未提供已部署網址。

## Windows 一鍵驗證

解壓縮後，可直接執行 `Verify.cmd`。它會檢查 Node.js 24，並依序執行套件安裝、完整型別檢查、57項測試及正式建置；遇到錯誤即停止。請保留視窗中的錯誤訊息，方便後續修正。這個腳本已提供，但尚未在可連網環境跑完。

## 本機啟動

安裝 Node.js 24 LTS（本專案的零外部依賴測試使用 Node 24 的 TypeScript stripping）。在本專案資料夾開啟終端機：

```sh
npm install
npm run typecheck
npm test
npm run dev
```

瀏覽器開啟終端機顯示的網址，通常是 http://localhost:5173。啟動腳本自動產生 192px 與 512px PNG 圖示。若系統已有 Node 16，請先升級後重新開啟終端機。

安裝成功後會產生 package-lock.json，請納入版本控制；後續可改用 `npm ci`。目前因套件下載失敗，未產生或偽造 lockfile。

## 正式建置與驗收

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

正式預覽網址預設 http://localhost:4173。Service Worker 僅在正式建置註冊，開發伺服器不提供離線驗收。等待「設定」出現「離線資源已準備完成」，再關閉網路並重新整理，確認題庫與訓練仍可操作。

完整瀏覽器測試：

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

腳本包含 360、375、390、412、430px 導覽溢位檢查、八階段作答、草稿重整、精熟、IndexedDB 持久化、題庫匯入匯出、備份還原、編輯與離線重開。語音權限、Android 真機安裝及實際可讀性仍需人工驗收。

## 操作路線

1. 首頁查看每日兩題、XP、等級、精熟數與到期複習。推薦先排到期複習，再排未學過的題目，避免每天重複題庫前兩題。
2. 依序完成概念辨識、骨架排序、關鍵字填空、逐步消失、前言重組、理念策略執行配對、無提示回憶、自我檢核。
3. 可中途回首頁或切換頁面；重新整理後按「繼續上次訓練」。未完成草稿只保留一題，開始另一題前會提醒替換。
4. 語音辨識不支援或離線時，可使用鍵盤麥克風或直接口述並勾選自評。程式不錄音，不做 AI 語意評分。
5. 題庫可搜尋、依十二領域篩選及收藏；詳細頁提供完整參考答案與規準。首版編輯器為進階 JSON 編輯。
6. 定期於設定匯出完整備份；還原需經過預覽及確認覆蓋，取消不改資料。

## 題庫與資料

- `src/data/questions.json`：獨立資料檔，十題皆為原創模擬題，不是歷屆真題。
- `src/types.ts`：Question、Draft、Attempt、Progress、State、Backup 型別與十二領域。
- `src/validation.ts`：匯入驗證，包含版本、長度、唯一 ID、答案索引、100分規準及紀錄關聯。
- `src/engine.ts`：規則判分、XP、等級、精熟及複習純函式。
- `src/db.ts`：IndexedDB 單筆原子狀態保存，失敗會顯示警示與重試按鈕。
- `scripts/seed-bank.mjs`：原始編輯素材，可用 `node scripts/seed-bank.mjs` 重建預設 JSON；這會覆寫該檔，日常加題建議直接編輯 JSON。
- 新版內建題庫不自動覆蓋既有本機內容；可用新 ID 匯入，或編輯本機題目。這是保留個人編輯的取捨。

題庫匯入格式：

```json
{"kind":"principal-quest-bank","version":1,"questions":["請以匯出檔中的完整題目物件取代此說明字串"]}
```

上述僅展示外層結構；匯入時 questions 必須是完整 Question 物件。最簡單作法是先匯出題庫，再複製一題、修改 ID 及內容。ID 只用英文、數字、底線、連字號，最多80字；來源欄位固定「原創模擬題」；規準總和100分。每檔上限10MB、總題數上限500。重複 ID 會整批拒絕，避免誤覆蓋紀錄。

完整備份格式為 `kind: principal-quest-backup`、`version: 1`、`exportedAt`、`state`。還原時依作答紀錄重算 XP 與精熟，不採用任意填入的分數。題目編輯會提升 revision，使該題重新開始精熟進度，舊作答與既得 XP 保留。

## 學習與獎勵規則

- 每題每關每天首次通過10 XP；使用提示為5 XP；答錯與重複通過不加分。重試看過答案以提示計。日期依 Asia/Taipei，離線亦同。
- 等級門檻：0、100、250、500、900、1400、2100。七級為教育初心者、校務探索者、願景築夢者、課程領航者、團隊賦能者、教育守護者、卓越校長。
- 回憶自評通過、回憶零提示、最終全項檢核通過且零提示，才標記精熟。這是自我確認，並非考試評分。
- 完成檢核安排1、3、7、14、30天複習；同日或提前練習不推進間隔。錯題降低一個間隔等級、翌日複習並撤銷精熟。
- 錯題頁保留歷史錯誤，精熟後仍可回看；修改題目版本後進度以新版紀錄為準。
- 本機日期與檔案可被使用者修改，防重複 XP 是自學激勵規則，不是競賽級防作弊。

## Cloudflare Pages 部署

Cloudflare Pages預設使用根目錄；不必設定BASE_PATH，或設為 `/`。GitHub Pages由workflow自動設定BASE_PATH。請勿覆蓋任何706服務。

**Git 方式**：將專案推送到自己的新儲存庫，在 Cloudflare Workers & Pages 建立 Pages 並連結。設定 Root directory 為本專案所在路徑；若儲存庫根就是此資料夾，留空。Build command：`npm run build`；Build output directory：`dist`；建置環境設定 `NODE_VERSION=24`。部署前確認 install、typecheck、test、build 全數成功。不需 API 密鑰環境變數。

**直接上傳方式**：本機 `npm run build` 成功後，於 Cloudflare Pages 的 Direct Upload 將 `dist` 內容上傳，或使用：

```sh
npx wrangler pages deploy dist --project-name principal-quest-mobile
```

CLI 需要您登入自己的 Cloudflare 帳號；不要將登入 token 寫入前端檔案。上傳成功後，以提供的 HTTPS `pages.dev` 網址驗收離線與安裝。無須新增 Worker 或 GAS。

官方參考（2026-11-28 查閱）：
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/get-started/direct-upload/
- https://vite.dev/guide/
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable

## Android 安裝

以 Samsung S25 Ultra 的 Chrome 開啟已部署的 HTTPS 網址。完整載入後，至設定按「安裝到主畫面」；若未出現安裝提示，使用 Chrome 右上角選單「安裝應用程式」或「加到主畫面」。從桌面圖示啟動，確認獨立視窗顯示。首次離線測試前，確認設定頁顯示資源準備完成。

手機以電腦區網 HTTP IP 開發網址瀏覽，通常不具備 Service Worker / 麥克風要求的安全來源；請用 HTTPS Pages 網址做正式驗收。語音辨識受瀏覽器及網路支援影響，可能由瀏覽器供應商的服務處理聲音。

## 已知限制與後續

- 目前未完成套件安裝、正式型別檢查、建置及瀏覽器驗收；程式可能仍有整合問題，須先跑通驗收再作日常使用。
- 尚未部署 Cloudflare，也未在 Android 真機完成安裝、語音及離線驗收。
- 十題足以驗證流程，不能涵蓋全部甄選範圍；十二領域中的教育法治與行政、資源與校務經營尚無獨立題。後續建議每領域5題、共60題。
- 尚無跨裝置同步、推播、帳號、AI語意評分；備份需手動搬移。同網址不同瀏覽器視為不同資料庫。
- 自評無法驗證口述品質；系統不保證一天背熟兩題。參考答案涉及程序時仍須核對現行規定。
- 清除網站資料、使用無痕模式或瀏覽器回收空間可能造成遺失；持續儲存要求不保證獲准，請定期備份。
- 題庫編輯目前使用 JSON，適合電腦操作；友善欄位式編輯器可在後續版本加入。
- 每次儲存完整狀態，適合個人MVP；大量作答歷程之後可改為分表增量寫入。
- PWA 更新採使用者明確套用，先等 IndexedDB 寫入，再更新。首版不對跨分頁同時寫入提供鎖定，請避免多分頁同時訓練。

