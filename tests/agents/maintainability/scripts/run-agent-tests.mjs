#!/usr/bin/env node
/**
 * Ejecuta maintainability v2 y deja evidencia en tests/agents/maintainability/:
 *   - agents.log            captura limpia de la terminal
 *   - agents.junit.xml      resultado crudo de pytest
 *   - agents.json           resultado por test + categoría
 *
 * Uso:
 *   node tests/agents/maintainability/scripts/run-agent-tests.mjs
 *   node tests/agents/maintainability/scripts/run-agent-tests.mjs --reparse
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPORTS = path.resolve(HERE, "..")
const ROOT = path.resolve(REPORTS, "..", "..", "..")
const MANIFEST_PATH = path.join(REPORTS, "config", "categories.json")
const JSON_PATH = path.join(REPORTS, "agents.json")
const LOG_PATH = path.join(REPORTS, "agents.log")
const RAW_PATH = path.join(REPORTS, "agents.junit.xml")
const RUN_LOG = path.join(REPORTS, "run.log")

const args = process.argv.slice(2)
const REPARSE = args.includes("--reparse")

function stripAnsi(text) {
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/\u001B\[[0-?]*[ -/]*[@-~]/g, "")
    .replace(/\u001B\][^\u0007]*(?:\u0007|\u001B\\)/g, "")
}

function runCommand() {
  const started = Date.now()
  const command = "uv"
  const cmdArgs = [
    "run", "--directory", "agent-server", "python", "-m", "pytest", "../tests/agents/maintainability/cases",
    "-v", "--tb=short", "--durations=10", `--junitxml=${RAW_PATH}`,
  ]
  const header = `[${new Date().toISOString()}] RUN agents\n  cwd: ${ROOT}\n  command: ${command} ${cmdArgs.join(" ")}\n\n`
  console.log(`\n=== agents ===\n$ ${command} ${cmdArgs.join(" ")}`)

  return new Promise((resolve) => {
    const child = spawn(command, cmdArgs, {
      cwd: ROOT,
      shell: process.platform === "win32",
      env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" },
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
      const footer = `\n[${new Date().toISOString()}] EXIT agents | code=${code} | duration=${Date.now() - started}ms\n`
      mkdirSync(REPORTS, { recursive: true })
      writeFileSync(LOG_PATH, header + stripAnsi(raw) + footer, "utf8")
      console.log(footer.trim())
      resolve({ code, durationMs: Date.now() - started })
    })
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
        durationMs: Math.round(Number(a.time ?? 0) * 1000),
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

// Catálogo de descripciones redactadas: tests/agents/maintainability/descriptions.json
// Forma: { "<archivo relativo a la suite>": { "<nombre exacto del test>": "Verifies that ..." } }
const DESCRIPTIONS_PATH = path.join(REPORTS, "descriptions.json")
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
  const marker = "tests/agents/maintainability/"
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

mkdirSync(REPORTS, { recursive: true })
const execution = REPARSE
  ? (() => {
      const previous = existsSync(JSON_PATH) ? JSON.parse(readFileSync(JSON_PATH, "utf8")) : {}
      return { code: previous.exitCode ?? 0, durationMs: previous.durationMs ?? 0 }
    })()
  : await runCommand()

if (!existsSync(RAW_PATH)) {
  process.stderr.write(`No se generó el resultado crudo: ${RAW_PATH}\n`)
  process.exitCode = 1
} else {
  const tests = parseJunit(readFileSync(RAW_PATH, "utf8")).map((test) => {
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
  const command = "uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10"
  const report = {
    app: "agents",
    generatedAt: new Date().toISOString(),
    command,
    exitCode: execution.code,
    durationMs: execution.durationMs,
    log: "tests/agents/maintainability/agents.log",
    raw: "tests/agents/maintainability/agents.junit.xml",
    summary,
    tests,
  }
  writeFileSync(JSON_PATH, JSON.stringify(report, null, 2) + "\n", "utf8")
  console.log(`\n=== Resultado de agentes ===\n${summary.total} tests · ${summary.passed} passed · ${summary.failed} failed · ${summary.skipped} skipped`)
  writeFileSync(RUN_LOG,
    `[${new Date().toISOString()}] suite=agents status=${summary.failed ? "failed" : "passed"}\n`,
    "utf8",
  )
  if (summary.total === 0) process.exitCode = 1
  if (execution.code !== 0) process.exitCode = execution.code || 1
}
