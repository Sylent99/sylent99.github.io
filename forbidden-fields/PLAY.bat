@echo off
rem Manca: serves this folder and opens it in the browser (needs Python).
rem The server starts FIRST and we wait for it, so the browser never races the port.
cd /d "%~dp0"
start "" /min python -m http.server 8018
powershell -NoProfile -Command "for ($i=0; $i -lt 50; $i++) { try { Invoke-WebRequest -UseBasicParsing http://localhost:8018/ -OutFile $null; exit 0 } catch { Start-Sleep -Milliseconds 200 } }; exit 1"
start "" "http://localhost:8018/forbidden-fields/?v=%RANDOM%"
