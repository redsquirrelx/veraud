#!/usr/bin/env node
/**
 * Copia idempotente de los tests de integración a tests/integration/, organizados por app y categoría.
 *
 * Uso:
 *   node tests/integration/scripts/copy-integration-tests.mjs --dry-run
 *   node tests/integration/scripts/copy-integration-tests.mjs
 *
 * Fuentes:
 *   - backend: archivos *.integration.test.ts bajo backend/src (los únicos que seguían en la app)
 *   - frontend/agent-server: el catálogo histórico de integration-tests.ps1, cuyos archivos
 *     ya viven en tests/units/ (la copia de units los barrió a todos). Se copian desde ahí
 *     conservando su categoría; la eliminación de los originales es una fase aparte.
 *
 * Las copias apuntan al código fuente mediante rutas relativas recalculadas. Genera
 * tests/integration/categories.json (manifiesto original -> destino/categoría).
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, "..", "..", "..")
const INTEGRATION = path.join(ROOT, "tests", "integration")
const UNITS = path.join(ROOT, "tests", "units")

const DRY = process.argv.includes("--dry-run")
const SLASH = (p) => p.split(path.sep).join("/")

// Catálogo histórico (integration-tests.ps1). En frontend/agent-server no hay patrón
// de nombre que distinga integración de unitario, así que la lista es explícita.
const FRONTEND_CATALOG = new Set([
  "QualityAuditResults.test.tsx",
  "VerificationWorkspace.test.tsx",
  "qualityAuditVerification.test.ts",
  "qualityAuditApi.test.ts",
  "AuditValidationHistory.test.tsx",
  "AuditIncidentsTab.test.tsx",
  "AuditMonitorIssues.test.tsx",
  "ExecutionExplorerModal.test.tsx",
  "AppNavigation.test.tsx",
  "layout.test.tsx",
  "MaintainabilityConfiguration.test.tsx",
  "ReuseAuditConfiguration.test.tsx",
  "AgentsSettings.test.tsx",
  "AgentSettingsCard.test.tsx",
  "AgentSettingsDrawer.test.tsx",
  "HomePage.test.tsx",
  "auditCancellation.test.ts",
  "httpClient.test.ts",
])

const AGENT_CATALOG = new Set([
  "test_audits.py",
  "test_audit_artifacts_http.py",
  "test_http_trace_middleware.py",
  "test_quality_audit_pipeline.py",
  "test_functional_quality_audit.py",
  "test_maintainability_v2_integration.py",
  "test_verification_suite_http.py",
  "test_graphify_integration.py",
])

// Fallos preexistentes documentados (integration-tests.ps1): se copian y se marcan
// como tolerados para que el runner los reporte aparte sin contarlos como fallo.
const BACKEND_TOLERATED = new Set([
  "project-sync.integration.test.ts",
  "agent-token-persistence.integration.test.ts",
  "project-architecture-live.integration.test.ts",
])

function walk(dir, predicate) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "__pycache__" || entry.name === "node_modules" || entry.name === ".git") continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full, predicate))
    else if (entry.isFile() && predicate(entry.name)) out.push(full)
  }
  return out.sort()
}

function backendCategory(fileName) {
  const name = fileName.replace(/\.integration\.test\.ts$/, "")
  if (name === "projects" || name.startsWith("project-") || name === "architecture-context") return "project"
  if (/^(quality-audit|maintainability-|verification-suite)/.test(name)) return "quality-audit"
  if (name === "tasks") return "task"
  if (name === "credential-boot") return "security"
  if (name === "openapi") return "infrastructure"
  if (name === "ai-providers") return "config"
  return "agent-execution"
}

// Manifiesto de units: para frontend/agent-server conserva el origen último
// (antes de que units los copiara) en el campo original.
const unitsManifest = existsSync(path.join(UNITS, "categories.json"))
  ? JSON.parse(readFileSync(path.join(UNITS, "categories.json"), "utf8"))
  : { files: [] }
const ultimateByUnitsTarget = new Map()
for (const item of unitsManifest.files ?? []) {
  ultimateByUnitsTarget.set(String(item.target ?? "").replace(/\\/g, "/"), item)
}

const pythonPackage = (category) => category.replace(/-/g, "_")

const files = []
for (const full of walk(path.join(ROOT, "backend", "src"), (n) => n.endsWith(".integration.test.ts"))) {
  const base = path.basename(full)
  files.push({
    app: "backend",
    category: backendCategory(base),
    full,
    source: SLASH(path.relative(ROOT, full)),
    original: SLASH(path.relative(ROOT, full)),
    tolerated: BACKEND_TOLERATED.has(base),
  })
}
for (const full of walk(path.join(UNITS, "frontend"), (n) => FRONTEND_CATALOG.has(n))) {
  const relToUnits = SLASH(path.relative(path.join(UNITS, "frontend"), full))
  const category = relToUnits.split("/")[0]
  const source = SLASH(path.relative(ROOT, full))
  files.push({
    app: "frontend",
    category,
    full,
    source,
    original: ultimateByUnitsTarget.get(source)?.original ?? source,
    tolerated: false,
  })
}
for (const full of walk(path.join(UNITS, "agent-server"), (n) => AGENT_CATALOG.has(n))) {
  const relToUnits = SLASH(path.relative(path.join(UNITS, "agent-server"), full))
  const category = relToUnits.split("/")[0]
  const source = SLASH(path.relative(ROOT, full))
  files.push({
    app: "agent-server",
    category,
    full,
    source,
    original: ultimateByUnitsTarget.get(source)?.original ?? source,
    tolerated: false,
  })
}

// Tras la mudanza ya no hay fuentes: conservar el manifiesto existente.
if (files.length === 0 && existsSync(path.join(INTEGRATION, "categories.json"))) {
  console.log("Sin fuentes en las apps; se conserva tests/integration/categories.json.")
  process.exit(0)
}

// Desambiguar colisiones de nombre dentro de una misma categoría.
const used = new Set()
for (const f of files) {
  const base = path.basename(f.full)
  let targetName = base
  if (used.has(`${f.app}/${f.category}/${targetName}`)) {
    const prefix = SLASH(path.dirname(path.relative(ROOT, f.full))).replace(/\//g, "__")
    targetName = `${prefix}__${base}`
  }
  used.add(`${f.app}/${f.category}/${targetName}`)
  const directory = f.app === "agent-server" ? pythonPackage(f.category) : f.category
  f.target = path.join(INTEGRATION, f.app, directory, targetName)
}

// Mapa de módulo pytest -> categoría (solo el catálogo de integración), para
// reescribir imports hermanos entre archivos movidos.
const pytestModuleCategory = new Map()
for (const f of files) {
  if (f.app === "agent-server") pytestModuleCategory.set(path.basename(f.full, ".py"), pythonPackage(f.category))
}

function rewriteJs(source, originalFile, targetFile) {
  const origDir = path.dirname(originalFile)
  const destDir = path.dirname(targetFile)
  return source.replace(
    /(\bfrom\s+|\bimport\s*\(|\bimport\s+|\bvi\.mock\s*\(|\bnew\s+URL\s*\(\s*|\brequire\s*\(\s*)(["'])([^"']+)\2/g,
    (match, prefix, quote, spec) => {
      if (!spec.startsWith(".")) return match
      const resolved = path.resolve(origDir, spec)
      let rel = SLASH(path.relative(destDir, resolved))
      if (!rel.startsWith(".")) rel = `./${rel}`
      return `${prefix}${quote}${rel}${quote}`
    },
  )
}

function rewritePython(source, originalFile) {
  let out = source

  out = out.replace(/\b(from|import)\s+(tests\.)?(test_[A-Za-z0-9_]+)\b/g, (match, keyword, _pkg, module) => {
    const category = pytestModuleCategory.get(module)
    return category ? `${keyword} ${category}.${module}` : match
  })

  out = out.replace(/(\bpytest_plugins\s*=\s*\[)([^\]]*)(\])/g, (match, head, body, tail) => {
    const rewritten = body.replace(/["'](test_[A-Za-z0-9_]+)["']/g, (original, module) => {
      const category = pytestModuleCategory.get(module)
      return category ? `"${category}.${module}"` : original
    })
    return `${head}${rewritten}${tail}`
  })

  // Path(__file__).parents[N] -> ancla fija en la raíz del repo. La profundidad es la
  // misma en tests/units y tests/integration, pero se recalcula igual por seguridad.
  out = out.replace(
    /\bPath\(__file__\)(\.resolve\(\))?\.parents\[(\d+)\]/g,
    (match, resolvePart, indexText) => {
      const index = Number(indexText)
      const originalParent = path.resolve(path.dirname(originalFile), ...Array(index).fill(".."))
      const rel = SLASH(path.relative(ROOT, originalParent))
      return rel ? `Path(__file__)${resolvePart ?? ""}.parents[4] / "${rel}"` : `Path(__file__)${resolvePart ?? ""}.parents[4]`
    },
  )

  out = out.replace(
    /\bPath\(__file__\)(\.resolve\(\))?\.parent\b/g,
    (_match, resolvePart) => {
      const rel = SLASH(path.relative(ROOT, path.dirname(originalFile)))
      return rel ? `Path(__file__)${resolvePart ?? ""}.parents[4] / "${rel}"` : `Path(__file__)${resolvePart ?? ""}.parents[4]`
    },
  )

  return out
}

const manifest = []
let copied = 0
let rewritten = 0
let skipped = 0

for (const f of files) {
  if (!existsSync(f.full)) {
    skipped++
    continue
  }
  const source = readFileSync(f.full, "utf8")
  let content = source
  if (f.app === "agent-server") content = rewritePython(source, f.full)
  else content = rewriteJs(source, f.full, f.target)

  if (!DRY) {
    mkdirSync(path.dirname(f.target), { recursive: true })
    writeFileSync(f.target, content, "utf8")
  }
  if (content !== source) rewritten++
  copied++
  const entry = {
    app: f.app,
    category: f.category,
    original: f.original,
    source: f.source,
    target: SLASH(path.relative(ROOT, f.target)),
    rewritten: content !== source,
  }
  if (f.tolerated) entry.tolerated = true
  manifest.push(entry)
}

// conftest de agent-server: mismo contenido que el de units, pero con fallback a
// tests/units/agent-server para los imports cruzados que quedan en unitarios
// (p. ej. architecture.* desde test_maintainability_v2_integration). Los paquetes
// por categoría son namespace packages: integration va primero y gana en colisiones.
const conftestSource = path.join(UNITS, "agent-server", "conftest.py")
const conftestTarget = path.join(INTEGRATION, "agent-server", "conftest.py")
if (existsSync(conftestSource)) {
  let content = readFileSync(conftestSource, "utf8")
  const anchor = 'sys.path.insert(0, str(Path(__file__).resolve().parent))'
  const fallback = 'sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "tests" / "units" / "agent-server"))  # fallback: imports que quedan en tests/units'
  if (content.includes(anchor) && !content.includes('"units" / "agent-server"')) {
    content = content.replace(anchor, `${fallback}\n${anchor}`)
  }
  if (!DRY) {
    mkdirSync(path.dirname(conftestTarget), { recursive: true })
    writeFileSync(conftestTarget, content, "utf8")
  }
  copied++
  manifest.push({
    app: "agent-server",
    category: "conftest",
    original: "agent-server/tests/conftest.py",
    source: "tests/units/agent-server/conftest.py",
    target: "tests/integration/agent-server/conftest.py",
    rewritten: true,
  })
}

if (!DRY) {
  mkdirSync(INTEGRATION, { recursive: true })
  writeFileSync(
    path.join(INTEGRATION, "categories.json"),
    JSON.stringify({ generatedBy: "scripts/copy-integration-tests.mjs", appCount: 3, files: manifest }, null, 2) + "\n",
    "utf8",
  )
}

const byApp = {}
for (const f of files) byApp[f.app] = (byApp[f.app] ?? 0) + 1
const byCategory = {}
for (const f of files) byCategory[`${f.app}/${f.category}`] = (byCategory[`${f.app}/${f.category}`] ?? 0) + 1

console.log(`${DRY ? "[dry-run] " : ""}Copia de tests de integración -> tests/integration/`)
console.log(`  archivos: ${copied} (reescritos: ${rewritten}, sin fuente: ${skipped})`)
for (const [app, count] of Object.entries(byApp)) console.log(`  ${app}: ${count}`)
console.log("  categorias:")
for (const [key, count] of Object.entries(byCategory).sort()) console.log(`    ${key}: ${count}`)
console.log(`  tolerados backend: ${[...BACKEND_TOLERATED].join(", ")}`)
const missingFrontend = [...FRONTEND_CATALOG].filter((n) => !files.some((f) => f.app === "frontend" && path.basename(f.full) === n))
const missingAgent = [...AGENT_CATALOG].filter((n) => !files.some((f) => f.app === "agent-server" && path.basename(f.full) === n))
if (missingFrontend.length) console.log(`  FALTAN frontend: ${missingFrontend.join(", ")}`)
if (missingAgent.length) console.log(`  FALTAN agent-server: ${missingAgent.join(", ")}`)
