@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在啟動【心理博弈卡牌對戰】遠端多人伺服器與公網連線通道...
node scripts/host-public.mjs
pause
