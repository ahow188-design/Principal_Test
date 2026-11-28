# 上傳 GitHub，並以 Chrome 安裝

本次以 `principal-quest` 資料夾為唯一主版本，版本 1.1.0。題庫位置為 `src/data/questions.json`，中文正常。

## 1. 準備儲存庫

最簡單的方式是建立一個新的 GitHub 儲存庫，例如 `principal-quest-mobile`，避免與先前問號版本混用。將本資料夾的**內容**放在儲存庫根目錄，讓 `package.json` 直接位於根目錄，而非再包一層資料夾。

務必包含 `.github/workflows/deploy.yml`、`public`、`scripts`、`src`、`tests`、`e2e` 及設定檔。不要上傳 `node_modules`、本機學習備份或舊版 `dist`。Windows檔案總管中以點開頭的名稱也要一併上傳。

若沿用 `ahow188-design/Principal`，先備份舊專案及網站學習紀錄，再以本資料夾完整取代原始碼。不要混用舊版檔案，尤其要移除舊版才有的：

- `src/questions.json`
- `src/logic.ts`、`src/logic.test.ts`
- `src/style.css`
- `public/sw.js`（新版於建置後產生在dist，不能留舊版public/sw.js）
- 舊的 `package-lock.json`（屬於不同package.json，不可沿用）
- 其他重複的部署workflow；保留本次提供的 `.github/workflows/deploy.yml`。

本版使用不同於先前問號網站的資料結構／資料庫，不會自動轉換那個網站的舊紀錄，也不會刪除舊資料。請勿將舊版備份直接當作新版備份匯入。

## 2. 開啟 GitHub Pages

1. GitHub 儲存庫 → **Settings → Pages**。
2. 在 **Build and deployment → Source** 選擇 **GitHub Actions**。
3. 將本版上傳至 `main` 分支。若上傳時尚未開啟Pages，設定完成後可至Actions重新執行。
4. 開啟 **Actions → Verify and deploy Principal Quest**，選 **Run workflow**（若推送已觸發，可直接查看該次執行）。
5. 等待 `build` 和 `deploy` 都顯示綠色，再使用部署頁提供的網址。

自動流程會安裝Node 24、安裝依賴、檢查中文字、執行57項單元測試、完整型別檢查、建置，接著驗證手機版面、備份、離線與PWA路徑，最後才發布。任何一步失敗均不發布新版本。

建置路徑取自GitHub Pages設定，會自動適配 `/Principal/`、`/principal-quest-mobile/` 或自訂網域根目錄，不必手改程式。

如果沿用目前的帳號與 `Principal` 名稱，預期網址為：

`https://ahow188-design.github.io/Principal/`

**這是預期網址，不表示本次已完成遠端部署。** 以Actions或Settings → Pages顯示的實際網址為準。若失敗，查看紅色步驟的錯誤；瀏覽器測試診斷會保存在該次執行的 `browser-test-results` 附件。

目前未附偽造的lockfile：首次執行會使用 `npm install`，成功後產生的 `package-lock.json` 會作為 `dependency-lockfile` 附件提供。下載並提交至儲存庫根目錄後，後續流程改用 `npm ci`。

## 3. 電腦 Chrome 建立捷徑

開啟部署完成的HTTPS網址，先確認題庫中文正常及設定頁顯示「離線資源已準備完成」。

- 優先按網站設定內的「安裝到主畫面」，或Chrome網址列的安裝圖示。
- 若未出現提示，開啟Chrome右上角選單，找「投放、儲存及分享」中的「安裝網頁為應用程式」或「建立捷徑」；不同Chrome版本的文字可能不同。
- 若建立捷徑時提供「在視窗中開啟」，可勾選，之後從桌面或應用程式清單啟動。

不要將GitHub程式碼頁或ChatGPT下載頁建立成捷徑；要使用真正的Pages網站網址。

## 4. Samsung／Android Chrome 安裝

以手機Chrome開啟同一個HTTPS網站 → 網站設定「安裝到主畫面」，或Chrome選單「安裝應用程式／加到主畫面」。安裝後從主畫面開啟。

首次完成載入後才測試飛航模式。基本題庫與訓練可使用離線快取；語音辨識仍可能需要網路。請定期匯出備份，捷徑並不等於雲端同步。

## 本機測試GitHub子路徑（PowerShell）

```powershell
npm install
$env:BASE_PATH = '/Principal/'
npm run build
npm run test:e2e
npm run preview
```

開啟 `http://localhost:4173/Principal/`。若尚未安裝測試瀏覽器，先執行 `npx playwright install chromium`。Cloudflare根目錄部署則省略BASE_PATH，或設為 `/`。

## 驗證界線

此環境已通過57項單元測試及中文資料檢查；因套件站連線限制，完整Vite建置與實際瀏覽器測試尚未在此環境執行。已將這些必要驗收加入GitHub工作流程。遠端結果必須實際通過才能算部署成功，不能只看檔案已上傳。

官方參考：
- https://vite.dev/guide/static-deploy
- https://github.com/actions/configure-pages/blob/main/action.yml
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
