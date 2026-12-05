param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$RunnerArguments
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$AgentsRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$RepoRoot = (Resolve-Path (Join-Path $AgentsRoot "..\..\..")).Path
$env:AGENTS_ROOT = $AgentsRoot
$env:REPO_ROOT = $RepoRoot
$env:NO_COLOR = "1"
$env:FORCE_COLOR = "0"

function Write-Status([string]$Message) {
  Write-Host "[agents] $Message"
}

function Test-PinnedVersion([string]$Name, [string]$VersionOutput) {
  switch ($Name) {
    "node" { return $VersionOutput.Trim() -eq "v26.12.1" }
    "uv" { return $VersionOutput -match "\b0\.13\.5\b" }
    "git" { return $VersionOutput -match "\b2\.56\.0\b" }
    default { return $false }
  }
}

# Usa la herramienta del sistema si coincide con la versión fijada; si no,
# reutiliza el runtime local de black-box en vez de descargar otra copia.
function Resolve-PinnedTool([string]$Name) {
  $available = Get-Command $Name -ErrorAction SilentlyContinue
  if ($available) {
    $version = & $available.Source --version 2>$null
    if (Test-PinnedVersion $Name ([string]$version)) { return $available.Source }
    Write-Status "$Name ($version) no coincide con la versión fijada; buscando runtime local."
  }
  $runtime = Join-Path $RepoRoot "tests\black-box\.runtime\tools\$Name"
  $candidates = @(
    (Join-Path $runtime "$Name.exe"),
    (Join-Path $runtime "cmd\$Name.exe"),
    (Join-Path $runtime "bin\$Name.exe")
  )
  foreach ($candidate in $candidates) {
    if (-not (Test-Path $candidate)) { continue }
    $version = & $candidate --version 2>$null
    if (Test-PinnedVersion $Name ([string]$version)) {
      $env:PATH = "$(Split-Path -Parent $candidate);$env:PATH"
      return $candidate
    }
  }
  throw "$Name no está disponible en la versión fijada. Instala la versión esperada o el runtime de tests/black-box."
}

try {
  $node = Resolve-PinnedTool "node"
  [void](Resolve-PinnedTool "uv")
  [void](Resolve-PinnedTool "git")

  Push-Location $RepoRoot
  try {
    Write-Status "Ejecutando suite de agentes, informe, verificación y captura real de Windows Terminal..."
    & $node "tests/agents/maintainability/scripts/run-and-report.mjs" @RunnerArguments "--verify" "--with-captures"
    if ($LASTEXITCODE -ne 0) { throw "run-and-report.mjs terminó con código $LASTEXITCODE" }
  } finally {
    Pop-Location
  }
  Write-Status "Informe final: tests/agents/maintainability/agent-tests-report.md"
  exit 0
} catch {
  Write-Error $_
  exit 1
}
