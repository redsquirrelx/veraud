@echo off
setlocal
set "AGENTS_ROOT=%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%AGENTS_ROOT%runner\bootstrap.ps1" %*
exit /b %ERRORLEVEL%
