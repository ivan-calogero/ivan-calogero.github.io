@echo off
cd /d "%~dp0"
node music-index.mjs
if errorlevel 1 echo Aggiornamento non completato. Verifica che Node.js sia installato.
pause
