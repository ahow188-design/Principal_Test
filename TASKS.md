# 實作清單
- [x] 先制定 PRD 與實作計畫
- [x] 專案、型別與十題 JSON 原始碼
- [x] 八階段訓練與語音輸入原始碼
- [x] IndexedDB、複習排程與 XP 原始碼
- [x] 題庫搜尋收藏編輯、匯入匯出、備份還原原始碼
- [x] PWA manifest、Service Worker產生器及手機版面原始碼
- [x] 核心與匯入驗證單元測試57項通過
- [x] Playwright手機與離線驗收腳本
- [x] 本機、Cloudflare Pages、Android操作文件
- [ ] npm install：環境DNS／網路限制，ENOTFOUND
- [ ] 完整型別檢查：缺少未安裝的tsc，受阻
- [ ] npm run build：缺少依賴，受阻
- [ ] Playwright端到端測試實際執行：待建置成功
- [ ] Android真機語音／安裝／離線驗收
- [ ] Cloudflare實際部署（交付部署方法，未部署）

## 後續迭代
- [ ] 每領域5題，共60題的題庫擴充與人工校對
- [ ] 手機友善的欄位式題目編輯
- [ ] 跨分頁寫入鎖與IndexedDB分表增量保存

- [x] 修正每日推薦優先順序與未完成錯題翌日複習
- [x] 匯入驗證改為無第三方依賴，加入損毀資料與關聯檢查
- [x] 提供 Windows Verify.cmd 一鍵驗證入口

## v1.1.0 GitHub／Chrome安裝
- [x] GitHub Actions：安裝、型別、單元測試、build、瀏覽器驗收後才部署
- [x] BASE_PATH同步支援根目錄與儲存庫子路徑
- [x] manifest相對路徑及Chrome電腦／Android安裝說明
- [x] Service Worker依站點隔離快取、離線首頁回退
- [x] UTF-8與題庫問號檢查，57項測試通過
- [x] 提供GITHUB-UPLOAD.md，上傳與舊版替換步驟
- [ ] 使用者上傳後的GitHub Actions完整執行結果
