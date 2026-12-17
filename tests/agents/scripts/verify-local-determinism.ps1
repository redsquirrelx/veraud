# Verifica que la suite local (LLM simulado) produce artefactos idénticos en
# dos corridas dentro del working tree y en dos corridas sobre un clon limpio
# de HEAD con el overlay del working tree.
#
# Uso:
#   powershell -NoProfile -ExecutionPolicy Bypass -File tests\agents\scripts\verify-local-determinism.ps1 -Suite finding-test-generation
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("finding-test-generation", "testability-probe")]
    [string]$Suite
)

$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
$Artifacts = "tests\agents\$Suite\local-llm-simulado\artifacts"
$Files = @("agents.json", "agents.log", "agents.junit.xml", "run.log")

function Get-ArtifactHashes([string]$Base) {
    $hashes = [ordered]@{}
    foreach ($file in $Files) {
        $path = Join-Path $Base $file
        if (-not (Test-Path $path)) { throw "Falta el artefacto: $path" }
        $hashes[$file] = (Get-FileHash -Algorithm SHA256 $path).Hash
    }
    return $hashes
}

function Show-Hashes([string]$Label, $Hashes) {
    Write-Host "[$Label]"
    foreach ($key in $Hashes.Keys) { Write-Host ("  {0,-16} {1}" -f $key, $Hashes[$key].Substring(0, 16)) }
}

function Compare-Hashes($Expected, $Actual, [string]$Label) {
    $problems = @()
    foreach ($key in $Expected.Keys) {
        if ($Expected[$key] -ne $Actual[$key]) { $problems += $key }
    }
    if ($problems.Count) { throw "$Label difiere en: $($problems -join ', ')" }
    Write-Host "$Label OK: artefactos idénticos."
}

function Invoke-Suite([string]$Directory) {
    Push-Location $Directory
    try {
        & cmd /c "tests\agents\$Suite\local-llm-simulado\run.cmd"
        if ($LASTEXITCODE -ne 0) { throw "run.cmd terminó con código $LASTEXITCODE en $Directory" }
    } finally {
        Pop-Location
    }
    return Get-ArtifactHashes (Join-Path $Directory $Artifacts)
}

Write-Host "=== Working tree ==="
Invoke-Suite $Root | Out-Null
$treeFirst = Get-ArtifactHashes (Join-Path $Root $Artifacts)
Invoke-Suite $Root | Out-Null
$treeSecond = Get-ArtifactHashes (Join-Path $Root $Artifacts)
Show-Hashes "working-tree #1" $treeFirst
Compare-Hashes $treeFirst $treeSecond "working-tree #1 vs #2"

Write-Host "=== Clon limpio + overlay ==="
$Clone = Join-Path $env:TEMP ("veraud-clean-clone-" + [guid]::NewGuid().ToString("N").Substring(0, 8))
git clone --quiet --no-hardlinks $Root $Clone
if ($LASTEXITCODE -ne 0) { throw "git clone falló" }

try {
    $status = git -C $Root status --porcelain -uall --no-renames
    foreach ($line in $status) {
        if (-not $line.Trim()) { continue }
        $code = $line.Substring(0, 2)
        $relative = $line.Substring(3).Trim().Trim('"')
        $source = Join-Path $Root $relative
        $target = Join-Path $Clone $relative
        if ($code -match "D") {
            if (Test-Path $target) { Remove-Item -Recurse -Force $target }
            continue
        }
        New-Item -ItemType Directory -Force (Split-Path -Parent $target) | Out-Null
        Copy-Item -Recurse -Force $source $target
    }
    # La suite local está ignorada por git: se copia explícitamente.
    $localSource = Join-Path $Root "tests\agents\$Suite\local-llm-simulado"
    $localTarget = Join-Path $Clone "tests\agents\$Suite\local-llm-simulado"
    Copy-Item -Recurse -Force $localSource $localTarget

    # El clon no tiene .venv (ignorado): se enlaza el del working tree y se
    # evita que uv sincronice/modifique el entorno original.
    $venv = Join-Path $Clone "agent-server\.venv"
    New-Item -ItemType Junction -Path $venv -Target (Join-Path $Root "agent-server\.venv") | Out-Null
    $env:UV_NO_SYNC = "1"
    try {
        Invoke-Suite $Clone | Out-Null
        $cloneFirst = Get-ArtifactHashes (Join-Path $Clone $Artifacts)
        Invoke-Suite $Clone | Out-Null
        $cloneSecond = Get-ArtifactHashes (Join-Path $Clone $Artifacts)
    } finally {
        Remove-Item Env:\UV_NO_SYNC -ErrorAction SilentlyContinue
    }
    Show-Hashes "clean-clone #1" $cloneFirst
    Compare-Hashes $cloneFirst $cloneSecond "clean-clone #1 vs #2"
    Compare-Hashes $treeFirst $cloneFirst "working-tree vs clean-clone"
    Write-Host "DETERMINISMO OK ($Suite): 2 corridas en el working tree y 2 en clon limpio con artefactos idénticos."
} finally {
    $venv = Join-Path $Clone "agent-server\.venv"
    if (Test-Path $venv) { & cmd /c "rmdir `"$venv`"" > $null 2>&1 }
    if (Test-Path $Clone) {
        & cmd /c "attrib -r /s /d `"$Clone\*`"" > $null 2>&1
        & cmd /c "rmdir /s /q `"$Clone`"" > $null 2>&1
    }
}
exit 0
