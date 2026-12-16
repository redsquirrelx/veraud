@echo off
setlocal
set "SUITE_ROOT=%~dp0"
set "REPO_ROOT=%SUITE_ROOT%..\..\..\"
uv run --directory "%REPO_ROOT%agent-server" python "%SUITE_ROOT%scripts\run-langsmith-metrics.py" %*
set "CODE=%ERRORLEVEL%"
uv run --directory "%REPO_ROOT%agent-server" python "%REPO_ROOT%tests\agents\scripts\enrich-langsmith-metrics.py" --recent-hours 2
uv run --directory "%REPO_ROOT%agent-server" python "%REPO_ROOT%tests\agents\scripts\clean-artifact-paths.py"
node "%SUITE_ROOT%scripts\build-report.mjs"
exit /b %CODE%
