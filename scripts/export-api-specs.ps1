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
    $content = $response.Content
    if ($content.GetType().FullName -eq "System.Byte[]") {
        return [System.Text.Encoding]::UTF8.GetString([byte[]]$content)
    }
    return [string]$content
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
    return ([string]$Value).Replace("|", "\|").Replace("`r", " ").Replace("`n", " ").Trim()
}

function Resolve-Parameter {
    param($Spec, $Parameter)

    $ref = [string]$Parameter.'$ref'
    if ($ref -match '^#/components/parameters/(.+)$') {
        $name = $Matches[1]
        if ($Spec.components -and $Spec.components.parameters) {
            $resolved = $Spec.components.parameters.PSObject.Properties[$name]
            if ($resolved) {
                return $resolved.Value
            }
        }
    }
    return $Parameter
}

function Get-Operations {
    param($Spec, [string]$Service)

    $rows = @()
    foreach ($pathEntry in $Spec.paths.PSObject.Properties) {
        $path = [string]$pathEntry.Name
        foreach ($methodEntry in $pathEntry.Value.PSObject.Properties) {
            $method = $methodEntry.Name.ToUpperInvariant()
            if ($method -notin @("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD", "TRACE")) {
                continue
            }
            $operation = $methodEntry.Value
            $rawParameters = @()
            if ($pathEntry.Value.parameters) {
                $rawParameters += $pathEntry.Value.parameters
            }
            if ($operation.parameters) {
                $rawParameters += $operation.parameters
            }

            $parameters = @()
            $seen = @{}
            foreach ($rawParameter in $rawParameters) {
                $parameter = Resolve-Parameter -Spec $Spec -Parameter $rawParameter
                $location = if ($parameter.'in') { [string]$parameter.'in' } else { "" }
                $name = [string]$parameter.name
                $key = "$name|$location"
                if ($seen.ContainsKey($key)) {
                    continue
                }
                $seen[$key] = $true
                if ($location -eq "path") {
                    $expected = "{" + $name + "}"
                    if (-not $path.Contains($expected)) {
                        throw "El parámetro path '$name' no existe en $method $path."
                    }
                }
                $suffix = ""
                if ($parameter.required) {
                    $suffix = "*"
                }
                if ($location) {
                    $parameters += "$name [$location]$suffix"
                }
                else {
                    $parameters += "$name$suffix"
                }
            }
            if ($operation.requestBody) {
                $contentTypes = @()
                if ($operation.requestBody.content) {
                    $contentTypes = @($operation.requestBody.content.PSObject.Properties.Name)
                }
                $body = "cuerpo"
                if ($contentTypes.Count -gt 0) {
                    $body += " (" + ($contentTypes -join ", ") + ")"
                }
                $parameters += $body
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
                Ruta       = $path
                Etiqueta   = $tags
                Resumen    = $summary
                Parametros = $parameters -join ", "
                Respuestas = ($responses | Sort-Object) -join ", "
            }
        }
    }
    return $rows
}

function Get-TagSummary {
    param($Rows)

    $groups = @{}
    foreach ($row in $Rows) {
        $tag = if ([string]::IsNullOrWhiteSpace($row.Etiqueta)) { "(sin etiqueta)" } else { $row.Etiqueta }
        $key = "$($row.Servicio)|$tag"
        if (-not $groups.ContainsKey($key)) {
            $groups[$key] = [pscustomobject]@{ Servicio = $row.Servicio; Etiqueta = $tag; Operaciones = 0 }
        }
        $groups[$key].Operaciones += 1
    }
    return @($groups.Values | Sort-Object Servicio, Etiqueta)
}

function Get-YamlScalar {
    param([string]$Text, [string]$Key)

    foreach ($line in ($Text -split "\r?\n")) {
        if ($line -match "^$([regex]::Escape($Key)):\s*(.*)$") {
            return $Matches[1].Trim()
        }
    }
    return ""
}

function Get-YamlNestedScalar {
    param([string]$Text, [string]$Section, [string]$Key)

    $inside = $false
    foreach ($line in ($Text -split "\r?\n")) {
        if (-not $inside) {
            if ($line -match "^$([regex]::Escape($Section)):\s*$") {
                $inside = $true
            }
            continue
        }
        if ($line -match '^\S') {
            break
        }
        if ($line -match "^  $([regex]::Escape($Key)):\s*(.*)$") {
            return $Matches[1].Trim()
        }
    }
    return ""
}

function Get-YamlChildren {
    param([string]$Text, [string]$Section)

    $inside = $false
    $names = @()
    foreach ($line in ($Text -split "\r?\n")) {
        if (-not $inside) {
            if ($line -match "^$([regex]::Escape($Section)):\s*$") {
                $inside = $true
            }
            continue
        }
        if ($line -match '^\S') {
            break
        }
        if ($line -match '^  ([A-Za-z0-9_.-]+):\s*$') {
            $names += $Matches[1]
        }
    }
    return $names
}

$portBackend = Get-EnvValue -Name "PORT_BACKEND" -Default "7501"
$portAgent = Get-EnvValue -Name "PORT_AGENTSERVER" -Default "7502"
$backendDocsUrl = "http://localhost:$portBackend/docs/json"
$agentDocsUrl = "http://localhost:$portAgent/openapi.json"
$asyncDocsUrl = "http://localhost:$portBackend/docs/ws/spec"

$backendText = Get-SpecText -Name "OpenAPI del backend" -Url $backendDocsUrl
$agentText = Get-SpecText -Name "OpenAPI del agent-server" -Url $agentDocsUrl
$asyncText = Get-SpecText -Name "AsyncAPI del backend" -Url $asyncDocsUrl

try {
    $backendSpec = $backendText | ConvertFrom-Json
    $agentSpec = $agentText | ConvertFrom-Json
}
catch {
    throw "Una de las especificaciones OpenAPI no es JSON válido: $($_.Exception.Message)"
}

if ($asyncText -notmatch "(?m)^asyncapi:\s*") {
    throw "La especificación AsyncAPI no parece YAML válido: falta el encabezado 'asyncapi:'."
}
if (-not $asyncText.Contains("channels:")) {
    throw "La especificación AsyncAPI no contiene la sección 'channels:'."
}

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

Write-TextFile -Path (Join-Path $outDir "backend-openapi.json") -Content $backendText
Write-TextFile -Path (Join-Path $outDir "agent-server-openapi.json") -Content $agentText
Write-TextFile -Path (Join-Path $outDir "backend-asyncapi.yaml") -Content $asyncText

$backendRows = @(Get-Operations -Spec $backendSpec -Service "backend" | Sort-Object Ruta, Metodo)
$agentRows = @(Get-Operations -Spec $agentSpec -Service "agent-server" | Sort-Object Ruta, Metodo)
$allRows = @($backendRows + $agentRows)
$tagRows = @(Get-TagSummary -Rows $allRows)

$asyncVersion = Get-YamlScalar -Text $asyncText -Key "asyncapi"
$asyncTitle = Get-YamlNestedScalar -Text $asyncText -Section "info" -Key "title"
$asyncInfoVersion = Get-YamlNestedScalar -Text $asyncText -Section "info" -Key "version"
$asyncChannels = @(Get-YamlChildren -Text $asyncText -Section "channels")
$asyncOperations = @(Get-YamlChildren -Text $asyncText -Section "operations")

$index = @(
    "# Especificaciones de API",
    "",
    "Instantánea generada por ``scripts/export-api-specs.ps1``. La fuente de verdad siguen siendo los portales en vivo de cada servicio.",
    "",
    "## Resumen",
    "",
    "| Servicio | OpenAPI | Título | Versión | Rutas | Operaciones |",
    "| --- | --- | --- | --- | ---: | ---: |",
    "| Backend | $($backendSpec.openapi) | $(Format-Md $backendSpec.info.title) | $(Format-Md $backendSpec.info.version) | $(@($backendSpec.paths.PSObject.Properties).Count) | $($backendRows.Count) |",
    "| Agent-server | $($agentSpec.openapi) | $(Format-Md $agentSpec.info.title) | $(Format-Md $agentSpec.info.version) | $(@($agentSpec.paths.PSObject.Properties).Count) | $($agentRows.Count) |",
    "",
    "Los parámetros marcados con ``*`` son obligatorios.",
    "",
    "## Backend",
    "",
    "Especificación cruda: [backend-openapi.json](backend-openapi.json). WebSocket: [backend-asyncapi.yaml](backend-asyncapi.yaml).",
    ""
)

if ($backendSpec.servers) {
    $index += "Servidores declarados:"
    $index += ""
    foreach ($server in $backendSpec.servers) {
        $index += "- ``$(Format-Md $server.url)``: $(Format-Md $server.description)"
    }
    $index += ""
}

$index += @(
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
    ""
)
if ($agentSpec.servers) {
    $index += "Servidores declarados:"
    $index += ""
    foreach ($server in $agentSpec.servers) {
        $index += "- ``$(Format-Md $server.url)``: $(Format-Md $server.description)"
    }
    $index += ""
}
$index += @(
    "| Método | Ruta | Etiqueta | Resumen | Parámetros | Respuestas |",
    "| --- | --- | --- | --- | --- | --- |"
)
foreach ($row in $agentRows) {
    $index += "| $(Format-Md $row.Metodo) | $(Format-Md $row.Ruta) | $(Format-Md $row.Etiqueta) | $(Format-Md $row.Resumen) | $(Format-Md $row.Parametros) | $(Format-Md $row.Respuestas) |"
}

$index += @(
    "",
    "## WebSocket / AsyncAPI",
    "",
    "- Especificación cruda: [backend-asyncapi.yaml](backend-asyncapi.yaml).",
    "- AsyncAPI: ``$asyncVersion``.",
    "- Título: $(Format-Md $asyncTitle).",
    "- Versión del documento: ``$(Format-Md $asyncInfoVersion)``.",
    "- Canales: $($asyncChannels.Count).",
    "- Operaciones: $($asyncOperations.Count).",
    ""
)
if ($asyncChannels.Count -gt 0) {
    $index += "Canales:"
    $index += ""
    foreach ($name in $asyncChannels) {
        $index += "- ``$name``"
    }
    $index += ""
}
if ($asyncOperations.Count -gt 0) {
    $index += "Operaciones:"
    $index += ""
    foreach ($name in $asyncOperations) {
        $index += "- ``$name``"
    }
    $index += ""
}

$index += @(
    "## Resumen por etiqueta",
    "",
    "| Servicio | Etiqueta | Operaciones |",
    "| --- | --- | ---: |"
)
foreach ($row in $tagRows) {
    $index += "| $(Format-Md $row.Servicio) | $(Format-Md $row.Etiqueta) | $($row.Operaciones) |"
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
    "- ``../especificaciones-api.pdf``: versión imprimible de ``indice.md``, en ``docs/``.",
    "",
    "## Regenerar",
    "",
    "Con los servicios en ejecución, desde la raíz del repositorio:",
    "",
    '```powershell',
    '.\\scripts\\export-api-specs.ps1',
    '.\\scripts\\build-api-specs-pdf.ps1',
    '```',
    "",
    "El exportador lee los puertos de ``.env`` y no ejecuta modelos ni auditorías."
)
Write-TextFile -Path (Join-Path $outDir "README.md") -Content ($readme -join "`n")

Write-Host "`nEspecificaciones exportadas en $outDir" -ForegroundColor Green
Write-Host ("Backend: {0} operaciones; agent-server: {1} operaciones; AsyncAPI: {2} canales y {3} operaciones." -f $backendRows.Count, $agentRows.Count, $asyncChannels.Count, $asyncOperations.Count)
