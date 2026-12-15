#!/usr/bin/env node
/**
 * Ejecuta la suite de agentes, genera capturas opcionales, construye el informe
 * y verifica enlaces, conteos y limpieza de artefactos.
 *
 *   node tests/agents/maintainability/scripts/run-and-report.mjs
 *   node tests/agents/maintainability/scripts/run-and-report.mjs --verify --with-captures
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPORTS = path.resolve(HERE, "..")
const ROOT = path.resolve(REPORTS, "..", "..", "..")
const args = process.argv.slice(2)

function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, { cwd: ROOT, stdio: "inherit" })
  if (result.status !== 0) throw new Error(`${command} terminó con código ${result.status}`)
}

function verify() {
  const problems = []
  const mdPath = path.join(REPORTS, "agent-tests-report.md")
  if (!existsSync(mdPath)) {
    console.error("Verificación fallida: falta agent-tests-report.md")
    process.exitCode = 1
    return
  }
  for (const match of readFileSync(mdPath, "utf8").matchAll(/\]\(([^)]+)\)/g)) {
    const target = match[1]
    if (/^(https?:|data:|#|mailto:)/.test(target)) continue
    const clean = target.replace(/^\.\//, "").split("#")[0]
    if (clean && !existsSync(path.resolve(REPORTS, clean))) problems.push(`md: ${target}`)
  }
  const reportPath = path.join(REPORTS, "agents.json")
  const report = JSON.parse(readFileSync(reportPath, "utf8"))
  for (const key of ["log", "raw"]) {
    if (!existsSync(path.resolve(ROOT, report[key]))) problems.push(`agents.${key}: ${report[key]}`)
  }
  if (report.summary.total !== report.tests.length) problems.push("agents: total != tests.length")
  const raw = readFileSync(path.resolve(ROOT, report.raw), "utf8")
  const rawCount = (raw.match(/<testcase\b/g) ?? []).length
  if (rawCount !== report.summary.total) problems.push(`agents: crudo ${rawCount} != ${report.summary.total}`)
  for (const test of report.tests ?? []) {
    if (!test.description) problems.push(`agents: sin descripción: ${test.name}`)
    else if (test.descriptionSource !== "catalog") problems.push(`agents: descripción no catalogada (${test.descriptionSource}): ${test.name}`)
  }
  const descPath = path.join(REPORTS, "descriptions.json")
  if (!existsSync(descPath)) problems.push("falta descriptions.json (catálogo de descripciones)")
  else {
    const catalog = JSON.parse(readFileSync(descPath, "utf8"))
    const catalogCount = Object.values(catalog).reduce((acc, entries) => acc + Object.keys(entries ?? {}).length, 0)
    const cataloged = (report.tests ?? []).filter((t) => t.descriptionSource === "catalog").length
    if (catalogCount !== cataloged) problems.push(`descriptions.json: ${catalogCount} entradas != ${cataloged} tests catalogados en agents.json`)
  }
  if (existsSync(path.join(REPORTS, "reports"))) problems.push("artefacto obsoleto: reports/")
  for (const file of readdirSync(REPORTS)) if (file.endsWith(".html")) problems.push(`HTML no deseado: ${file}`)

  if (problems.length) {
    console.error("Verificación fallida:\n" + problems.join("\n"))
    process.exitCode = 1
  } else {
    console.log("Verificación OK: enlaces, conteos y limpieza de artefactos.")
  }
}

run("node", ["tests/agents/maintainability/scripts/run-agent-tests.mjs", ...args.filter((a) => !a.startsWith("--with") && a !== "--verify")])
if (args.includes("--with-captures")) {
  run("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "tests\\agents\\maintainability\\scripts\\capture-wt-runs.ps1"])
}
run("node", ["tests/agents/maintainability/scripts/build-report.mjs"])
if (args.includes("--verify")) verify()
console.log(`Informe final: ${path.relative(ROOT, path.join(REPORTS, "agent-tests-report.md")).replace(/\\/g, "/")}`)
