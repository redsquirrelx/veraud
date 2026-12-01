# run-prod.ps1 - arranca agent-server, backend y frontend con perfiles de produccion.
# Es una demo local del build de produccion: sin reload/watch, con migraciones deploy,
# docs WS preparados y frontend servido desde frontend/dist con vite preview.
# Cada servicio se abre en su propia ventana; cerrarla detiene ese servicio.
param(
    [switch]$SkipMigrate,
    [switch]$SkipBuild
)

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

function Invoke-Step {
    param(
        [string]$Description,
        [string]$WorkingDirectory,
        [string[]]$Command
    )

    Write-Host "`n==> $Description" -ForegroundColor Cyan
    $previous = Get-Location
    try {
        Set-Location -LiteralPath $WorkingDirectory
        $arguments = @($Command | Select-Object -Skip 1)
        & $Command[0] @arguments
        if ($LASTEXITCODE -ne 0) {
            throw "$Description termino con codigo $LASTEXITCODE."
        }
    }
    finally {
        Set-Location -LiteralPath $previous
    }
}

function Start-ProdWindow {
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
    Invoke-Step -Description "Seleccion de Node" -WorkingDirectory $root -Command @("fnm", "use")
}

$portFrontend = Get-EnvPort -Name "PORT_FRONTEND" -Default 7500
$portBackend = Get-EnvPort -Name "PORT_BACKEND" -Default 7501
$portAgentServer = Get-EnvPort -Name "PORT_AGENTSERVER" -Default 7502

$smoke = if (Test-Path Env:AGENT_SERVER_SMOKE_MODELS) {
    $env:AGENT_SERVER_SMOKE_MODELS
} else {
    Get-EnvValue -Name "AGENT_SERVER_SMOKE_MODELS" -Default ""
}
if ($smoke -notin @("", "0", "false", "False", "FALSE")) {
    throw "AGENT_SERVER_SMOKE_MODELS=$smoke no es valido en modo produccion. Comentalo en $envFile."
}

if (-not $SkipBuild) {
    $viteBackend = Get-EnvValue -Name "VITE_BACKEND_URL" -Default ""
    $viteAgentServer = Get-EnvValue -Name "VITE_AGENT_SERVER_URL" -Default ""
    if (($portBackend -ne 7501 -and $viteBackend -eq "") -or
        ($portAgentServer -ne 7502 -and $viteAgentServer -eq "")) {
        throw "Los puertos no son los defaults. Define VITE_BACKEND_URL y VITE_AGENT_SERVER_URL en $envFile antes de compilar."
    }
}

$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$agentServer = Join-Path $root "agent-server"

if ($SkipBuild -and -not (Test-Path -LiteralPath (Join-Path $frontend "dist/index.html"))) {
    throw "No existe frontend/dist/index.html. Ejecuta sin -SkipBuild para generar el build."
}

Write-Host "Perfiles de produccion (demo local):" -ForegroundColor Cyan
Write-Host "  agent-server : uvicorn sin reload"
Write-Host "  backend      : tsx sin watch (docs WS preparados)"
Write-Host "  frontend     : vite preview sobre frontend/dist"
Write-Host ""

if (-not $SkipMigrate) {
    Invoke-Step -Description "Migraciones de la base de datos (deploy)" `
        -WorkingDirectory $backend -Command @("pnpm", "prisma", "migrate", "deploy")
}
else {
    Write-Host "`nMigraciones omitidas (-SkipMigrate)." -ForegroundColor Yellow
}

Invoke-Step -Description "Documentacion WS (generar, validar, comprobar)" `
    -WorkingDirectory $backend -Command @("pnpm", "run", "docs:ws:prepare")

if (-not $SkipBuild) {
    Invoke-Step -Description "Build del frontend" `
        -WorkingDirectory $frontend -Command @("pnpm", "build")
}
else {
    Write-Host "`nBuild del frontend omitido (-SkipBuild); se usara frontend/dist existente." -ForegroundColor Yellow
}

$services = @(
    (Start-ProdWindow -Name "agent-server" `
        -Command @("uv", "run", "uvicorn", "server.main:app", "--host", "localhost", "--port", "$portAgentServer") `
        -WorkingDirectory $agentServer `
        -Url "http://localhost:$portAgentServer/docs"),
    (Start-ProdWindow -Name "backend" `
        -Command @("pnpm", "exec", "tsx", "./src/index.ts") `
        -WorkingDirectory $backend `
        -Url "http://localhost:$portBackend/docs"),
    (Start-ProdWindow -Name "frontend" `
        -Command @("pnpm", "exec", "vite", "preview", "--port", "$portFrontend", "--strictPort") `
        -WorkingDirectory $frontend `
        -Url "http://localhost:$portFrontend")
)

$services | Format-Table -AutoSize
Write-Host "Tres ventanas abiertas. Cierra una ventana para detener ese servicio." -ForegroundColor Green
Write-Host "Espera unos segundos antes de comprobar las URLs." -ForegroundColor Green
