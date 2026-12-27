# 心理博弈卡牌對戰｜視覺筆記多人連線版

完整實作《基礎規則手冊 v1.2》與五大專屬特性：《月華一 v1.1》、《審判一 v1.1》、《星宿一 v1.1》、《時序一 v1.0》、《善惡一 v1.1》的 1v1 網頁對戰與測試平台。

## 特色
- **視覺筆記手繪風格**：暖白點陣筆記紙底、黑筆手繪墨線、冷灰陰影、招牌金黃色螢光筆與摺耳絲帶標題。
- **四種對戰／測試模式**：
  - 單人對戰 AI
  - 雙人熱座對戰（附換手遮蔽幕）
  - 雙邊測試沙盒（自由切換 A/B 並調整血量與資源）
  - **🌐 遠端多人對戰（WebSocket 權威伺服器）**：支援 4 碼房號、邀請連結（`?room=XXXX`）、秘密暗置防偷看、25 秒心跳保活、斷線自動重連與雙方確認進下一輪。

## 一鍵部署到雲端固定網址（Render 免費方案）

本專案已內附 `render.yaml` 與 `Dockerfile`（含 `/health` 健康檢查與 WebSocket `/ws` 支援）：

1. 點擊下方連結（或至 Render Dashboard → **New +** → **Blueprint** 選擇此 Repo）：
   - `https://render.com/deploy?repo=https://github.com/asdqwezxcrty138-stack/sketchnote-card-duel`
2. 確認建立服務後等待約 1 分鐘建置完成，即可獲得永久的 `https://sketchnote-card-duel.onrender.com` 固定網址。

## 本機執行與測試
```bash
npm install
npm test                # 執行 20 項規則範例單元測試
node tests/multiplayer.test.mjs  # 執行 WebSocket 雙端連線測試
npm start               # 啟動本機伺服器 (http://127.0.0.1:4173)
npm run host:public     # 本機啟動並透過 Cloudflare Tunnel 產生臨時公開連結
```
