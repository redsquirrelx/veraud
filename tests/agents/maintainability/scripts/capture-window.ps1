# Captura una ventana existente (p. ej. el navegador con sesion de LangSmith)
# con PrintWindow, navegando antes si se indica. Uso:
#   capture-window.ps1 -Title "LangSmith" -Output <png> [-Url <url>] [-Click "0.25,0.40"]
param(
    [Parameter(Mandatory = $true)][string]$Title,
    [Parameter(Mandatory = $true)][string]$Output,
    [string]$Url,
    [string]$Click,
    [string]$Keys,
    [int]$WaitSeconds = 12
)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class WindowCaptureNative
{
    public delegate bool EnumProc(IntPtr handle, IntPtr lParam);
    [DllImport("user32.dll")] private static extern bool EnumWindows(EnumProc callback, IntPtr lParam);
    [DllImport("user32.dll")] private static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] private static extern bool PrintWindow(IntPtr hWnd, IntPtr hdc, uint flags);
    [DllImport("user32.dll")] private static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] private static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] private static extern void mouse_event(uint flags, uint dx, uint dy, uint data, IntPtr extra);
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
    public static RECT Rect(IntPtr handle) { RECT rect; GetWindowRect(handle, out rect); return rect; }
    public static bool Focus(IntPtr handle)
    {
        ShowWindow(handle, 3);
        return SetForegroundWindow(handle);
    }
    public static bool Capture(IntPtr handle, IntPtr hdc) { return PrintWindow(handle, hdc, 2); }
    public static void ClickAt(int x, int y)
    {
        SetCursorPos(x, y);
        System.Threading.Thread.Sleep(120);
        mouse_event(0x0002, 0, 0, 0, IntPtr.Zero);
        System.Threading.Thread.Sleep(120);
        mouse_event(0x0004, 0, 0, 0, IntPtr.Zero);
    }
}
'@ -Language CSharp

$handle = [WindowCaptureNative]::FindByTitle($Title)
if ($handle -eq [IntPtr]::Zero) { throw "Ventana no encontrada: $Title" }
[void][WindowCaptureNative]::Focus($handle)
Start-Sleep -Seconds 1

if ($Url) {
    # Pegar desde el portapapeles es más fiable que teclear la URL completa.
    Set-Clipboard -Value $Url
    [System.Windows.Forms.SendKeys]::SendWait("^l")
    Start-Sleep -Milliseconds 300
    [System.Windows.Forms.SendKeys]::SendWait("^v")
    [System.Windows.Forms.SendKeys]::SendWait("{ENTER}")
    Start-Sleep -Seconds $WaitSeconds
}

$rect = [WindowCaptureNative]::Rect($handle)
if ($Click) {
    $parts = $Click.Split(",")
    $x = [int]($rect.Left + [double]$parts[0] * ($rect.Right - $rect.Left))
    $y = [int]($rect.Top + [double]$parts[1] * ($rect.Bottom - $rect.Top))
    [WindowCaptureNative]::ClickAt($x, $y)
    Start-Sleep -Seconds 3
    $rect = [WindowCaptureNative]::Rect($handle)
}

if ($Keys) {
    [System.Windows.Forms.SendKeys]::SendWait($Keys)
    Start-Sleep -Seconds 4
}

$width = $rect.Right - $rect.Left
$height = $rect.Bottom - $rect.Top
$bitmap = New-Object System.Drawing.Bitmap $width, $height
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$hdc = $graphics.GetHdc()
try { $ok = [WindowCaptureNative]::Capture($handle, $hdc) } finally { $graphics.ReleaseHdc($hdc) }
if (-not $ok) { throw "PrintWindow fallo" }
$bitmap.Save($Output, [System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose(); $bitmap.Dispose()
Write-Host "Captura: $Output (${width}x${height})"
