@echo off
chcp 65001 >nul
title BAR AURA - 手機連線伺服器
cls
echo ================================================================
echo    ✦ BAR AURA 調酒心理測驗 - 正在啟動手機連線伺服器 ✦
echo ================================================================
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
if %errorlevel% neq 0 (
    echo.
    echo 伺服器啟動失敗或已結束。
    pause
)
