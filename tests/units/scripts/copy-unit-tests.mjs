#!/usr/bin/env node
/**
 * Copia idempotente de los tests unitarios a tests/units/, organizados por app y categoría.
 *
 * Uso:
 *   node tests/units/scripts/copy-unit-tests.mjs --dry-run
 *   node tests/units/scripts/copy-unit-tests.mjs
 *
 * Las copias apuntan a los fuentes originales (backend/src, frontend/src, agent-server/src)
 * mediante rutas relativas recalculadas, y los módulos hermanos de pytest se reescriben
 * como paquetes por categoría. No elimina nada: la fase de "movimiento real" se hace aparte.
 */
import { execFileSync } from "node:child_process"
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
const UNITS = path.join(ROOT, "tests", "units")

const DRY = process.argv.includes("--dry-run")
const REBUILD = process.argv.includes("--rebuild-manifest")
const SKIP_IF_MISSING_SOURCE = true

const SLASH = (p) => p.split(path.sep).join("/")

function walk(dir, predicate) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "__pycache__" || entry.name === "node_modules" || entry.name === ".git") continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full, predicate))
    else if (entry.isFile() && predicate(entry.name)) out.push(full)
  }
  return out
}

function categoryFor(app, relPath) {
  const rel = SLASH(relPath)
  if (app === "backend") {
    if (rel.startsWith("modules/project/") || rel === "tests/project-listing.unit.test.ts") return "project"
    if (rel.startsWith("modules/quality-audit/")) return "quality-audit"
    if (rel.startsWith("modules/agent-execution/")) return "agent-execution"
    if (rel.startsWith("modules/task/")) return "task"
    if (rel.startsWith("modules/security-scan/") || rel.startsWith("infrastructure/security/")) return "security"
    if (rel.startsWith("config/") || rel.startsWith("modules/ai-provider/")) return "config"
    return "infrastructure"
  }
  if (app === "frontend") {
    if (rel.startsWith("shared/ui-kit/") || rel.startsWith("shared/styles/")) return "ui-kit"
    if (rel.startsWith("pages/") || rel.startsWith("app/")) return "pages"
    if (rel.startsWith("shared/audit-monitor/")) return "audit-monitor"
    if (rel.startsWith("shared/agent-monitor/")) return "agent-monitor"
    if (rel.startsWith("shared/task-manager/")) return "task-manager"
    if (rel.startsWith("shared/i18n/")) return "i18n"
    if (rel.startsWith("infrastructure/")) return "infrastructure"
    return "features"
  }

  const first = rel.split("/")[0]
  if (first === "repository_runtime" || first === "repository_analysis") return "repository-runtime"
  if (first === "project_architecture") return "architecture"
  if (first === "project_orientation" || first === "project_semantic_validation") return "project-analysis"

  const name = path.basename(rel)
  const rules = [
    [/^test_architecture_boundary/, "architecture"],
    [/^test_architecture_context/, "architecture"],
    [/^test_project_architecture_definition/, "architecture"],
    [/^test_(verification|unified_verification_suite|finding_resolution|validate_test_isolation|testability_hierarchy)/, "verification-suite"],
    [/^test_(security_|public_error_security|web_credentials)/, "security"],
    [/(^test_http_|_http\.py$|^test_app_lifespan\.py$|^test_openapi_contracts\.py$|^test_web\.py$)/, "http"],
    [/^test_(audit_report|audit_snapshot_reports|blackboard_|audits|invocation_reporting|trace_sink|audit_diagnostics)/, "reporting"],
    [/^test_(maintainability|modularity|reusability|abstraction|functional_adequacy|functional_quality_audit|quality_audit_pipeline|generic_pipeline_service|pipeline_ports|execution_|investigation_tracing|response_healing)/, "pipeline"],
    [/^test_(agent_catalog|audit_configuration|functional_audit_configuration|verification_model_configuration|token_budget_policy|global_provider_quotas|model_access|chat_model|groq_model|node_verification|workspace_root|cli|process|usage_callbacks|agent_execution_observer)/, "configuration"],
    [/^test_(graph|document_indexing|project_analysis_exports|repository_structure)/, "project-analysis"],
  ]
  for (const [re, category] of rules) if (re.test(name)) return category
  return "pipeline"
}

// Catálogo de integración (tests/integration/): frontend y agent-server no tienen
// patrón de nombre que lo distinga, así que la exclusión es por lista explícita.
const FRONTEND_INTEGRATION_CATALOG = new Set([
  "QualityAuditResults.test.tsx", "VerificationWorkspace.test.tsx", "qualityAuditVerification.test.ts",
  "qualityAuditApi.test.ts", "AuditValidationHistory.test.tsx", "AuditIncidentsTab.test.tsx",
  "AuditMonitorIssues.test.tsx", "ExecutionExplorerModal.test.tsx", "AppNavigation.test.tsx",
  "layout.test.tsx", "MaintainabilityConfiguration.test.tsx", "ReuseAuditConfiguration.test.tsx",
  "AgentsSettings.test.tsx", "AgentSettingsCard.test.tsx", "AgentSettingsDrawer.test.tsx",
  "HomePage.test.tsx", "auditCancellation.test.ts", "httpClient.test.ts",
])
const AGENT_INTEGRATION_CATALOG = new Set([
  "test_audits.py", "test_audit_artifacts_http.py", "test_http_trace_middleware.py",
  "test_quality_audit_pipeline.py", "test_functional_quality_audit.py",
  "test_maintainability_v2_integration.py", "test_verification_suite_http.py", "test_graphify_integration.py",
])

const SOURCES = [
  {
    app: "backend",
    dir: path.join(ROOT, "backend", "src"),
    match: (name) => name.endsWith(".test.ts") && !name.endsWith(".integration.test.ts"),
  },
  {
    app: "frontend",
    dir: path.join(ROOT, "frontend", "src"),
    match: (name) => /\.test\.(ts|tsx)$/.test(name) && !FRONTEND_INTEGRATION_CATALOG.has(name),
  },
  {
    app: "agent-server",
    dir: path.join(ROOT, "agent-server", "tests"),
    match: (name) => /^test_.*\.py$/.test(name) && !AGENT_INTEGRATION_CATALOG.has(name),
  },
]

const files = []
for (const source of SOURCES) {
  for (const full of walk(source.dir, source.match)) {
    const rel = SLASH(path.relative(source.dir, full))
    files.push({ ...source, full, rel, category: categoryFor(source.app, rel) })
  }
}

// Tras el movimiento real ya no hay fuentes: el manifiesto se puede reconstruir
// desde los archivos eliminados que siguen registrados en git.
if (REBUILD && files.length === 0) {
  const status = execFileSync("git", ["status", "--porcelain"], { cwd: ROOT, encoding: "utf8" })
  for (const line of status.split(/\r?\n/)) {
    if (!/^[ ]?D /.test(line)) continue
    const original = line.slice(3).replace(/\\/g, "/")
    const source = SOURCES.find((s) => original.startsWith(SLASH(path.relative(ROOT, s.dir)) + "/"))
    if (!source) continue
    const prefix = SLASH(path.relative(ROOT, source.dir)) + "/"
    const rel = original.slice(prefix.length)
    if (!source.match(path.basename(rel))) continue
    files.push({
      ...source,
      full: path.join(ROOT, original),
      rel,
      category: categoryFor(source.app, rel),
      restored: true,
    })
  }
}

if (files.length === 0 && !REBUILD && existsSync(path.join(UNITS, "categories.json"))) {
  console.log("Sin fuentes en las apps; se conserva tests/units/categories.json.")
  process.exit(0)
}

// Los paquetes Python no admiten guiones en el nombre del módulo.
const pythonPackage = (category) => category.replace(/-/g, "_")

// Mapa de módulo pytest -> categoría, para reescribir imports hermanos.
const pytestModuleCategory = new Map()
for (const f of files) {
  if (f.app === "agent-server") pytestModuleCategory.set(path.basename(f.full, ".py"), pythonPackage(f.category))
}

// Desambiguar colisiones de nombre dentro de una misma categoría.
const used = new Set()
for (const f of files) {
  const base = path.basename(f.full)
  let targetName = base
  if (used.has(`${f.app}/${f.category}/${targetName}`)) {
    const prefix = SLASH(path.dirname(f.rel)).replace(/\//g, "__")
    targetName = `${prefix}__${base}`
  }
  used.add(`${f.app}/${f.category}/${targetName}`)
  const directory = f.app === "agent-server" ? pythonPackage(f.category) : f.category
  f.target = path.join(UNITS, f.app, directory, targetName)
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

  // Imports de módulos hermanos: from test_x / import test_x / from tests.test_x
  out = out.replace(/\b(from|import)\s+(tests\.)?(test_[A-Za-z0-9_]+)\b/g, (match, keyword, _pkg, module) => {
    const category = pytestModuleCategory.get(module)
    return category ? `${keyword} ${category}.${module}` : match
  })

  // pytest_plugins = ["test_audits"] también referencia módulos hermanos.
  out = out.replace(/(\bpytest_plugins\s*=\s*\[)([^\]]*)(\])/g, (match, head, body, tail) => {
    const rewritten = body.replace(/["'](test_[A-Za-z0-9_]+)["']/g, (original, module) => {
      const category = pytestModuleCategory.get(module)
      return category ? `"${category}.${module}"` : original
    })
    return `${head}${rewritten}${tail}`
  })

  // Path(__file__).parents[N] (con .resolve() opcional) -> ancla fija en la raíz del repo.
  out = out.replace(
    /\bPath\(__file__\)(\.resolve\(\))?\.parents\[(\d+)\]/g,
    (match, resolvePart, indexText) => {
      const index = Number(indexText)
      const originalParent = path.resolve(path.dirname(originalFile), ...Array(index).fill(".."))
      const rel = SLASH(path.relative(ROOT, originalParent))
      const anchor = `Path(__file__)${resolvePart ?? ""}.parents[4]`
      return rel ? `${anchor} / "${rel}"` : anchor
    },
  )

  // Path(__file__).parent (.resolve() opcional) -> directorio original del test.
  out = out.replace(/\bPath\(__file__\)(\.resolve\(\))?\.parent\b/g, (_match, resolvePart) => {
    const rel = SLASH(path.relative(ROOT, path.dirname(originalFile)))
    const anchor = `Path(__file__)${resolvePart ?? ""}.parents[4]`
    return rel ? `${anchor} / "${rel}"` : anchor
  })

  return out
}

function rewriteConftest(source) {
  let out = source.replace(
    /sys\.path\.insert\(0, str\(Path\(__file__\)\.resolve\(\)\.parent\.parent \/ "src"\)\)/,
    'sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "agent-server" / "src"))\n'
      + 'sys.path.insert(0, str(Path(__file__).resolve().parent))',
  )
  if (out === source) {
    out = 'import sys\nfrom pathlib import Path\n\n'
      + 'sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "agent-server" / "src"))\n'
      + 'sys.path.insert(0, str(Path(__file__).resolve().parent))\n\n'
      + out
  }
  return out
}

const manifest = []
let copied = 0
let rewritten = 0
let skipped = 0

for (const f of files) {
  if (!existsSync(f.full) && SKIP_IF_MISSING_SOURCE) {
    skipped++
    if (REBUILD) {
      manifest.push({
        app: f.app,
        category: f.category,
        original: SLASH(path.relative(ROOT, f.full)),
        target: SLASH(path.relative(ROOT, f.target)),
        rewritten: true,
      })
    }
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
  manifest.push({
    app: f.app,
    category: f.category,
    original: SLASH(path.relative(ROOT, f.full)),
    target: SLASH(path.relative(ROOT, f.target)),
    rewritten: content !== source,
  })
}

const conftestSource = path.join(ROOT, "agent-server", "tests", "conftest.py")
const conftestTarget = path.join(UNITS, "agent-server", "conftest.py")
if (existsSync(conftestSource) || REBUILD) {
  // pytest aplica también agent-server/conftest.py (fixtures de presupuesto y cuotas).
  const rootConftest = path.join(ROOT, "agent-server", "conftest.py")
  const mergedFixture = existsSync(rootConftest)
    ? `\n\n# --- fixtures de agent-server/conftest.py ---\n${readFileSync(rootConftest, "utf8")}`
    : ""
  if (existsSync(conftestSource)) {
    const content = rewriteConftest(readFileSync(conftestSource, "utf8")) + mergedFixture
    if (!DRY) {
      mkdirSync(path.dirname(conftestTarget), { recursive: true })
      writeFileSync(conftestTarget, content, "utf8")
    }
    copied++
  }
  manifest.push({
    app: "agent-server",
    category: "conftest",
    original: "agent-server/tests/conftest.py",
    target: "tests/units/agent-server/conftest.py",
    rewritten: true,
  })
}

if (!DRY) {
  mkdirSync(UNITS, { recursive: true })
  writeFileSync(
    path.join(UNITS, "categories.json"),
    JSON.stringify({ generatedBy: "scripts/copy-unit-tests.mjs", appCount: SOURCES.length, files: manifest }, null, 2) + "\n",
    "utf8",
  )
}

const byApp = {}
for (const f of files) byApp[f.app] = (byApp[f.app] ?? 0) + 1
const byCategory = {}
for (const f of files) byCategory[`${f.app}/${f.category}`] = (byCategory[`${f.app}/${f.category}`] ?? 0) + 1

console.log(`${DRY ? "[dry-run] " : ""}Copia de tests unitarios -> tests/units/`)
console.log(`  archivos: ${copied} (reescritos: ${rewritten}, sin fuente: ${skipped})`)
for (const [app, count] of Object.entries(byApp)) console.log(`  ${app}: ${count}`)
console.log("  categorias:")
for (const [key, count] of Object.entries(byCategory).sort()) console.log(`    ${key}: ${count}`)
