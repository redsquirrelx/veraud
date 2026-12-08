param(
    [string]$Output,
    [switch]$Open
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$e2e = Join-Path $root "e2e"
$nodeArgs = @("manual/build-data-dictionary.mjs")

if ($Output) {
    $nodeArgs += "--output=$Output"
}

pnpm --dir $e2e exec node @nodeArgs
if ($LASTEXITCODE -ne 0) {
    throw "La generación del diccionario de datos falló con código $LASTEXITCODE."
}

if ($Open) {
    $pdf = if ($Output) {
        if ([System.IO.Path]::IsPathRooted($Output)) { $Output } else { Join-Path $root $Output }
    } else {
        Join-Path $root "docs\data-dictionary.pdf"
    }
    Start-Process -FilePath $pdf
}
