@echo off
setlocal
set "UNITS_ROOT=%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%UNITS_ROOT%runner\bootstrap.ps1" %*
exit /b %ERRORLEVEL%
