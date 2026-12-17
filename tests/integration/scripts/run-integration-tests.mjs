#!/usr/bin/env node
/**
 * Ejecuta UNA suite de integración y deja evidencia en tests/integration/<app>/artifacts/:
 *   - salida en terminal (en vivo) y captura limpia en tests/integration/<app>/artifacts/<app>.log
 *   - resultado por test en tests/integration/<app>/artifacts/<app>.json
 *
 * Los 3 fallos preexistentes tolerados de backend (ver categories.json) se ejecutan
 * igual, pero se reportan aparte en report.tolerated y no cuentan en el resumen.
 *
 * Uso (--only es obligatorio; cada app se ejecuta con su propio run.cmd):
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
const MANIFEST_PATH = path.join(INTEGRATION, "categories.json")
const appDir = (app) => path.join(INTEGRATION, app)
// Los artefactos generados viven en <app>/artifacts/ y sin fechas (la fecha ya
// la da el commit). Las fuentes y descriptions.json quedan en la raíz de la app.
const artifactsDir = (app) => path.join(appDir(app), "artifacts")
const appJsonPath = (app) => path.join(artifactsDir(app), `${app}.json`)
const appLogPath = (app) => path.join(artifactsDir(app), `${app}.log`)
const appRawPath = (app) => path.join(artifactsDir(app), app === "frontend" ? "frontend-results.json" : `${app}.junit.xml`)

const args = process.argv.slice(2)
const argValue = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : fallback
}
const ONLY = argValue("only", "")
const REPARSE = args.includes("--reparse")
if (!["backend", "frontend", "agent-server"].includes(ONLY)) {
  process.stderr.write("Se requiere --only=<backend|frontend|agent-server> (cada app tiene su propio run.cmd)\n")
  process.exit(2)
}

// Fallos preexistentes documentados: corren, se reportan aparte y no cuentan.
const BACKEND_TOLERATED = new Set([
  "project-sync.integration.test.ts",
  "agent-token-persistence.integration.test.ts",
  "project-architecture-live.integration.test.ts",
])

mkdirSync(INTEGRATION, { recursive: true })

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

// Catálogo opcional de descripciones redactadas: tests/integration/<app>/descriptions.json
// Forma: { "<archivo relativo a la app>": { "<nombre exacto del test>": "Verifies that ..." } }
const descriptionsPath = path.join(appDir(ONLY), "descriptions.json")
const descriptionsCatalog = existsSync(descriptionsPath)
  ? JSON.parse(readFileSync(descriptionsPath, "utf8"))
  : {}
const targetByOriginalForDesc = new Map()
for (const item of manifest.files ?? []) {
  const target = String(item.target ?? "").replace(/\\/g, "/")
  const prefix = `tests/integration/${item.app}/`
  if (target.startsWith(prefix)) {
    targetByOriginalForDesc.set(String(item.original ?? "").replace(/\\/g, "/"), target.slice(prefix.length))
  }
}
const descriptionByFileAndName = new Map()
for (const [file, entries] of Object.entries(descriptionsCatalog)) {
  for (const [name, description] of Object.entries(entries ?? {})) {
    descriptionByFileAndName.set(`${String(file).replace(/\\/g, "/")}::${name}`, String(description))
  }
}

// Los ids de parámetros pytest pueden contener corchetes (p. ej. "[TODO_LIST = []]"),
// así que el nombre base se recorta en el PRIMER "[" cuando el nombre termina en "]".
function baseTestName(name) {
  const s = String(name ?? "")
  return s.endsWith("]") ? s.slice(0, s.indexOf("[")) : s
}
// Fallback por módulo+función: cubre nombres JUnit con ruta punteada y file vacío.
const descriptionByModuleAndBare = new Map()
for (const [file, entries] of Object.entries(descriptionsCatalog)) {
  const mod = String(file).replace(/\\/g, "/").split("/").pop().replace(/\.py$/, "")
  for (const [name, description] of Object.entries(entries ?? {})) {
    const bare = baseTestName(name).split("::").pop().split(".").pop()
    const key = `${mod}::${bare}`
    if (!descriptionByModuleAndBare.has(key)) descriptionByModuleAndBare.set(key, String(description))
  }
}

// Comando visible en el JSON/informe: rutas bajo la raíz del repo, relativas y portables.
// (Los argumentos de ejecución en sí no cambian.)
function relativizeArg(arg) {
  const s = String(arg)
  const eq = s.indexOf("=")
  const head = eq > 0 ? s.slice(0, eq + 1) : ""
  const val = eq > 0 ? s.slice(eq + 1) : s
  const normVal = val.replace(/\\/g, "/")
  const normRoot = ROOT.replace(/\\/g, "/")
  return normVal.startsWith(normRoot + "/") ? head + normVal.slice(normRoot.length + 1) : s
}

function relativeTestFile(app, filePath) {
  const raw = String(filePath ?? "").replace(/\\/g, "/")
  if (!raw) return ""
  const marker = `/tests/integration/${app}/`
  const index = raw.indexOf(marker)
  if (index >= 0) return raw.slice(index + marker.length)
  return targetByOriginalForDesc.get(raw) ?? raw
}

function humanizeDescription(name) {
  let text = String(name ?? "").split("::").pop() ?? ""
  text = baseTestName(text).replace(/^test_/, "").replace(/_/g, " ")
    .replace(/\s+/g, " ").trim()
  if (!text) return "Test case."
  text = text.charAt(0).toUpperCase() + text.slice(1)
  return text.endsWith(".") ? text : `${text}.`
}

function descriptionFor(app, test) {
  const file = relativeTestFile(app, test.file)
  const exact = descriptionByFileAndName.get(`${file}::${test.name}`)
  if (exact) return { description: exact, descriptionSource: "catalog" }
  const baseName = baseTestName(test.name)
  const byBase = descriptionByFileAndName.get(`${file}::${baseName}`)
  if (byBase) return { description: byBase, descriptionSource: "catalog" }
  const modulePart = String(test.name ?? "").split("::")[0].split(".").pop()
  const bareFunc = baseName.split("::").pop().split(".").pop()
  const byModule = descriptionByModuleAndBare.get(`${modulePart}::${bareFunc}`)
  if (byModule) return { description: byModule, descriptionSource: "catalog" }
  return { description: humanizeDescription(test.name), descriptionSource: "fallback" }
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
  const header = `RUN ${label}\n  cwd: ${cwd}\n  command: ${command} ${cmdArgs.join(" ")}\n\n`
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
      const footer = `\nEXIT ${label} | code=${code}\n`
      mkdirSync(path.dirname(logPath), { recursive: true })
      writeFileSync(logPath, header + normalizeLog(raw) + footer, "utf8")
      console.log(footer.trim())
      resolve({ code, logPath, output: raw })
    })
  })
}

// Sin rastro de fecha ni duración en los artefactos: el reloj y los tiempos
// cambian en cada corrida y romperían la reproducibilidad.
function normalizeVolatileText(text) {
  return String(text)
    // pytest crea un directorio temporal con contador incremental por corrida.
    .replace(/(pytest-of-[^\\/\s]+[\\/])pytest-\d+/g, "$1pytest-N")
    // Timestamps ISO-8601 emitidos en tiempo de ejecución (logs, diffs de tests).
    .replace(/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})\b/g, "<timestamp>")
    // Comentario final del reporter JUnit de node:test y líneas equivalentes.
    .replace(/duration_ms\s+\d+(?:\.\d+)?/g, "duration_ms N")
}

function normalizeLog(text) {
  return normalizeVolatileText(stripAnsi(text))
    .split(/\r?\n/)
    .map((line) => {
      let out = line
      // node:test spec: "✔ test (123.4567ms)" / "✖ test (123ms)".
      out = out.replace(/^(\s*[✔✖√×]\s+.*?)\s+\(\d+(?:\.\d+)?ms\)$/, "$1")
      // node:test resumen: "ℹ duration_ms 150627.52".
      out = out.replace(/^(\s*ℹ\s+duration_ms)\s+.*$/, "$1 N")
      // vitest: "Duration  30.10s" / "Duration  24.86s (tests 42%, ...)".
      out = out.replace(/^(\s*Duration)\s+\d+(?:\.\d+)?\s*s(?:\s*\([^)]*\))?$/, "$1 N s")
      out = out.replace(/^\s*Start at\s+.*$/, "")
      // vitest: "V ../file.test.tsx (8 tests) 3481ms".
      out = out.replace(/^(\s*[Vv×✓✗√]\s+.*?)\s+\d+ms$/, "$1")
      // vitest: pista de rendimiento del entorno ("→ 69.25s total, 38% of tracked time").
      out = out.replace(/(\d+(?:\.\d+)?)s total/, "N s total").replace(/\d+% of tracked time/, "N% of tracked time")
      // pytest: "1 failed, 94 passed, 1 skipped in 46.55s".
      out = out.replace(/(\bin\s+)\d+(?:\.\d+)?s(?=\s*=|\s*$)/, "$1N s")
      return out
    })
    .join("\n")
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

function normalizeRawArtifact(app, rawPath) {
  const rawText = readFileSync(rawPath, "utf8")
  let cleaned
  if (app === "frontend") {
    const data = JSON.parse(rawText)
    delete data.startTime
    // El reporter JSON emite los archivos en orden de ejecución: se fija un
    // orden estable para que el crudo no dependa del secuenciador.
    data.testResults = [...(data.testResults ?? [])].sort((a, b) => String(a.name).localeCompare(String(b.name)))
    for (const suite of data.testResults) {
      delete suite.startTime
      delete suite.endTime
      for (const assertion of suite.assertionResults ?? []) delete assertion.duration
    }
    cleaned = JSON.stringify(data, null, 2) + "\n"
  } else {
    cleaned = rawText
      .replace(/\s+timestamp="[^"]*"/g, "")
      .replace(/\s+time="[^"]*"/g, "")
  }
  cleaned = normalizeVolatileText(cleaned)
  if (cleaned !== rawText) writeFileSync(rawPath, cleaned, "utf8")
}

const apps = ["backend", "frontend", "agent-server"].filter((app) => !ONLY || ONLY === app)
const runResults = []
mkdirSync(artifactsDir(ONLY), { recursive: true })

// Guarda un resumen compacto de la corrida anterior antes de sobrescribirla.
// El historial no duplica JSON, crudos ni capturas: solo summary + logs gz.
function snapshotPreviousRuns() {
  // Historial propio de cada app: tests/integration/<app>/artifacts/history/<nnn>/ (sin fechas)
  for (const app of apps) {
    const reportPath = appJsonPath(app)
    if (!existsSync(reportPath)) continue
    const report = JSON.parse(readFileSync(reportPath, "utf8"))
    const previous = [{
      app,
      summary: report.summary,
      failures: (report.tests ?? []).filter((t) => t.status === "failed").length,
    }]
    const historyRoot = path.join(artifactsDir(app), "history")
    const nums = existsSync(historyRoot)
      ? readdirSync(historyRoot, { withFileTypes: true }).filter((e) => e.isDirectory() && /^\d+$/.test(e.name)).map((e) => Number(e.name))
      : []
    const stamp = String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, "0")
    const snapshot = path.join(historyRoot, stamp)
    mkdirSync(snapshot, { recursive: true })
    writeFileSync(path.join(snapshot, "summary.json"), JSON.stringify(previous, null, 2) + "\n", "utf8")
    const logPath = appLogPath(app)
    if (existsSync(logPath)) {
      writeFileSync(path.join(snapshot, `${app}.log.gz`), gzipSync(readFileSync(logPath), { mtime: 0 }))
    }
    const keep = Math.max(0, Number(argValue("keep", "5")) || 0)
    const dirs = readdirSync(historyRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort().reverse()
    for (const old of dirs.slice(keep)) rmSync(path.join(historyRoot, old), { recursive: true, force: true })
  }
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
      // Un archivo a la vez y un orden barajado con semilla fija: la salida
      // concurrente y el orden por duraciones cacheadas hacían variar el log.
      "--no-file-parallelism",
      "--sequence.shuffle.files", "--sequence.seed=1",
      "--reporter=verbose", "--reporter=json",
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
    execution = { code: previous.exitCode ?? 0, output: "" }
  } else {
    execution = await runCommand({ command, args: cmdArgs, cwd, logPath, label: app, extraEnv })
  }

  if (existsSync(rawPath)) {
    // Sin rastro de fecha ni duración en el crudo: JUnit trae timestamp/time por
    // suite y caso, y el JSON de vitest trae startTime/endTime/duration.
    normalizeRawArtifact(app, rawPath)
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

  const testsWithCategory = tests.map((t) => {
    const { description, descriptionSource } = descriptionFor(app, t)
    return {
      ...t,
      category: categoryFor(app, t.file || ""),
      description,
      descriptionSource,
    }
  })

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
    command: `${command} ${cmdArgs.map(relativizeArg).join(" ")}`,
    exitCode: execution.code,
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
const appendLog = path.join(artifactsDir(apps[0]), "run.log")
const entry = `apps=${apps.join(",")}\n`
writeFileSync(appendLog, (existsSync(appendLog) ? readFileSync(appendLog, "utf8") : "") + entry, "utf8")

if (runResults.some((r) => r.summary.total === 0)) process.exitCode = 1
