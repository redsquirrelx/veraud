@echo off
setlocal
set "BLACK_BOX_ROOT=%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%BLACK_BOX_ROOT%runner\bootstrap.ps1" %*
exit /b %ERRORLEVEL%
