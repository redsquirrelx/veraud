@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\runner\bootstrap.ps1" --only=frontend %*
exit /b %ERRORLEVEL%
