param(
    [ValidateSet("md", "pdf", "docx", "all")]
    [string]$Format = "all",
    [switch]$RegenerateImages,
    [switch]$Open
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$e2e = Join-Path $root "e2e"
$manualDir = Join-Path $root "manual"
$previousScreenshots = $env:VERAUD_MANUAL_SCREENSHOTS

try {
    if ($RegenerateImages) {
        Write-Host "Regenerando capturas del manual desde el stack E2E aislado..." -ForegroundColor Cyan
        $env:VERAUD_MANUAL_SCREENSHOTS = "1"
        pnpm --dir $e2e exec playwright test tests/manual-screenshots.spec.ts
        if ($LASTEXITCODE -ne 0) { throw "La regeneración de capturas falló con código $LASTEXITCODE." }
    }

    Write-Host "Generando manuales ($Format)..." -ForegroundColor Cyan
    pnpm --dir $e2e exec node "manual/build-manual.mjs" "--format=$Format"
    if ($LASTEXITCODE -ne 0) { throw "La generación del manual falló con código $LASTEXITCODE." }

    if ($Open) {
        $openFilter = if ($Format -eq "docx") { "*.docx" } else { "*.pdf" }
        Get-ChildItem -LiteralPath $manualDir -Filter $openFilter | ForEach-Object {
            Start-Process -FilePath $_.FullName
        }
    }
}
finally {
    $env:VERAUD_MANUAL_SCREENSHOTS = $previousScreenshots
}
