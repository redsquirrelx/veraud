#!/usr/bin/env node
/**
 * Ejecuta TODOS los tests de integración y deja evidencia:
 *   - salida en terminal (en vivo) y captura limpia en tests/integration/<app>.log
 *   - resultado por test en tests/integration/<app>.json
 *
 * Los 3 fallos preexistentes tolerados de backend (ver categories.json) se ejecutan
 * igual, pero se reportan aparte en report.tolerated y no cuentan en el resumen.
 *
 * Uso:
 *   node tests/integration/scripts/run-integration-tests.mjs
 *   node tests/integration/scripts/run-integration-tests.mjs --only=backend
 *   node tests/integration/scripts/run-integration-tests.mjs --reparse --only=backend  # sin ejecutar, relee el crudo
 */
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { gzipSync } from "node:zlib"
import path from "node:path"
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, "..", "..", "..")
const INTEGRATION = path.join(ROOT, "tests", "integration")
const REPORTS = INTEGRATION
const MANIFEST_PATH = path.join(INTEGRATION, "categories.json")
const appJsonPath = (app) => path.join(REPORTS, `${app}.json`)
const appLogPath = (app) => path.join(REPORTS, `${app}.log`)
const appRawPath = (app) => path.join(REPORTS, app === "frontend" ? "frontend-results.json" : `${app}.junit.xml`)

const args = process.argv.slice(2)
const argValue = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : fallback
}
const ONLY = argValue("only", "")
const REPARSE = args.includes("--reparse")

// Fallos preexistentes documentados: corren, se reportan aparte y no cuentan.
const BACKEND_TOLERATED = new Set([
  "project-sync.integration.test.ts",
  "agent-token-persistence.integration.test.ts",
  "project-architecture-live.integration.test.ts",
])

mkdirSync(REPORTS, { recursive: true })

function walk(dir, predicate) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "__pycache__", ".git"].includes(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full, predicate))
    else if (entry.isFile() && predicate(entry.name)) out.push(full)
  }
  return out.sort()
}

const manifest = existsSync(MANIFEST_PATH)
  ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8"))
  : { files: [] }
const categoryByNormalizedPath = new Map()
const pytestModuleToFile = new Map()
for (const item of manifest.files ?? []) {
  categoryByNormalizedPath.set(item.original.replace(/\\/g, "/"), item.category)
  categoryByNormalizedPath.set(item.target.replace(/\\/g, "/"), item.category)
  if (item.app === "agent-server") {
    pytestModuleToFile.set(path.basename(item.original, ".py"), item.original)
  }
}

function categoryFor(app, filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, "/")
  return categoryByNormalizedPath.get(rel) ?? `${app}-uncategorized`
}

// En JUnit de pytest el nombre puede ser "paquete.modulo.Clase::test".
function normalizePytestName(name) {
  const pieces = name.split("::")
  const dotted = (pieces[0] ?? "").split(".")
  const index = dotted.findIndex((part) => pytestModuleToFile.has(part))
  if (index < 0) return null
  const module = dotted[index]
  pieces[0] = [module, ...dotted.slice(index + 1)].join(".")
  return { name: pieces.join("::"), file: pytestModuleToFile.get(module) }
}

function stripAnsi(text) {
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/\u001B\[[0-?]*[ -/]*[@-~]/g, "")
    .replace(/\u001B\][^\u0007]*(?:\u0007|\u001B\\)/g, "")
}

function runCommand({ command, args: cmdArgs, cwd, logPath, label, extraEnv = {} }) {
  const started = Date.now()
  const header = `[${new Date().toISOString()}] RUN ${label}\n  cwd: ${cwd}\n  command: ${command} ${cmdArgs.join(" ")}\n\n`
  console.log(`\n=== ${label} ===`)
  console.log(`$ ${command} ${cmdArgs.join(" ")}`)

  return new Promise((resolve) => {
    const child = spawn(command, cmdArgs, {
      cwd,
      shell: process.platform === "win32",
      env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1", ...extraEnv },
    })
    let raw = ""
    const onData = (chunk, stream) => {
      const text = chunk.toString()
      raw += text
      process[stream].write(text)
    }
    child.stdout.on("data", (c) => onData(c, "stdout"))
    child.stderr.on("data", (c) => onData(c, "stderr"))
    child.on("error", (error) => {
      raw += `\nerror: ${error.message}\n`
      process.stderr.write(`error: ${error.message}\n`)
    })
    child.on("close", (code) => {
      const durationMs = Date.now() - started
      const footer = `\n[${new Date().toISOString()}] EXIT ${label} | code=${code} | duration=${durationMs}ms\n`
      mkdirSync(path.dirname(logPath), { recursive: true })
      writeFileSync(logPath, header + stripAnsi(raw) + footer, "utf8")
      console.log(footer.trim())
      resolve({ code, durationMs, logPath, output: raw })
    })
  })
}

function decodeXml(value) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
}

function attrsOf(text) {
  const attrs = {}
  for (const match of text.matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[match[1]] = decodeXml(match[2])
  return attrs
}

function parseJunit(xml) {
  const tests = []
  for (const suite of xml.matchAll(/<testsuite\b([^>]*)>([\s\S]*?)<\/testsuite>/g)) {
    const suiteAttrs = attrsOf(suite[1])
    for (const tc of suite[2].matchAll(/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)) {
      const a = attrsOf(tc[1])
      const body = tc[2] ?? ""
      let status = "passed"
      let error = null
      const failure = body.match(/<(failure|error)\b([^>]*)>([\s\S]*?)<\/\1>/i)
      if (failure) {
        status = "failed"
        const detail = attrsOf(failure[2])
        error = detail.message || decodeXml(failure[3]).trim().slice(0, 4000) || "failure"
      } else if (/<skipped\b/i.test(body)) {
        status = "skipped"
      }
      const name = [a.classname ?? suiteAttrs.name ?? "", a.name ?? ""].filter(Boolean).join("::")
      tests.push({
        name: name || "(sin nombre)",
        file: a.file ?? "",
        status,
        durationMs: Math.round(Number(a.time ?? 0) * 1000),
        error,
      })
    }
  }

  // node:test emite los tests declarados fuera de describe como <testcase>
  // directos bajo <testsuites>. El bucle anterior no los ve; sin esto se
  // pierden los 57 tests raíz del backend (205 en el crudo vs 148 en el JSON).
  const rootOnly = xml.replace(/<testsuite\b[^>]*>[\s\S]*?<\/testsuite>/g, "")
  for (const tc of rootOnly.matchAll(/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)) {
    const a = attrsOf(tc[1])
    const body = tc[2] ?? ""
    let status = "passed"
    let error = null
    const failure = body.match(/<(failure|error)\b([^>]*)>([\s\S]*?)<\/\1>/i)
    if (failure) {
      status = "failed"
      const detail = attrsOf(failure[2])
      error = detail.message || decodeXml(failure[3]).trim().slice(0, 4000) || "failure"
    } else if (/<skipped\b/i.test(body)) {
      status = "skipped"
    }
    const prefix = a.classname && a.classname !== "test" ? `${a.classname}::` : ""
    tests.push({
      name: `${prefix}${a.name ?? "(sin nombre)"}`,
      file: a.file ?? "",
      status,
      durationMs: Math.round(Number(a.time ?? 0) * 1000),
      error,
    })
  }
  return tests
}

function parseVitest(json) {
  const tests = []
  for (const suite of json.testResults ?? []) {
    for (const a of suite.assertionResults ?? []) {
      const status = a.status === "todo" ? "skipped" : a.status
      tests.push({
        name: a.fullName || a.title || "(sin nombre)",
        file: suite.name ?? "",
        status: ["passed", "failed", "skipped", "pending"].includes(status) ? status : "skipped",
        durationMs: Math.round(Number(a.duration ?? 0)),
        error: a.failureMessages?.length ? String(a.failureMessages.join("\n")).slice(0, 4000) : null,
      })
    }
  }
  return tests
}

function summarize(tests) {
  const summary = { total: tests.length, passed: 0, failed: 0, skipped: 0 }
  for (const t of tests) summary[t.status] = (summary[t.status] ?? 0) + 1
  return summary
}

const apps = ["backend", "frontend", "agent-server"].filter((app) => !ONLY || ONLY === app)
const runResults = []

// Guarda un resumen compacto de la corrida anterior antes de sobrescribirla.
// El historial no duplica JSON, crudos ni capturas: solo summary + logs gz.
function snapshotPreviousRuns() {
  const historyRoot = path.join(REPORTS, "history")
  const previous = []
  for (const app of apps) {
    const reportPath = appJsonPath(app)
    if (!existsSync(reportPath)) continue
    const report = JSON.parse(readFileSync(reportPath, "utf8"))
    previous.push({
      app,
      generatedAt: report.generatedAt,
      summary: report.summary,
      failures: (report.tests ?? []).filter((t) => t.status === "failed").length,
    })
  }
  if (previous.length === 0) return
  const stamp = new Date().toISOString().replace(/[:.]/g, "-")
  const snapshot = path.join(historyRoot, stamp)
  mkdirSync(snapshot, { recursive: true })
  writeFileSync(path.join(snapshot, "summary.json"), JSON.stringify(previous, null, 2) + "\n", "utf8")
  for (const app of apps) {
    const logPath = path.join(REPORTS, `${app}.log`)
    if (existsSync(logPath)) {
      writeFileSync(path.join(snapshot, `${app}.log.gz`), gzipSync(readFileSync(logPath)))
    }
  }
  const keep = Math.max(0, Number(argValue("keep", "5")) || 0)
  const dirs = readdirSync(historyRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort().reverse()
  for (const old of dirs.slice(keep)) rmSync(path.join(historyRoot, old), { recursive: true, force: true })
}
if (!REPARSE) snapshotPreviousRuns()

for (const app of apps) {
  const logPath = appLogPath(app)
  let command
  let cmdArgs
  let cwd
  let tests = []
  let rawPath

  if (app === "backend") {
    const dir = path.join(INTEGRATION, "backend")
    const files = walk(dir, (name) => name.endsWith(".integration.test.ts"))
    rawPath = appRawPath(app)
    command = "node"
    cmdArgs = [
      "--import", "tsx", "--test",
      "--test-reporter=spec",
      "--test-reporter=junit",
      "--test-reporter-destination=stdout",
      `--test-reporter-destination=${rawPath}`,
      ...files,
    ]
    cwd = path.join(ROOT, "backend")
  } else if (app === "frontend") {
    rawPath = appRawPath(app)
    command = "npx"
    cmdArgs = [
      "vitest", "run",
      "--dir", "../tests/integration/frontend",
      "--reporter=default", "--reporter=json",
      `--outputFile.json=${rawPath}`,
    ]
    cwd = path.join(ROOT, "frontend")
  } else {
    const target = path.relative(path.join(ROOT, "agent-server"), path.join(INTEGRATION, "agent-server"))
    rawPath = appRawPath(app)
    command = "uv"
    cmdArgs = [
      "run", "--directory", "agent-server", "python", "-m", "pytest", target,
      "--junitxml=" + rawPath,
      "-q",
    ]
    cwd = ROOT
  }

  const extraEnv = app === "backend" ? { NODE_PATH: path.join(ROOT, "backend", "node_modules") } : {}
  let execution
  if (REPARSE) {
    // Sin ejecutar nada: se reutiliza el log y el crudo ya generados.
    const previousPath = appJsonPath(app)
    const previous = existsSync(previousPath) ? JSON.parse(readFileSync(previousPath, "utf8")) : {}
    execution = { code: previous.exitCode ?? 0, durationMs: previous.durationMs ?? 0, output: "" }
  } else {
    execution = await runCommand({ command, args: cmdArgs, cwd, logPath, label: app, extraEnv })
  }

  if (existsSync(rawPath)) {
    const raw = readFileSync(rawPath, "utf8")
    tests = app === "frontend" ? parseVitest(JSON.parse(raw)) : parseJunit(raw)
  } else {
    process.stderr.write(`No se generó el archivo de resultados de ${app}: ${rawPath}\n`)
  }

  // pytest no expone el archivo en JUnit: se recupera por el nombre del módulo.
  if (app === "agent-server") {
    for (const t of tests) {
      const normalized = normalizePytestName(t.name)
      if (normalized) {
        t.file = normalized.file
        t.name = normalized.name
      }
    }
  }

  const testsWithCategory = tests.map((t) => ({
    ...t,
    category: categoryFor(app, t.file || ""),
  }))

  // Backend: los archivos tolerados se separan del resumen principal.
  let tolerated = null
  let countedTests = testsWithCategory
  if (app === "backend") {
    const isTolerated = (t) => BACKEND_TOLERATED.has(path.basename(String(t.file || "").replace(/\\/g, "/")))
    const toleratedTests = testsWithCategory.filter(isTolerated)
    if (toleratedTests.length > 0) {
      countedTests = testsWithCategory.filter((t) => !isTolerated(t))
      tolerated = {
        files: [...new Set(toleratedTests.map((t) => path.basename(String(t.file).replace(/\\/g, "/"))))].sort(),
        summary: summarize(toleratedTests),
        tests: toleratedTests,
      }
      const unexpected = toleratedTests.every((t) => t.status === "passed")
      if (unexpected) console.log("  AVISO: un archivo tolerado ya pasa; revisa la lista BACKEND_TOLERATED.")
      console.log(`  Tolerados backend: ${tolerated.summary.total} tests (${tolerated.summary.passed} passed, ${tolerated.summary.failed} failed) — no cuentan en el resumen.`)
    }
  }

  const report = {
    app,
    generatedAt: new Date().toISOString(),
    command: `${command} ${cmdArgs.join(" ")}`,
    exitCode: execution.code,
    durationMs: execution.durationMs,
    log: path.relative(ROOT, logPath).replace(/\\/g, "/"),
    raw: path.relative(ROOT, rawPath).replace(/\\/g, "/"),
    summary: summarize(countedTests),
    tests: countedTests,
  }
  if (tolerated) report.tolerated = tolerated

  writeFileSync(appJsonPath(app), JSON.stringify(report, null, 2) + "\n", "utf8")
  runResults.push(report)
}

console.log("\n=== Resumen de tests de integración ===")
const pad = (s, n) => String(s).padEnd(n)
console.log(pad("app", 16) + pad("total", 8) + pad("pass", 8) + pad("fail", 8) + pad("skip", 8) + "log")
for (const r of runResults) {
  console.log(
    pad(r.app, 16) + pad(r.summary.total, 8) + pad(r.summary.passed, 8)
      + pad(r.summary.failed, 8) + pad(r.summary.skipped, 8) + r.log,
  )
}
const appendLog = path.join(REPORTS, "run.log")
const entry = `[${new Date().toISOString()}] apps=${apps.join(",")}\n`
writeFileSync(appendLog, (existsSync(appendLog) ? readFileSync(appendLog, "utf8") : "") + entry, "utf8")

if (runResults.some((r) => r.summary.total === 0)) process.exitCode = 1
