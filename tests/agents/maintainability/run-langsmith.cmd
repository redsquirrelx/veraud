@echo off
setlocal
set "SUITE_ROOT=%~dp0"
set "REPO_ROOT=%SUITE_ROOT%..\..\..\"
uv run --directory "%REPO_ROOT%agent-server" python "%SUITE_ROOT%scripts\run-langsmith-metrics.py" %*
exit /b %ERRORLEVEL%
