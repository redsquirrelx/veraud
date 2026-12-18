param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$RunnerArguments
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$RepoRoot = (Resolve-Path (Join-Path $Root "..\..")).Path
$Runtime = Join-Path $Root ".runtime"
$Tools = Join-Path $Runtime "tools"
$env:BLACK_BOX_ROOT = $Root
$env:BLACK_BOX_RUNTIME = $Runtime

function Write-Status([string]$Message) {
  Write-Host "[black-box] $Message"
}

function Invoke-Checked([string]$File, [string[]]$Arguments, [string]$WorkingDirectory) {
  Write-Status "Running $([IO.Path]::GetFileName($File)) $($Arguments -join ' ')"
  Push-Location $WorkingDirectory
  try {
    & $File @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Command failed with exit code ${LASTEXITCODE}: $File" }
  } finally {
    Pop-Location
  }
}

function Test-SupportedToolVersion([string]$Name, [string]$VersionOutput) {
  switch ($Name) {
    "node" { return $VersionOutput.Trim() -eq "v26.12.1" }
    "uv" { return $VersionOutput -match "\b0\.13\.5\b" }
    "git" { return $VersionOutput -match "\b2\.56\.0" }
    default { return $false }
  }
}

# Node: usa el del sistema si coincide con la versión fijada; si no, lo instala
# con fnm (el toolchain lo prepara scripts/setup_env.ps1).
function Resolve-Node {
  $Available = Get-Command node -ErrorAction SilentlyContinue
  if ($Available) {
    $VersionOutput = & node --version 2>$null
    if (Test-SupportedToolVersion "node" ([string]$VersionOutput)) { return }
    Write-Status "node ($VersionOutput) does not match the pinned tool version; installing it with fnm."
  }
  if (-not (Get-Command fnm -ErrorAction SilentlyContinue)) {
    throw "Node v26.12.1 is required and fnm is not available. Run scripts/setup_env.ps1 first."
  }
  & fnm install 26.12.1
  if ($LASTEXITCODE -ne 0) { throw "fnm install 26.12.1 failed with exit code $LASTEXITCODE." }
  $FnmDir = if ($env:FNM_DIR) { $env:FNM_DIR } else { Join-Path $env:APPDATA "fnm" }
  $NodeExe = @(
    Get-ChildItem (Join-Path $FnmDir "node-versions") -Directory -Filter "v26.12.1" -ErrorAction SilentlyContinue |
      ForEach-Object { Join-Path $_.FullName "installation\node.exe" } |
      Where-Object { Test-Path $_ }
  )[0]
  if (-not $NodeExe) { throw "fnm installed Node but v26.12.1 was not found under $FnmDir." }
  $env:PATH = "$(Split-Path -Parent $NodeExe);$env:PATH"
}

# uv y Git los instala el setup del repositorio; aquí solo se valida su versión.
function Ensure-SystemTool([string]$Name, [string]$Pinned) {
  $Available = Get-Command $Name -ErrorAction SilentlyContinue
  if (-not $Available) { throw "$Name is not available. Run scripts/setup_env.ps1 first." }
  $VersionOutput = & $Name --version 2>$null
  if (-not (Test-SupportedToolVersion $Name ([string]$VersionOutput))) {
    throw "$Name ($VersionOutput) does not match the pinned version ($Pinned). Run scripts/setup_env.ps1 first."
  }
}

try {
  New-Item -ItemType Directory -Force -Path $Runtime, $Tools, (Join-Path $Runtime "cache") | Out-Null
  $env:npm_config_cache = Join-Path $Runtime "cache\npm"
  $env:pnpm_config_store_dir = Join-Path $Runtime "cache\pnpm-store"
  $env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $Tools "playwright-browsers"

  Ensure-Tool "node" "node.exe" "https://nodejs.org/dist/v26.12.1/win-x64/node-v26.12.1-win-x64.zip" "node-v26.12.1.zip" "node-v26.12.1-win-x64"
  Ensure-Tool "uv" "uv.exe" "https://github.com/astral-sh/uv/releases/download/0.13.5/uv-x86_64-pc-windows-msvc.zip" "uv-0.13.5.zip" ""
  Ensure-Tool "git" "cmd\git.exe" "https://github.com/git-for-windows/git/releases/download/v2.56.0.windows.1/MinGit-2.56.0-64-bit.zip" "mingit-2.56.0.zip" ""

  $Node = (Get-Command node -ErrorAction SilentlyContinue).Source
  if (-not $Node) { $Node = Join-Path $Tools "node\node.exe" }
  $LocalPnpm = Join-Path $Tools "pnpm\node_modules\.bin\pnpm.cmd"
  if (-not (Test-Path $LocalPnpm)) {
    Write-Status "Bootstrapping local pnpm 12.15.0."
    New-Item -ItemType Directory -Force -Path (Join-Path $Tools "pnpm") | Out-Null
    $NpmCli = Join-Path (Split-Path -Parent $Node) "node_modules\npm\bin\npm-cli.js"
    if (Test-Path $NpmCli) {
      & $Node $NpmCli install --prefix (Join-Path $Tools "pnpm") --no-audit --no-fund pnpm@12.15.0
    } elseif (Get-Command npm -ErrorAction SilentlyContinue) {
      & npm install --prefix (Join-Path $Tools "pnpm") --no-audit --no-fund pnpm@12.15.0
    } else {
      throw "The Node.js runtime is available, but npm is missing; local pnpm cannot be bootstrapped."
    }
    if ($LASTEXITCODE -ne 0) { throw "Unable to bootstrap local pnpm (exit code $LASTEXITCODE)." }
  }
  $env:PATH = "$(Split-Path -Parent $LocalPnpm);$env:PATH"
  if (-not (Test-Path $LocalPnpm)) { throw "pnpm is unavailable after local bootstrap." }

  $env:UV_CACHE_DIR = Join-Path $Runtime "cache\uv"
  $env:UV_PYTHON_INSTALL_DIR = Join-Path $Tools "python"
  $env:UV_PYTHON_BIN_DIR = Join-Path $Tools "python-bin"
  $env:UV_PROJECT_ENVIRONMENT = Join-Path $Runtime "venvs\agent-server"
  New-Item -ItemType Directory -Force -Path $env:UV_PROJECT_ENVIRONMENT | Out-Null

  $DependencyProjects = @(
    @{ Path = $Root; Name = "black-box" },
    @{ Path = (Join-Path $RepoRoot "backend"); Name = "backend" },
    @{ Path = (Join-Path $RepoRoot "frontend"); Name = "frontend" }
  )
  foreach ($Project in $DependencyProjects) {
    $LockPath = Join-Path $Project.Path "pnpm-lock.yaml"
    if (-not (Test-Path $LockPath)) { throw "Missing dependency lockfile: $LockPath" }
    Invoke-Checked "pnpm" @("install", "--frozen-lockfile", "--prefer-offline") $Project.Path
  }
  Invoke-Checked "pnpm" @("exec", "playwright", "install", "chromium") $Root
  $AgentServer = Join-Path $RepoRoot "agent-server"
  Invoke-Checked "uv" @("python", "install", "3.13") $AgentServer
  Invoke-Checked "uv" @("sync", "--locked", "--python", "3.13", "--project", $AgentServer) $AgentServer

  $PrismaClient = Join-Path $RepoRoot "backend\src\generated\prisma\client.ts"
  $PrismaSchema = Join-Path $RepoRoot "backend\prisma\schema.prisma"
  if (-not (Test-Path $PrismaClient) -or (Get-Item $PrismaSchema).LastWriteTimeUtc -gt (Get-Item $PrismaClient).LastWriteTimeUtc) {
    Invoke-Checked "pnpm" @("exec", "prisma", "generate") (Join-Path $RepoRoot "backend")
  }

  $env:PATH = "$(Join-Path $Tools 'node');$env:PATH"
  $Runner = Join-Path $Root "runner\run.mjs"
  $InvocationStartedAt = [DateTime]::UtcNow
  & $Node $Runner @RunnerArguments
  $RunnerExit = $LASTEXITCODE

  $Results = Join-Path $Root "artifacts"
  $Report = Join-Path $Results "playwright-results.json"
  $ExecutionManifest = Join-Path $Results "execution.json"
  $HasCurrentReport = $false
  if ((Test-Path $Report) -and (Test-Path $ExecutionManifest)) {
    # Artifacts carry no dates: freshness is read from the manifest file time.
    $PublishedWrite = (Get-Item -LiteralPath $ExecutionManifest).LastWriteTimeUtc
    $HasCurrentReport = $PublishedWrite -ge $InvocationStartedAt.AddSeconds(-2)
  }
  if ($HasCurrentReport -and -not ($RunnerArguments -contains "--test")) {
    Write-Status "Generating Spanish PDF report from this execution's artifacts."
    & uv run --no-project --python 3.13 python (Join-Path $Root "runner\reporting\generate_pdf.py") --results $Results
    if ($LASTEXITCODE -ne 0) { throw "PDF generation failed with exit code $LASTEXITCODE." }
  } elseif ($HasCurrentReport -and ($RunnerArguments -contains "--test")) {
    $FeatureIndex = [Array]::IndexOf($RunnerArguments, "--test") + 1
    $Feature = $RunnerArguments[$FeatureIndex]
    $PartialPdf = Join-Path $Results "partial-$Feature-report.pdf"
    & uv run --no-project --python 3.13 python (Join-Path $Root "runner\reporting\generate_pdf.py") --results $Results --feature $Feature --output $PartialPdf
    if ($LASTEXITCODE -ne 0) { throw "Partial PDF generation failed with exit code $LASTEXITCODE." }
  } elseif (-not $HasCurrentReport) {
    Write-Status "No report was published for this invocation. Previous reports were preserved and no PDF was regenerated."
  }
  exit $RunnerExit
} catch {
  [Console]::Error.WriteLine("Black-box setup or execution failed: $($_.Exception.Message)")
  exit 1
}
