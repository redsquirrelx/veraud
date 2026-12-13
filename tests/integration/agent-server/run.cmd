@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\runner\bootstrap.ps1" --only=agent-server %*
exit /b %ERRORLEVEL%
