@echo off
REM Doble clic para iniciar el servidor local de La Arboleda
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause
