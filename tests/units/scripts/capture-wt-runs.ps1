# Ejecuta las suites unitarias en Windows Terminal REAL y captura la pantalla final.
# La captura es una imagen de la ventana (CopyFromScreen), no texto redirigido.
# Uso:
#   powershell -ExecutionPolicy Bypass -File tests\units\scripts\capture-wt-runs.ps1
#   powershell -ExecutionPolicy Bypass -File ... -Only backend
param([string]$Only = "", [int]$TimeoutSeconds = 900)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public static class WtCaptureNative
{
    public delegate bool EnumProc(IntPtr handle, IntPtr lParam);

    [DllImport("user32.dll")] private static extern bool EnumWindows(EnumProc callback, IntPtr lParam);
    [DllImport("user32.dll")] private static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] private static extern bool PrintWindow(IntPtr hWnd, IntPtr hdc, uint flags);
    [DllImport("user32.dll")] private static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
    [DllImport("user32.dll")] private static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr hWnd);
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

    // PW_RENDERFULLCONTENT: captura contenido DirectX de Windows Terminal sin enfocar la ventana.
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

$ROOT = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
$SNAP_ROOT = Join-Path $ROOT "tests\units"
$TEMP = Join-Path $env:TEMP "opencode"
New-Item -ItemType Directory -Force -Path $SNAP_ROOT, $TEMP | Out-Null

$wt = "C:\Apps\wt\wt.exe"
if (-not (Test-Path $wt)) {
    $command = Get-Command wt.exe -ErrorAction Stop
    $wt = $command.Source
}

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$apps = @(
    @{
        Name = "backend"
        Cwd = Join-Path $ROOT "backend"
        Command = 'node --import tsx --test --test-reporter=spec "../tests/units/backend/**/*.test.ts"'
        TitleHint = "node --import tsx"
        Extra = 'set NODE_PATH=' + (Join-Path $ROOT "backend\node_modules")
        Timeout = 900
    },
    @{
        Name = "frontend"
        Cwd = Join-Path $ROOT "frontend"
        Command = 'node node_modules/vitest/vitest.mjs run --dir ../tests/units/frontend < nul'
        TitleHint = "vitest"
        Extra = ''
        Timeout = 900
    },
    @{
        Name = "agent-server"
        Cwd = $ROOT
        Command = 'uv run --directory agent-server python -m pytest ../tests/units/agent-server --ignore=../tests/units/agent-server/repository_runtime/test_retry_hints.py --tb=no -q'
        TitleHint = "pytest"
        Extra = ''
        Timeout = 1800
    }
)

function Get-DistinctColors($bitmap) {
    $colors = @()
    for ($x = 8; $x -lt $bitmap.Width; $x += [math]::Max(1, [int]($bitmap.Width / 40))) {
        for ($y = 8; $y -lt $bitmap.Height; $y += [math]::Max(1, [int]($bitmap.Height / 25))) {
            $colors += $bitmap.GetPixel($x, $y).ToArgb()
        }
    }
    return (($colors | Sort-Object -Unique)).Count
}

function Save-Capture($handle, $directory, $name) {
    $rect = [WtCaptureNative]::Rect($handle)
    $x = [math]::Max(0, $rect.Left)
    $y = [math]::Max(0, $rect.Top)
    $right = [math]::Min([System.Windows.Forms.SystemInformation]::VirtualScreen.Right, $rect.Right)
    $bottom = [math]::Min([System.Windows.Forms.SystemInformation]::VirtualScreen.Bottom, $rect.Bottom)
    $width = $right - $x
    $height = $bottom - $y
    if ($width -lt 400 -or $height -lt 300) {
        throw "Rect de ventana inválido: ${width}x${height}"
    }

    $full = Join-Path $directory "$name-screenshot.png"
    $bitmap = $null
    for ($attempt = 1; $attempt -le 3; $attempt++) {
        $bitmap = New-Object System.Drawing.Bitmap($width, $height)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        $hdc = $graphics.GetHdc()
        $captured = [WtCaptureNative]::CaptureWindow($handle, $hdc)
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

Write-Host "Capturas reales de Windows Terminal -> $SNAP_ROOT"

foreach ($app in $apps) {
    if ($Only -and $app.Name -ne $Only) { continue }

    $tag = "VERAUD-CAPTURE-$($app.Name)-$stamp"
    $directory = $SNAP_ROOT
    $sentinel = Join-Path $TEMP "wt-sentinel-$($app.Name)-$stamp.txt"
    $batch = Join-Path $TEMP "wt-run-$($app.Name)-$stamp.cmd"
    if (Test-Path $sentinel) { Remove-Item $sentinel -Force }
    if (Test-Path $batch) { Remove-Item $batch -Force }

    $cdLine = 'cd /d "' + $app.Cwd + '"'
    $sentinelLine = 'echo %EXITCODE% > "' + $sentinel + '"'
    $lines = @("@echo off", "title $tag", $cdLine)
    if ($app.Extra) { $lines += $app.Extra }
    $lines += $app.Command
    $lines += "set EXITCODE=%ERRORLEVEL%"
    $lines += $sentinelLine
    $lines += "echo."
    $lines += "echo === CORRIDA FINALIZADA exit=%EXITCODE% ==="
    Set-Content -Path $batch -Value $lines -Encoding ASCII

    $started = Get-Date
    $previousFocus = [WtCaptureNative]::Foreground()
    Write-Host "[$($app.Name)] abriendo WT y ejecutando: $($app.Command)"
    $launchArgs = @("--title", $tag, "-d", $app.Cwd, "cmd", "/k", "`"$batch`"")
    Write-Host "[$($app.Name)] launch: $wt $($launchArgs -join ' ')"
    Start-Process -FilePath $wt -ArgumentList $launchArgs | Out-Null

    # npx/pytest cambian el título de la pestaña, así que se toma el HWND en cuanto aparece.
    $handle = [IntPtr]::Zero
    for ($attempt = 0; $attempt -lt 100 -and $handle -eq [IntPtr]::Zero; $attempt++) {
        $handle = [WtCaptureNative]::FindByTitle($tag)
        if ($handle -eq [IntPtr]::Zero) { Start-Sleep -Milliseconds 100 }
    }
    if ($handle -eq [IntPtr]::Zero) { $handle = [WtCaptureNative]::FindByTitle($app.TitleHint) }
    if ($handle -eq [IntPtr]::Zero) { throw "No se encontró la ventana WT para $($app.Name)" }
    [WtCaptureNative]::RestoreFocus($previousFocus)

    $deadline = $started.AddSeconds([math]::Min($app.Timeout, $TimeoutSeconds))
    while (-not (Test-Path $sentinel)) {
        if ((Get-Date) -gt $deadline) {
            [WtCaptureNative]::Close($handle)
            throw "Timeout esperando a $($app.Name)"
        }
        Start-Sleep -Milliseconds 500
    }
    $exitCode = (Get-Content $sentinel -Raw).Trim()
    Start-Sleep -Milliseconds 4000

    $images = Save-Capture $handle $directory $app.Name
    [WtCaptureNative]::Close($handle)

    $metadata = [pscustomobject]@{
        app = $app.Name
        tag = $tag
        command = $app.Command
        cwd = $app.Cwd
        startedAt = $started.ToString("o")
        capturedAt = (Get-Date).ToString("o")
        exitCode = $exitCode
        captureMethod = "Windows Terminal window -> PrintWindow(PW_RENDERFULLCONTENT), sin enfocar"
        images = $images
    }
    $metadata | ConvertTo-Json -Depth 6 | Set-Content -Path (Join-Path $directory "$($app.Name)-metadata.json") -Encoding UTF8
    Write-Host "[$($app.Name)] captura final: $directory\$($app.Name)-screenshot.png (exit=$exitCode)"
    Remove-Item $batch, $sentinel -Force -ErrorAction SilentlyContinue
}

# Una única imagen con el resumen final de las tres corridas, apiladas.
$sourceImages = @()
foreach ($appName in @("backend", "frontend", "agent-server")) {
    $file = Join-Path $SNAP_ROOT "$appName-screenshot.png"
    if (Test-Path $file) { $sourceImages += [System.Drawing.Image]::FromFile($file) }
}
if ($sourceImages.Count -gt 0) {
    $combinedWidth = [int]($sourceImages | ForEach-Object { $_.Width } | Measure-Object -Maximum).Maximum
    $combinedHeight = [int]($sourceImages | ForEach-Object { $_.Height } | Measure-Object -Sum).Sum
    $combined = New-Object System.Drawing.Bitmap($combinedWidth, $combinedHeight)
    $combinedGraphics = [System.Drawing.Graphics]::FromImage($combined)
    $combinedGraphics.Clear([System.Drawing.Color]::White)
    $offset = 0
    foreach ($image in $sourceImages) {
        $combinedGraphics.DrawImage($image, 0, $offset)
        $offset += $image.Height
        $image.Dispose()
    }
    $combinedGraphics.Dispose()
    $combined.Save((Join-Path $SNAP_ROOT "summary-all.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    $combined.Dispose()
    Write-Host "Resumen unico: tests/units/summary-all.png"
}
