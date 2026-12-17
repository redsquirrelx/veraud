#!/usr/bin/env node
/**
 * Ejecuta UNA suite de integración (--only es obligatorio), regenera su informe
 * en tests/integration/<app>/artifacts/ y expone el resultado final.
 *   tests\integration\backend\run.cmd        # entrada de cada app
 *   node tests/integration/scripts/run-and-report.mjs --only=backend --verify
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, "..", "..", "..")
const INTEGRATION = path.join(ROOT, "tests", "integration")
const args = process.argv.slice(2)
const onlyArg = args.find((a) => a.startsWith("--only="))
const ONLY = onlyArg ? onlyArg.slice("--only=".length) : ""
if (!["backend", "frontend", "agent-server"].includes(ONLY)) {
  console.error("Se requiere --only=<backend|frontend|agent-server> (cada app tiene su propio run.cmd)")
  process.exit(2)
}
const APP_DIR = path.join(INTEGRATION, ONLY)
// Los artefactos generados viven en <app>/artifacts/ (fuentes y descriptions.json en la raíz).
const ARTIFACTS_DIR = path.join(APP_DIR, "artifacts")

function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, { cwd: ROOT, stdio: "inherit" })
  if (result.status !== 0) throw new Error(`${command} terminó con código ${result.status}`)
}

function verify() {
  const problems = []
  const check = (label, target) => {
    if (/^(https?:|data:|#|mailto:)/.test(target)) return
    const clean = target.replace(/^\.\//, "").split("#")[0]
    if (clean && !existsSync(path.resolve(ARTIFACTS_DIR, clean))) problems.push(`${label}: ${target}`)
  }
  const markdown = readFileSync(path.join(ARTIFACTS_DIR, "integration-tests-report.md"), "utf8")
  for (const match of markdown.matchAll(/\]\(([^)]+)\)/g)) check("md", match[1])
  for (const app of [ONLY]) {
    const report = JSON.parse(readFileSync(path.join(ARTIFACTS_DIR, `${app}.json`), "utf8"))
    for (const key of ["log", "raw"]) {
      if (!existsSync(path.resolve(ROOT, report[key]))) problems.push(`${app}.${key}: ${report[key]}`)
    }
    if (report.summary.total !== report.tests.length) problems.push(`${app}: total != tests.length`)
    const raw = readFileSync(path.resolve(ROOT, report.raw), "utf8")
    const rawCount = app === "frontend"
      ? JSON.parse(raw).numTotalTests
      : (raw.match(/<testcase\b/g) ?? []).length
    const expectedRaw = report.summary.total + (report.tolerated?.summary?.total ?? 0)
    if (rawCount !== expectedRaw) problems.push(`${app}: crudo ${rawCount} != ${expectedRaw}`)
    const allTests = [...(report.tests ?? []), ...((report.tolerated && report.tolerated.tests) || [])]
    for (const test of allTests) {
      if (!test.description) problems.push(`${app}: sin descripción: ${test.name}`)
    }
    const descPath = path.join(APP_DIR, "descriptions.json")
    if (existsSync(descPath)) {
      const fallback = allTests.filter((t) => t.descriptionSource !== "catalog")
      if (fallback.length) {
        problems.push(`${app}: ${fallback.length} tests sin descripción catalogada (p. ej. ${fallback[0].name})`)
      }
      const catalog = JSON.parse(readFileSync(descPath, "utf8"))
      const manifest = JSON.parse(readFileSync(path.join(INTEGRATION, "categories.json"), "utf8"))
      const targetByOriginal = new Map()
      for (const item of manifest.files ?? []) {
        if (item.app !== app) continue
        targetByOriginal.set(
          String(item.original).replace(/\\/g, "/"),
          String(item.target).replace(/\\/g, "/").replace(`tests/integration/${app}/`, ""))
      }
      const relFile = (rawFile) => {
        const rawName = String(rawFile ?? "").replace(/\\/g, "/")
        if (targetByOriginal.has(rawName)) return targetByOriginal.get(rawName)
        const marker = `/tests/integration/${app}/`
        const index = rawName.indexOf(marker)
        return index >= 0 ? rawName.slice(index + marker.length) : rawName
      }
      const baseName = (n) => {
        const s = String(n ?? "")
        return s.endsWith("]") ? s.slice(0, s.indexOf("[")) : s
      }
      const bare = (n) => baseName(n).split("::").pop().split(".").pop()
      const modOf = (n) => String(n ?? "").split("::")[0].split(".").pop()
      const used = new Set()
      for (const t of allTests) {
        const f = relFile(t.file)
        if (catalog[f]) {
          if (catalog[f][t.name]) used.add(`${f}::${t.name}`)
          if (catalog[f][baseName(t.name)]) used.add(`${f}::${baseName(t.name)}`)
        }
        const mod = modOf(t.name)
        const b = bare(t.name)
        for (const [cf, entries] of Object.entries(catalog)) {
          if (cf.split("/").pop().replace(/\.py$/, "") !== mod) continue
          for (const cn of Object.keys(entries ?? {})) {
            if (bare(cn) === b) used.add(`${cf}::${cn}`)
          }
        }
      }
      for (const [file, entries] of Object.entries(catalog)) {
        for (const name of Object.keys(entries ?? {})) {
          const key = `${file}::${name}`
          if (!used.has(key)) {
            problems.push(`${app}: descripción obsoleta sin test: ${key}`)
          }
        }
      }
    }
    // Los generados deben vivir solo en artifacts/: nada plano en la raíz de la app.
    const flat = [`${ONLY}.json`, `${ONLY}.log`, "run.log",
      "integration-tests-report.md", "integration-tests-report.pdf", "history",
      `${ONLY}-screenshot.png`, `${ONLY}-metadata.json`,
      ONLY === "frontend" ? "frontend-results.json" : `${ONLY}.junit.xml`]
    for (const name of flat) {
      if (existsSync(path.join(APP_DIR, name))) problems.push(`artefacto plano fuera de artifacts/: ${name}`)
    }
  }
  if (existsSync(path.join(INTEGRATION, "reports"))) problems.push("artefacto obsoleto: reports/")
  const obsoleteRoot = [
    "run.cmd", "summary-all.png", "run.log", "integration-tests-report.md", "integration-tests-report.pdf",
    "backend.json", "backend.log", "backend.junit.xml", "backend-screenshot.png", "backend-metadata.json",
    "frontend.json", "frontend.log", "frontend-results.json", "frontend-screenshot.png", "frontend-metadata.json",
    "agent-server.json", "agent-server.log", "agent-server.junit.xml", "agent-server-screenshot.png", "agent-server-metadata.json",
  ]
  for (const file of obsoleteRoot) {
    if (existsSync(path.join(INTEGRATION, file))) problems.push(`artefacto plano obsoleto en raíz: ${file}`)
  }
  if (existsSync(path.join(INTEGRATION, "history"))) problems.push("artefacto obsoleto: history/ en raíz (ahora va por app)")
  for (const dir of [INTEGRATION, APP_DIR, ARTIFACTS_DIR]) {
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir)) {
      if (file.endsWith(".html")) problems.push(`HTML no deseado: ${path.join(dir, file)}`)
    }
  }
  if (problems.length) {
    console.error("Verificación fallida:\n" + problems.join("\n"))
    process.exitCode = 1
  } else {
    console.log("Verificación OK: enlaces, conteos y limpieza de artefactos.")
  }
}

run("node", ["tests/integration/scripts/run-integration-tests.mjs", ...args.filter((a) => a !== "--verify")])
run("node", ["tests/integration/scripts/build-report.mjs", `--only=${ONLY}`])
if (args.includes("--verify")) verify()
console.log(`Informe final: ${path.relative(ROOT, path.join(ARTIFACTS_DIR, "integration-tests-report.md")).replace(/\\/g, "/")}`)
