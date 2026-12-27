# 心理博弈卡牌對戰｜視覺筆記多人連線版

完整實作《基礎規則手冊 v1.2》與五大專屬特性：《月華一 v1.1》、《審判一 v1.1》、《星宿一 v1.1》、《時序一 v1.0》、《善惡一 v1.1》的 1v1 網頁對戰與測試平台。

## 線上即時遊玩（GitHub Pages・免冷啟動 1 秒內開啟）
- **固定網址**：https://asdqwezxcrty138-stack.github.io/sketchnote-card-duel/

## Firebase Realtime Database 遠端即時連線設定
1. 至 [Firebase Console](https://console.firebase.google.com/) 建立專案 → 左側 **Build → Realtime Database** → 建立資料庫（建議選新加坡 `asia-southeast1`，以測試模式啟動）。
2. 將 [firebase.database.rules.json](./firebase.database.rules.json) 的規則貼到 Firebase Realtime Database 的 **Rules** 分頁並發佈。
3. 複製資料庫網址（`https://<你的專案>-default-rtdb.asia-southeast1.firebasedatabase.app`）：
   - **立即試玩**：直接貼進網頁內「🌐 遠端多人對戰 → 🔥 Firebase 設定」欄位即可開房，邀請連結會自動帶給朋友。
   - **永久免填寫**：將該網址填入 [src/net/firebase-config.js](./src/net/firebase-config.js) 的 `databaseURL` 並推送到 `main`，GitHub Pages 更新後所有玩家打開網址就能直接連機。

## 本機開發與測試
```bash
npm install
npm test                         # 執行 20 項規則範例單元測試
node tests/multiplayer.test.mjs  # 執行 WebSocket 雙端連線測試
npm start                        # 啟動本機伺服器 (http://127.0.0.1:4173)
```
