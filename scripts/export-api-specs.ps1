# export-api-specs.ps1 - exporta las especificaciones de API de los servicios en ejecución.
# Uso: .\scripts\export-api-specs.ps1
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root ".env"
$outDir = Join-Path $root "docs\api"

function Get-EnvValue {
    param([string]$Name, [string]$Default)

    if (-not (Test-Path -LiteralPath $envFile)) {
        return $Default
    }
    $content = Get-Content -LiteralPath $envFile -Raw
    $match = [regex]::Match($content, "(?m)^\s*$([regex]::Escape($Name))\s*=\s*([^\r\n]+)")
    if ($match.Success) {
        return $match.Groups[1].Value.Trim()
    }
    return $Default
}

function Get-SpecText {
    param([string]$Name, [string]$Url)

    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 20
    }
    catch {
        throw "No se pudo obtener $Name desde $Url. Ejecuta primero .\scripts\run-dev.ps1."
    }
    if ([int]$response.StatusCode -ne 200) {
        throw "$Name respondió HTTP $($response.StatusCode)."
    }
    return [string]$response.Content
}

function Write-TextFile {
    param([string]$Path, [string]$Content)

    if (-not $Content.EndsWith("`n")) {
        $Content += "`n"
    }
    [System.IO.File]::WriteAllText($Path, $Content, (New-Object System.Text.UTF8Encoding $false))
}

function Format-Md {
    param($Value)

    if ($null -eq $Value) {
        return ""
    }
    return ([string]$Value).Replace("|", "\|").Replace("`r", " ").Replace("`n", " ")
}

function Get-Operations {
    param($Spec, [string]$Service)

    $rows = @()
    foreach ($pathEntry in $Spec.paths.PSObject.Properties) {
        foreach ($methodEntry in $pathEntry.Value.PSObject.Properties) {
            $method = $methodEntry.Name.ToUpperInvariant()
            if ($method -notin @("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD", "TRACE")) {
                continue
            }
            $operation = $methodEntry.Value
            $parameters = @()
            if ($operation.parameters) {
                foreach ($parameter in $operation.parameters) {
                    $location = if ($parameter.'in') { [string]$parameter.'in' } else { "" }
                    if ($location) {
                        $parameters += "$($parameter.name) [$location]"
                    }
                    else {
                        $parameters += [string]$parameter.name
                    }
                }
            }
            if ($operation.requestBody) {
                $parameters += "cuerpo"
            }
            $responses = @()
            if ($operation.responses) {
                foreach ($responseEntry in $operation.responses.PSObject.Properties) {
                    $responses += $responseEntry.Name
                }
            }
            $tags = if ($operation.tags) { $operation.tags -join ", " } else { "" }
            $summary = if ($operation.summary) { [string]$operation.summary } else { "" }
            $rows += [pscustomobject]@{
                Servicio   = $Service
                Metodo     = $method
                Ruta       = $pathEntry.Name
                Etiqueta   = $tags
                Resumen    = $summary
                Parametros = $parameters -join ", "
                Respuestas = $responses -join ", "
            }
        }
    }
    return $rows
}

$portBackend = Get-EnvValue -Name "PORT_BACKEND" -Default "7501"
$portAgent = Get-EnvValue -Name "PORT_AGENTSERVER" -Default "7502"

$backendText = Get-SpecText -Name "OpenAPI del backend" -Url "http://localhost:$portBackend/docs/json"
$agentText = Get-SpecText -Name "OpenAPI del agent-server" -Url "http://localhost:$portAgent/openapi.json"
$asyncText = Get-SpecText -Name "AsyncAPI del backend" -Url "http://localhost:$portBackend/docs/ws/spec"

try {
    $backendSpec = $backendText | ConvertFrom-Json
    $agentSpec = $agentText | ConvertFrom-Json
}
catch {
    throw "Una de las especificaciones JSON no es válida: $($_.Exception.Message)"
}

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

Write-TextFile -Path (Join-Path $outDir "backend-openapi.json") -Content $backendText
Write-TextFile -Path (Join-Path $outDir "agent-server-openapi.json") -Content $agentText
Write-TextFile -Path (Join-Path $outDir "backend-asyncapi.yaml") -Content $asyncText

$backendRows = Get-Operations -Spec $backendSpec -Service "backend"
$agentRows = Get-Operations -Spec $agentSpec -Service "agent-server"

$index = @(
    "# Índice de especificaciones de API",
    "",
    "Instantánea generada por ``scripts/export-api-specs.ps1``. La fuente de verdad siguen siendo los portales en vivo de cada servicio.",
    "",
    "## Backend",
    "",
    "Especificación cruda: [backend-openapi.json](backend-openapi.json). WebSocket: [backend-asyncapi.yaml](backend-asyncapi.yaml).",
    "",
    "| Método | Ruta | Etiqueta | Resumen | Parámetros | Respuestas |",
    "| --- | --- | --- | --- | --- | --- |"
)
foreach ($row in $backendRows) {
    $index += "| $(Format-Md $row.Metodo) | $(Format-Md $row.Ruta) | $(Format-Md $row.Etiqueta) | $(Format-Md $row.Resumen) | $(Format-Md $row.Parametros) | $(Format-Md $row.Respuestas) |"
}
$index += @(
    "",
    "## Agent-server",
    "",
    "Especificación cruda: [agent-server-openapi.json](agent-server-openapi.json).",
    "",
    "| Método | Ruta | Etiqueta | Resumen | Parámetros | Respuestas |",
    "| --- | --- | --- | --- | --- | --- |"
)
foreach ($row in $agentRows) {
    $index += "| $(Format-Md $row.Metodo) | $(Format-Md $row.Ruta) | $(Format-Md $row.Etiqueta) | $(Format-Md $row.Resumen) | $(Format-Md $row.Parametros) | $(Format-Md $row.Respuestas) |"
}
Write-TextFile -Path (Join-Path $outDir "indice.md") -Content ($index -join "`n")

$readme = @(
    "# Especificaciones de API exportadas",
    "",
    "Este directorio contiene instantáneas generadas, no una fuente de verdad independiente. Para consultar la API actual usa los portales ``/docs`` de cada servicio.",
    "",
    "- ``backend-openapi.json``: contrato HTTP del backend.",
    "- ``backend-asyncapi.yaml``: contrato WebSocket del backend.",
    "- ``agent-server-openapi.json``: contrato HTTP del agent-server.",
    "- ``indice.md``: resumen de operaciones, parámetros y respuestas.",
    "",
    "## Regenerar",
    "",
    "Con los servicios en ejecución, desde la raíz del repositorio:",
    "",
    '```powershell',
    '.\\scripts\\export-api-specs.ps1',
    '```',
    "",
    "El script lee los puertos de ``.env`` y no ejecuta modelos ni auditorías."
)
Write-TextFile -Path (Join-Path $outDir "README.md") -Content ($readme -join "`n")

Write-Host "`nEspecificaciones exportadas en $outDir" -ForegroundColor Green
Write-Host ("Backend: {0} operaciones; agent-server: {1} operaciones." -f $backendRows.Count, $agentRows.Count)
