# setup_env.ps1 - prepara el entorno compartido de Veraud para desarrollo o demo local.
# Uso:
#   .\scripts\setup_env.ps1              # entorno completo, incluido E2E; migraciones dev
#   .\scripts\setup_env.ps1 -Ci          # migraciones deploy, para CI o demo local de produccion
#   .\scripts\setup_env.ps1 -SkipE2E     # omitir dependencias y navegador de E2E
param(
    [switch]$Ci,
    [switch]$SkipE2E
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root ".env"
$template = Join-Path $root ".env.template"

function Assert-Tool {
    param([string]$Name)

    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "No se encontró '$Name' en PATH. Instálalo antes de continuar."
    }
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
            throw "$Description terminó con código $LASTEXITCODE."
        }
    }
    finally {
        Set-Location -LiteralPath $previous
    }
}

if (-not (Test-Path -LiteralPath $template)) {
    throw "Falta la plantilla de configuración: $template"
}

foreach ($tool in @("uv", "fnm", "pnpm")) {
    Assert-Tool -Name $tool
}

if (-not (Test-Path -LiteralPath $envFile)) {
    Copy-Item -LiteralPath $template -Destination $envFile
    Write-Host "Creado .env desde .env.template." -ForegroundColor Green
}
else {
    Write-Host ".env ya existe; no se modifica." -ForegroundColor Green
}

Write-Host "`n==> Instalando runtimes" -ForegroundColor Cyan
Invoke-Step -Description "Python 3.13" -WorkingDirectory $root -Command @("uv", "python", "install", "3.13")
Invoke-Step -Description "Node según .nvmrc" -WorkingDirectory $root -Command @("fnm", "install")
& fnm use
if ($LASTEXITCODE -ne 0) {
    throw "fnm use terminó con código $LASTEXITCODE."
}

$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$agentServer = Join-Path $root "agent-server"
$e2e = Join-Path $root "e2e"

Invoke-Step -Description "Dependencias del backend" -WorkingDirectory $backend -Command @("pnpm", "install", "--frozen-lockfile")
Invoke-Step -Description "Cliente de Prisma" -WorkingDirectory $backend -Command @("pnpm", "prisma", "generate")

$migrate = if ($Ci) {
    @("pnpm", "prisma", "migrate", "deploy")
}
else {
    @("pnpm", "prisma", "migrate", "dev")
}
Invoke-Step -Description "Migraciones de la base de datos" -WorkingDirectory $backend -Command $migrate

Invoke-Step -Description "Dependencias del frontend" -WorkingDirectory $frontend -Command @("pnpm", "install", "--frozen-lockfile")
Invoke-Step -Description "Dependencias del agent-server" -WorkingDirectory $agentServer -Command @("uv", "sync", "--locked")

if (-not $SkipE2E) {
    Invoke-Step -Description "Dependencias de E2E" -WorkingDirectory $e2e -Command @("pnpm", "install", "--frozen-lockfile")
    Invoke-Step -Description "Navegador de Playwright" -WorkingDirectory $e2e -Command @("pnpm", "exec", "playwright", "install", "chromium")
}
else {
    Write-Host "`nE2E omitido (-SkipE2E)." -ForegroundColor Yellow
}

Write-Host "`n#### Entorno listo. ####" -ForegroundColor Green
Write-Host "Siguiente paso: .\scripts\run-dev.ps1"
