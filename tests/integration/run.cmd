@echo off
setlocal
set "INTEGRATION_ROOT=%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%INTEGRATION_ROOT%runner\bootstrap.ps1" %*
exit /b %ERRORLEVEL%
