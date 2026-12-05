# Ejecuta la suite de agentes en Windows Terminal REAL y captura la pantalla final.
# La captura es una imagen de la ventana (PrintWindow), no texto redirigido.
# Uso:
#   powershell -ExecutionPolicy Bypass -File tests\agents\maintainability\scripts\capture-wt-runs.ps1
param([int]$TimeoutSeconds = 1800)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;

public static class WtCaptureAgentsNative
{
    public delegate bool EnumProc(IntPtr handle, IntPtr lParam);

    [DllImport("user32.dll")] private static extern bool EnumWindows(EnumProc callback, IntPtr lParam);
    [DllImport("user32.dll")] private static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] private static extern bool PrintWindow(IntPtr hWnd, IntPtr hdc, uint flags);
    [DllImport("user32.dll")] private static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
    [DllImport("user32.dll")] private static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] private static extern IntPtr SendMessage(IntPtr hWnd, uint message, IntPtr wParam, IntPtr lParam);

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }

    public static IntPtr FindByTitle(string part)
    {
        IntPtr found = IntPtr.Zero;
        EnumWindows((handle, lParam) =>
        {
            if (!IsWindowVisible(handle)) return true;
            var text = new StringBuilder(1024);
            GetWindowText(handle, text, text.Capacity);
            if (text.ToString().Contains(part)) { found = handle; return false; }
            return true;
        }, IntPtr.Zero);
        return found;
    }

    public static RECT Rect(IntPtr handle)
    {
        RECT rect;
        GetWindowRect(handle, out rect);
        return rect;
    }

    public static IntPtr Foreground() { return GetForegroundWindow(); }

    public static void RestoreFocus(IntPtr handle)
    {
        if (handle != IntPtr.Zero) SetForegroundWindow(handle);
    }

    // SW_SHOWNOACTIVATE: restores a minimized window without taking focus.
    public static void RestoreNoActivate(IntPtr handle)
    {
        if (handle != IntPtr.Zero) ShowWindow(handle, 4);
    }

    // PW_RENDERFULLCONTENT: captura contenido DirectX de Windows Terminal sin enfocar.
    public static bool CaptureWindow(IntPtr handle, IntPtr hdc)
    {
        return PrintWindow(handle, hdc, 2);
    }

    public static void Close(IntPtr handle)
    {
        SendMessage(handle, 0x0010 /* WM_CLOSE */, IntPtr.Zero, IntPtr.Zero);
    }
}
'@ -Language CSharp

$ROOT = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..")).Path
$SNAP_ROOT = Join-Path $ROOT "tests\agents\maintainability"
$TEMP = Join-Path $env:TEMP "opencode"
New-Item -ItemType Directory -Force -Path $SNAP_ROOT, $TEMP | Out-Null

$wt = "C:\Apps\wt\wt.exe"
if (-not (Test-Path $wt)) {
    $command = Get-Command wt.exe -ErrorAction Stop
    $wt = $command.Source
}

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$name = "agents"
$tag = "VERAUD-CAPTURE-AGENTS-$stamp"
$command = 'uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10'
$cwd = $ROOT
$sentinel = Join-Path $TEMP "wt-sentinel-agents-$stamp.txt"
$batch = Join-Path $TEMP "wt-run-agents-$stamp.cmd"
if (Test-Path $sentinel) { Remove-Item $sentinel -Force }
if (Test-Path $batch) { Remove-Item $batch -Force }

$cdLine = 'cd /d "' + $cwd + '"'
$sentinelLine = 'echo %EXITCODE% > "' + $sentinel + '"'
$lines = @(
    "@echo off",
    "title $tag",
    $cdLine,
    $command,
    "set EXITCODE=%ERRORLEVEL%",
    $sentinelLine,
    "echo.",
    "echo === CORRIDA FINALIZADA exit=%EXITCODE% ==="
)
Set-Content -Path $batch -Value $lines -Encoding ASCII

function Get-DistinctColors($bitmap) {
    $colors = @()
    for ($x = 8; $x -lt $bitmap.Width; $x += [math]::Max(1, [int]($bitmap.Width / 40))) {
        for ($y = 8; $y -lt $bitmap.Height; $y += [math]::Max(1, [int]($bitmap.Height / 25))) {
            $colors += $bitmap.GetPixel($x, $y).ToArgb()
        }
    }
    return (($colors | Sort-Object -Unique)).Count
}

function Save-Capture($handle) {
    $width, $height = 0, 0
    for ($attempt = 1; $attempt -le 5; $attempt++) {
        $rect = [WtCaptureAgentsNative]::Rect($handle)
        $x = [math]::Max(0, $rect.Left)
        $y = [math]::Max(0, $rect.Top)
        $right = [math]::Min([System.Windows.Forms.SystemInformation]::VirtualScreen.Right, $rect.Right)
        $bottom = [math]::Min([System.Windows.Forms.SystemInformation]::VirtualScreen.Bottom, $rect.Bottom)
        $width = $right - $x
        $height = $bottom - $y
        if ($width -ge 400 -and $height -ge 300) { break }
        [WtCaptureAgentsNative]::RestoreNoActivate($handle)
        Start-Sleep -Milliseconds 500
    }
    if ($width -lt 400 -or $height -lt 300) { throw "Rect de ventana inválido: ${width}x${height}" }

    $full = Join-Path $SNAP_ROOT "$name-screenshot.png"
    $bitmap = $null
    $captured = $false
    for ($attempt = 1; $attempt -le 3; $attempt++) {
        $bitmap = New-Object System.Drawing.Bitmap($width, $height)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        $hdc = $graphics.GetHdc()
        $captured = [WtCaptureAgentsNative]::CaptureWindow($handle, $hdc)
        $graphics.ReleaseHdc($hdc)
        $graphics.Dispose()
        if ($captured -and (Get-DistinctColors $bitmap) -ge 8) { break }
        Start-Sleep -Milliseconds 500
    }
    if (-not $captured) { throw "PrintWindow falló para el handle $handle" }
    $bitmap.Save($full, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
    return @([pscustomobject]@{ file = "$name-screenshot.png"; width = $width; height = $height; scale = 1 })
}

Write-Host "Captura real de Windows Terminal -> $SNAP_ROOT"
$started = Get-Date
Write-Host "[$name] abriendo WT y ejecutando: $command"
$launchArgs = @("--title", $tag, "-d", $cwd, "cmd", "/k", "`"$batch`"")
Write-Host "[$name] launch: $wt $($launchArgs -join ' ')"
Start-Process -FilePath $wt -ArgumentList $launchArgs | Out-Null

$handle = [IntPtr]::Zero
for ($attempt = 0; $attempt -lt 100 -and $handle -eq [IntPtr]::Zero; $attempt++) {
    $handle = [WtCaptureAgentsNative]::FindByTitle($tag)
    if ($handle -eq [IntPtr]::Zero) { Start-Sleep -Milliseconds 100 }
}
if ($handle -eq [IntPtr]::Zero) { $handle = [WtCaptureAgentsNative]::FindByTitle("pytest") }
if ($handle -eq [IntPtr]::Zero) { throw "No se encontró la ventana WT para $name" }
[WtCaptureAgentsNative]::RestoreNoActivate($handle)

$deadline = $started.AddSeconds([math]::Min($TimeoutSeconds, 1800))
while (-not (Test-Path $sentinel)) {
    if ((Get-Date) -gt $deadline) {
        [WtCaptureAgentsNative]::Close($handle)
        throw "Timeout esperando a $name"
    }
    Start-Sleep -Milliseconds 500
}
$exitCode = (Get-Content $sentinel -Raw).Trim()
Start-Sleep -Milliseconds 4000

$images = Save-Capture $handle
[WtCaptureAgentsNative]::Close($handle)

$metadata = [pscustomobject]@{
    app = $name
    tag = $tag
    command = $command
    cwd = $cwd
    startedAt = $started.ToString("o")
    capturedAt = (Get-Date).ToString("o")
    exitCode = $exitCode
    captureMethod = "Windows Terminal window -> PrintWindow(PW_RENDERFULLCONTENT), sin enfocar"
    images = $images
}
$metadata | ConvertTo-Json -Depth 6 | Set-Content -Path (Join-Path $SNAP_ROOT "$name-metadata.json") -Encoding UTF8
Write-Host "[$name] captura final: $SNAP_ROOT\$name-screenshot.png (exit=$exitCode)"

$source = Join-Path $SNAP_ROOT "$name-screenshot.png"
if (Test-Path $source) {
    $image = [System.Drawing.Image]::FromFile($source)
    $combined = New-Object System.Drawing.Bitmap($image.Width, $image.Height)
    $graphics = [System.Drawing.Graphics]::FromImage($combined)
    $graphics.Clear([System.Drawing.Color]::White)
    $graphics.DrawImage($image, 0, 0)
    $graphics.Dispose()
    $combined.Save((Join-Path $SNAP_ROOT "summary-all.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    $combined.Dispose()
    $image.Dispose()
    Write-Host "Resumen unico: tests/agents/maintainability/summary-all.png"
}

Remove-Item $batch, $sentinel -Force -ErrorAction SilentlyContinue
