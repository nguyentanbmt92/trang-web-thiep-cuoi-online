@echo off
chcp 65001 >nul
title In An Tan Nguyen - Xem thu tren may
echo Dang khoi dong... trinh duyet se tu mo trang tao thiep.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause
