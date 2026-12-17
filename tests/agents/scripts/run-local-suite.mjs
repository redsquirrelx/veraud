#!/usr/bin/env node
/**
 * Ejecuta una suite local de agentes con LLM simulado y deja evidencia
 * determinista en <suite>/artifacts/:
 *   - agents.log            captura limpia de la terminal (sin rutas ni tiempos)
 *   - agents.junit.xml      resultado de pytest (sin tiempos ni hostname)
 *   - agents.json           resultado por test + categoría (sin timestamps)
 *   - run.log               resumen de una línea
 *
 * Uso:
 *   node tests/agents/scripts/run-local-suite.mjs --suite tests/agents/maintainability/local-llm-simulado
 *   node tests/agents/scripts/run-local-suite.mjs --suite ... --reparse
 *   node tests/agents/scripts/run-local-suite.mjs --suite ... --verify
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, "..", "..", "..")

const args = process.argv.slice(2)
function argument(name) {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}
const SUITE_ARG = argument("--suite")
if (!SUITE_ARG) {
  process.stderr.write("Falta --suite <ruta de la suite local>\n")
  process.exit(1)
}
const SUITE = path.resolve(ROOT, SUITE_ARG)
const SUITE_REL = path.relative(ROOT, SUITE).replace(/\\/g, "/")
const ARTIFACTS = path.join(SUITE, "artifacts")
const MANIFEST_PATH = path.join(SUITE, "config", "categories.json")
const DESCRIPTIONS_PATH = path.join(SUITE, "descriptions.json")
const JSON_PATH = path.join(ARTIFACTS, "agents.json")
const LOG_PATH = path.join(ARTIFACTS, "agents.log")
const RAW_PATH = path.join(ARTIFACTS, "agents.junit.xml")
const RUN_LOG = path.join(ARTIFACTS, "run.log")
const REPARSE = args.includes("--reparse")
const VERIFY = args.includes("--verify")

function stripAnsi(text) {
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/\u001B\[[0-?]*[ -/]*[@-~]/g, "")
    .replace(/\u001B\][^\u0007]*(?:\u0007|\u001B\\)/g, "")
}

const PYTEST_ARGS = [
  "run", "--directory", "agent-server", "python", "-m", "pytest",
  `../${SUITE_REL}/cases`,
  "-v", "--tb=short",
  `--junitxml=../${SUITE_REL}/artifacts/agents.junit.xml`,
]
const COMMAND = `uv ${PYTEST_ARGS.join(" ")}`

function sanitizeLog(text) {
  let value = text
  const variants = (target) => [target, target.replace(/\\/g, "/"), target.replace(/\\/g, "\\\\")]
  const venv = path.join(ROOT, "agent-server", ".venv")
  for (const variant of variants(venv)) value = value.split(variant).join("<venv>")
  for (const variant of variants(ROOT)) value = value.split(variant).join("")
  for (const variant of variants(process.env.TEMP ?? "")) if (variant) value = value.split(variant).join("<temp>")
  for (const variant of variants(process.env.LOCALAPPDATA ?? "")) if (variant) value = value.split(variant).join("<localappdata>")
  value = value.replace(/^platform .*$/gm, "platform <platform> -- Python <python>")
  value = value.replace(/^rootdir: .*$/gm, "rootdir: <repo>")
  value = value.replace(/^cachedir: .*$/gm, "cachedir: <repo>/.pytest_cache")
  value = value.replace(/^(\.\.[\\/])+tests[\\/]/gm, "tests/")
  value = value.replace(/tests[\\/]agents[\\/][^\s:'"]*/g, (match) => match.replace(/\\/g, "/"))
  value = value.replace(/(^|\s)\\(?=tests\/)/gm, "$1")
  value = value.replace(/=+ (.*?) in [0-9.]+s =+/g, "=========== $1 ===========")
  return value
}

function runCommand() {
  const header = `RUN agents\n  command: ${COMMAND}\n\n`
  console.log(`\n=== agents ===\n$ ${COMMAND}`)

  return new Promise((resolve) => {
    const child = spawn("uv", PYTEST_ARGS, {
      cwd: ROOT,
      shell: process.platform === "win32",
      env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1", PYTHONHASHSEED: "0" },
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
      const footer = `\nEXIT agents | code=${code}\n`
      mkdirSync(ARTIFACTS, { recursive: true })
      writeFileSync(LOG_PATH, sanitizeLog(header + stripAnsi(raw) + footer), "utf8")
      console.log(footer.trim())
      resolve({ code })
    })
  })
}

function sanitizeJunit(xml) {
  return xml
    .replace(/\btime="[^"]*"/g, 'time="0"')
    .replace(/\btimestamp="[^"]*"/g, "")
    .replace(/\bhostname="[^"]*"/g, "")
    .replace(/\b(file|url)="([^"]*)"/g, (match, attr, value) => {
      const clean = value.replace(/\\/g, "/")
      const at = clean.indexOf(SUITE_REL)
      return at >= 0 ? `${attr}="${clean.slice(at)}"` : match
    })
}

function decodeXml(value) {
  return value
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&#(\d+)/g, (_m, n) => String.fromCharCode(Number(n)))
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
    for (const tc of suite[2].matchAll(/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)) {
      const a = attrsOf(tc[1])
      const body = tc[2] ?? ""
      const failure = body.match(/<(failure|error)\b([^>]*)>([\s\S]*?)<\/\1>/i)
      let status = "passed"
      let error = null
      if (failure) {
        status = "failed"
        const detail = attrsOf(failure[2])
        error = detail.message || decodeXml(failure[3]).trim().slice(0, 4000) || "failure"
      } else if (/<skipped\b/i.test(body)) status = "skipped"
      tests.push({
        name: [a.classname ?? "", a.name ?? ""].filter(Boolean).join("::"),
        file: a.file ?? "",
        status,
        error,
      })
    }
  }
  return tests
}

const manifest = existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) : { files: [] }
const moduleToFile = new Map()
const categoryByPath = new Map()
for (const item of manifest.files ?? []) {
  const normalized = String(item.original).replace(/\\/g, "/")
  categoryByPath.set(normalized, item.category)
  moduleToFile.set(path.basename(item.original, ".py"), normalized)
}

function categoryFor(file) {
  return categoryByPath.get(String(file).replace(/\\/g, "/")) ?? "agents-uncategorized"
}

const descriptionsCatalog = existsSync(DESCRIPTIONS_PATH)
  ? JSON.parse(readFileSync(DESCRIPTIONS_PATH, "utf8"))
  : {}
function baseTestName(name) {
  const s = String(name ?? "")
  return s.endsWith("]") ? s.slice(0, s.indexOf("[")) : s
}
const descriptionByFileAndName = new Map()
const descriptionByModuleAndBare = new Map()
for (const [file, entries] of Object.entries(descriptionsCatalog)) {
  const relFile = String(file).replace(/\\/g, "/")
  const mod = relFile.split("/").pop().replace(/\.py$/, "")
  for (const [name, description] of Object.entries(entries ?? {})) {
    descriptionByFileAndName.set(`${relFile}::${name}`, String(description))
    const bare = baseTestName(name).split("::").pop().split(".").pop()
    const key = `${mod}::${bare}`
    if (!descriptionByModuleAndBare.has(key)) descriptionByModuleAndBare.set(key, String(description))
  }
}
function humanizeDescription(name) {
  let text = String(name ?? "").split("::").pop() ?? ""
  text = baseTestName(text).replace(/^test_/, "").replace(/_/g, " ").replace(/\s+/g, " ").trim()
  if (!text) return "Test case."
  text = text.charAt(0).toUpperCase() + text.slice(1)
  return text.endsWith(".") ? text : `${text}.`
}
function descriptionFor(test) {
  const fullFile = String(test.file ?? "").replace(/\\/g, "/")
  const marker = `${SUITE_REL}/`
  const at = fullFile.indexOf(marker)
  const file = at >= 0 ? fullFile.slice(at + marker.length) : fullFile
  const exact = descriptionByFileAndName.get(`${file}::${test.name}`)
  if (exact) return { description: exact, descriptionSource: "catalog" }
  const byBase = descriptionByFileAndName.get(`${file}::${baseTestName(test.name)}`)
  if (byBase) return { description: byBase, descriptionSource: "catalog" }
  const modulePart = String(test.name ?? "").split("::")[0].split(".").pop()
  const bareFunc = baseTestName(test.name).split("::").pop().split(".").pop()
  const byModule = descriptionByModuleAndBare.get(`${modulePart}::${bareFunc}`)
  if (byModule) return { description: byModule, descriptionSource: "catalog" }
  return { description: humanizeDescription(test.name), descriptionSource: "fallback" }
}

function normalizePytestName(name) {
  const pieces = name.split("::")
  const dotted = (pieces[0] ?? "").split(".")
  const index = dotted.findIndex((part) => moduleToFile.has(part))
  if (index < 0) return null
  const module = dotted[index]
  pieces[0] = [module, ...dotted.slice(index + 1)].join(".")
  return { name: pieces.join("::"), file: moduleToFile.get(module) }
}

function verify(report) {
  const problems = []
  for (const test of report.tests ?? []) {
    if (!test.description) problems.push(`sin descripción: ${test.name}`)
    else if (test.descriptionSource !== "catalog") problems.push(`descripción no catalogada (${test.descriptionSource}): ${test.name}`)
  }
  const manifestFiles = new Set((manifest.files ?? []).map((item) => String(item.original).replace(/\\/g, "/")))
  for (const test of report.tests ?? []) {
    if (!manifestFiles.has(String(test.file).replace(/\\/g, "/"))) problems.push(`categories.json sin entrada para: ${test.file}`)
  }
  if (existsSync(path.join(SUITE, "reports"))) problems.push("artefacto obsoleto: reports/")
  if (problems.length) {
    console.error("Verificación fallida:\n" + problems.join("\n"))
    process.exitCode = 1
  } else {
    console.log("Verificación OK: conteos, descripciones y limpieza de artefactos.")
  }
}

mkdirSync(ARTIFACTS, { recursive: true })
const execution = REPARSE
  ? (() => {
      const previous = existsSync(JSON_PATH) ? JSON.parse(readFileSync(JSON_PATH, "utf8")) : {}
      return { code: previous.exitCode ?? 0 }
    })()
  : await runCommand()

if (!existsSync(RAW_PATH)) {
  process.stderr.write(`No se generó el resultado crudo: ${RAW_PATH}\n`)
  process.exitCode = 1
} else {
  const rawXml = sanitizeJunit(readFileSync(RAW_PATH, "utf8"))
  writeFileSync(RAW_PATH, rawXml, "utf8")
  const tests = parseJunit(rawXml).map((test) => {
    const normalized = normalizePytestName(test.name)
    if (normalized) {
      test.file = normalized.file
      test.name = normalized.name
    }
    const { description, descriptionSource } = descriptionFor(test)
    return { ...test, category: categoryFor(test.file), description, descriptionSource }
  })
  const summary = { total: tests.length, passed: 0, failed: 0, skipped: 0 }
  for (const test of tests) summary[test.status] = (summary[test.status] ?? 0) + 1
  const report = {
    app: "agents",
    command: COMMAND,
    exitCode: execution.code,
    log: `${SUITE_REL}/artifacts/agents.log`,
    raw: `${SUITE_REL}/artifacts/agents.junit.xml`,
    summary,
    tests,
  }
  writeFileSync(JSON_PATH, JSON.stringify(report, null, 2) + "\n", "utf8")
  console.log(`\n=== Resultado de agentes ===\n${summary.total} tests · ${summary.passed} passed · ${summary.failed} failed · ${summary.skipped} skipped`)
  writeFileSync(RUN_LOG,
    `suite=agents status=${summary.failed ? "failed" : "passed"} tests=${summary.total} passed=${summary.passed} failed=${summary.failed} skipped=${summary.skipped}\n`,
    "utf8",
  )
  if (summary.total === 0) process.exitCode = 1
  if (execution.code !== 0) process.exitCode = execution.code || 1
  if (VERIFY) verify(report)
}
