# run-test-report.ps1 - ejecuta todas las suites y genera docs/test-results.md con logs crudos.
# -ReportOnly regenera el Markdown a partir de los logs ya capturados.
param([switch]$ReportOnly)

if ($args -contains "-ReportOnly") { $ReportOnly = $true }
Write-Host "Modo: $(if ($ReportOnly) { 'solo informe' } else { 'ejecucion completa' })"

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Continue"

$root = Split-Path -Parent $PSScriptRoot
$logsDir = Join-Path $root "docs\test-results"
$reportPath = Join-Path $root "docs\test-results.md"
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$agentServer = Join-Path $root "agent-server"
$e2e = Join-Path $root "e2e"

New-Item -ItemType Directory -Force -Path $logsDir | Out-Null

Remove-Item Env:VERAUD_E2E_LIVE -ErrorAction SilentlyContinue
Remove-Item Env:AGENT_SERVER_SMOKE_MODELS -ErrorAction SilentlyContinue

$specs = @(
    @{ Name = "Backend · pruebas"; LogName = "backend-test"; Command = @("pnpm", "test"); Dir = $backend },
    @{ Name = "Backend · lint"; LogName = "backend-lint"; Command = @("pnpm", "run", "lint"); Dir = $backend },
    @{ Name = "Backend · tipos"; LogName = "backend-tsc"; Command = @("pnpm", "exec", "tsc", "--noEmit"); Dir = $backend },
    @{ Name = "Agent-server · suite completa"; LogName = "agent-server-full"; Command = @("uv", "run", "--directory", "agent-server", "pytest", "tests/", "-q"); Dir = $root },
    @{ Name = "Agent-server · catálogo sin test_retry_hints"; LogName = "agent-server-catalog"; Command = @("uv", "run", "--directory", "agent-server", "pytest", "tests/", "--ignore=tests/repository_runtime/test_retry_hints.py", "-q"); Dir = $root },
    @{ Name = "Agent-server · Ruff"; LogName = "agent-server-ruff"; Command = @("uv", "run", "--directory", "agent-server", "ruff", "check", "src/server", "tests"); Dir = $root },
    @{ Name = "Frontend · pruebas"; LogName = "frontend-test"; Command = @("npm", "run", "test", "--", "--run"); Dir = $frontend },
    @{ Name = "Frontend · build"; LogName = "frontend-build"; Command = @("npm", "run", "build"); Dir = $frontend },
    @{ Name = "Frontend · lint"; LogName = "frontend-lint"; Command = @("npm", "run", "lint"); Dir = $frontend },
    @{ Name = "E2E · Playwright"; LogName = "e2e-test"; Command = @("pnpm", "test"); Dir = $e2e }
)

function Get-Duration {
    param([string]$Content)

    $secondsMatch = [regex]::Match($Content, 'in\s+(\d+(?:\.\d+)?)s')
    if ($secondsMatch.Success) {
        return [math]::Round([double]::Parse($secondsMatch.Groups[1].Value, [Globalization.CultureInfo]::InvariantCulture), 1)
    }
    $durationMatch = [regex]::Match($Content, 'Duration\s+(\d+(?:\.\d+)?)s')
    if ($durationMatch.Success) {
        return [math]::Round([double]::Parse($durationMatch.Groups[1].Value, [Globalization.CultureInfo]::InvariantCulture), 1)
    }
    $minutesMatch = [regex]::Match($Content, '\((\d+(?:\.\d+)?)m\)')
    if ($minutesMatch.Success) {
        return [math]::Round([double]::Parse($minutesMatch.Groups[1].Value, [Globalization.CultureInfo]::InvariantCulture) * 60, 1)
    }
    return "—"
}

function Get-Detail {
    param([string]$Content)

    $lines = $Content -split "`r?`n"
    $patterns = @(
        "^\s*\d+ failed,\s*\d+ passed",
        "^\s*Tests\s+\d+ failed",
        "^\s*Test Files\s+\d+ failed",
        "^\s*#\s*(pass|fail)\s+\d+",
        "^\s*Found\s+\d+\s+error",
        "problems \(\d+ error",
        "error TS\d+",
        "^\s*29 passed"
    )
    foreach ($pattern in $patterns) {
        foreach ($line in $lines) {
            if ($line -match $pattern -and $line -notmatch "Ô|â|Ã") {
                $value = $line.Trim()
                if ($value.Length -gt 200) {
                    $value = $value.Substring(0, 200) + "…"
                }
                return $value
            }
        }
    }
    return "ver log"
}

$steps = [System.Collections.Generic.List[object]]::new()

function Invoke-Logged {
    param(
        [string]$Name,
        [string]$LogName,
        [string]$WorkingDirectory,
        [string[]]$Command
    )

    $logPath = Join-Path $logsDir "$LogName.log"
    $arguments = @($Command | Select-Object -Skip 1)
    $startedAt = Get-Date
    Write-Host "`n==> $Name" -ForegroundColor Cyan

    $previous = Get-Location
    try {
        Set-Location -LiteralPath $WorkingDirectory
        & $Command[0] @arguments 2>&1 | Tee-Object -FilePath $logPath
        $exitCode = $LASTEXITCODE
    }
    finally {
        Set-Location -LiteralPath $previous
    }
    if ($null -eq $exitCode) {
        $exitCode = 0
    }

    $endedAt = Get-Date
    Add-Content -LiteralPath $logPath -Value "`nEXIT_CODE=$exitCode"
    $content = Get-Content -LiteralPath $logPath -Raw

    $steps.Add([pscustomobject]@{
        Name     = $Name
        Command  = ($Command -join " ")
        ExitCode = $exitCode
        Seconds  = [math]::Round(($endedAt - $startedAt).TotalSeconds, 1)
        Detail   = Get-Detail -Content $content
        Log      = "test-results/$LogName.log"
    }) | Out-Null
}

if ($ReportOnly) {
    $durationMap = @{}
    if (Test-Path -LiteralPath $reportPath) {
        foreach ($line in Get-Content -LiteralPath $reportPath) {
            if ($line -match "^\|\s*([^|]+?)\s*\|.*\|\s*\d+\s*\|\s*([\d.]+)\s*\|") {
                $durationMap[$Matches[1].Trim()] = [double]$Matches[2]
            }
        }
    }
    foreach ($spec in $specs) {
        $logPath = Join-Path $logsDir "$($spec.LogName).log"
        if (-not (Test-Path -LiteralPath $logPath)) {
            throw "Falta el log: $logPath"
        }
        $content = Get-Content -LiteralPath $logPath -Raw
        $exitMatch = [regex]::Match($content, "EXIT_CODE=(\d+)")
        $exitCode = if ($exitMatch.Success) { [int]$exitMatch.Groups[1].Value } else { -1 }
        $seconds = if ($durationMap.ContainsKey($spec.Name) -and $durationMap[$spec.Name] -gt 0) { $durationMap[$spec.Name] } else { Get-Duration -Content $content }
        $steps.Add([pscustomobject]@{
            Name     = $spec.Name
            Command  = ($spec.Command -join " ")
            ExitCode = $exitCode
            Seconds  = $seconds
            Detail   = Get-Detail -Content $content
            Log      = "test-results/$($spec.LogName).log"
        }) | Out-Null
    }
}
else {
    foreach ($spec in $specs) {
        Invoke-Logged -Name $spec.Name -LogName $spec.LogName -WorkingDirectory $spec.Dir -Command $spec.Command
    }
}

$ok = @($steps | Where-Object { $_.ExitCode -eq 0 }).Count
$failed = @($steps | Where-Object { $_.ExitCode -ne 0 }).Count
$generated = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

$lines = @(
    "# Resultados completos de pruebas",
    "",
    "Generado: $generated.",
    "",
    "Se ejecutaron todas las suites disponibles. Los códigos de salida y las salidas completas se conservan sin ocultar fallos. Cada fila enlaza a su log crudo.",
    "",
    "Resumen: **$ok** pasos correctos, **$failed** pasos con código de salida distinto de cero.",
    "",
    "## Ejecución",
    "",
    "| Suite | Comando | Resultado | Código | Duración (s) | Detalle | Log |",
    "| --- | --- | --- | ---: | ---: | --- | --- |"
)
foreach ($step in $steps) {
    $result = if ($step.ExitCode -eq 0) { "OK" } else { "FALLÓ" }
    $command = $step.Command.Replace("|", "\|")
    $detail = $step.Detail.Replace("|", "\|")
    $lines += "| $($step.Name) | ``$command`` | $result | $($step.ExitCode) | $($step.Seconds) | $detail | [$($step.Log)]($($step.Log)) |"
}

$lines += @(
    "",
    "## Resultados negativos",
    ""
)
$negativeSteps = @($steps | Where-Object { $_.ExitCode -ne 0 })
if ($negativeSteps.Count -eq 0) {
    $lines += "No se registraron códigos de salida fallidos."
}
else {
    $lines += "Los siguientes pasos terminaron con código distinto de cero. No se reclaman como éxitos; el log contiene el mensaje completo."
    $lines += ""
    $lines += "| Suite | Código | Detalle | Log |"
    $lines += "| --- | ---: | --- | --- |"
    foreach ($step in $negativeSteps) {
        $detail = $step.Detail.Replace("|", "\|")
        $lines += "| $($step.Name) | $($step.ExitCode) | $detail | [$($step.Log)]($($step.Log)) |"
    }
}

$lines += @(
    "",
    "## No ejecutado",
    "",
    "- Pruebas E2E *live* (`VERAUD_E2E_LIVE`): requieren acceso a red y se dejaron explícitamente desactivadas.",
    "- Rutas con modelos reales: no se invocaron proveedores ni se usaron credenciales de auditoría.",
    "",
    "## Notas",
    "",
    "Los fallos se documentan con su salida real. Este reporte no los corrige, no los reclasifica como éxito y no aplica recuentos tolerados que los oculten."
)

[System.IO.File]::WriteAllText($reportPath, ($lines -join "`n") + "`n", (New-Object System.Text.UTF8Encoding $false))

Write-Host "`nReporte: $reportPath" -ForegroundColor Green
Write-Host "Pasos correctos: $ok; con fallo: $failed"
