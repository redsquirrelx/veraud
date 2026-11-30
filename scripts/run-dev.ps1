# run-dev.ps1 - arranca agent-server, backend y frontend con sus perfiles dev.
# Cada servicio se abre en su propia ventana; cerrarla detiene ese servicio.
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root ".env"

function Get-EnvValue {
    param([string]$Name, [string]$Default)

    $content = Get-Content -LiteralPath $envFile -Raw
    $pattern = "(?m)^\s*$([regex]::Escape($Name))\s*=\s*([^\r\n]+)"
    $match = [regex]::Match($content, $pattern)
    if ($match.Success) {
        return $match.Groups[1].Value.Trim()
    }
    return $Default
}

function Get-EnvPort {
    param([string]$Name, [int]$Default)

    $raw = Get-EnvValue -Name $Name -Default "$Default"
    $port = 0
    if (-not [int]::TryParse($raw, [ref]$port) -or $port -lt 1 -or $port -gt 65535) {
        throw "$Name debe ser un puerto valido (valor: '$raw')."
    }
    return $port
}

function Start-DevWindow {
    param(
        [string]$Name,
        [string[]]$Command,
        [string]$WorkingDirectory,
        [string]$Url
    )

    $arguments = @($Command | Select-Object -Skip 1)
    $process = Start-Process -FilePath $Command[0] -ArgumentList $arguments `
        -WorkingDirectory $WorkingDirectory -PassThru

    return [pscustomobject]@{
        Servicio = $Name
        PID      = $process.Id
        URL      = $Url
    }
}

if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Falta $envFile. Ejecuta primero scripts/setup_dev_env.ps1 desde la raiz del repo."
}

foreach ($tool in @("uv", "pnpm")) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "No se encontro '$tool' en PATH. Ejecuta scripts/setup_dev_env.ps1."
    }
}

if (Get-Command fnm -ErrorAction SilentlyContinue) {
    Write-Host "Seleccionando la version de Node configurada por fnm..." -ForegroundColor Cyan
    & fnm use
    if ($LASTEXITCODE -ne 0) {
        throw "fnm use fallo con codigo $LASTEXITCODE."
    }
}

$portFrontend = Get-EnvPort -Name "PORT_FRONTEND" -Default 7500
$portBackend = Get-EnvPort -Name "PORT_BACKEND" -Default 7501
$portAgentServer = Get-EnvPort -Name "PORT_AGENTSERVER" -Default 7502

Write-Host "Perfiles dev:" -ForegroundColor Cyan
Write-Host "  agent-server : uv run dev"
Write-Host "  backend      : pnpm run dev (predev -> docs:ws:prepare)"
Write-Host "  frontend     : pnpm run dev"
Write-Host ""

$services = @(
    (Start-DevWindow -Name "agent-server" -Command @("uv", "run", "dev") `
        -WorkingDirectory (Join-Path $root "agent-server") `
        -Url "http://localhost:$portAgentServer"),
    (Start-DevWindow -Name "backend" -Command @("pnpm", "run", "dev") `
        -WorkingDirectory (Join-Path $root "backend") `
        -Url "http://localhost:$portBackend/docs"),
    (Start-DevWindow -Name "frontend" -Command @("pnpm", "run", "dev") `
        -WorkingDirectory (Join-Path $root "frontend") `
        -Url "http://localhost:$portFrontend")
)

$services | Format-Table -AutoSize
Write-Host "Tres ventanas abiertas. Cierra una ventana para detener ese servicio." -ForegroundColor Green
