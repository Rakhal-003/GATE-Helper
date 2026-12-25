@echo off
cd /d "%~dp0"
echo Visit http://127.0.0.1:8080/#studio
where py >nul 2>&1
if errorlevel 1 (
 python -m http.server 8080 --bind 127.0.0.1 --directory dist
) else (
 py -m http.server 8080 --bind 127.0.0.1 --directory dist
)
pause
