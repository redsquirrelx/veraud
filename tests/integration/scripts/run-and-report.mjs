#!/usr/bin/env node
/**
 * Ejecuta las suites de integración, regenera el informe y expone el resultado final.
 *   node tests/integration/scripts/run-and-report.mjs
 *   node tests/integration/scripts/run-and-report.mjs --only=backend --verify
 *   node tests/integration/scripts/run-and-report.mjs --with-captures   # incluye capturas WT reales
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, "..", "..", "..")
const REPORTS = path.join(ROOT, "tests", "integration")
const args = process.argv.slice(2)

function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, { cwd: ROOT, stdio: "inherit" })
  if (result.status !== 0) throw new Error(`${command} terminó con código ${result.status}`)
}

function verify() {
  const problems = []
  const check = (label, target) => {
    if (/^(https?:|data:|#|mailto:)/.test(target)) return
    const clean = target.replace(/^\.\//, "").split("#")[0]
    if (clean && !existsSync(path.resolve(REPORTS, clean))) problems.push(`${label}: ${target}`)
  }
  const markdown = readFileSync(path.join(REPORTS, "integration-tests-report.md"), "utf8")
  for (const match of markdown.matchAll(/\]\(([^)]+)\)/g)) check("md", match[1])
  for (const app of ["backend", "frontend", "agent-server"]) {
    const report = JSON.parse(readFileSync(path.join(REPORTS, `${app}.json`), "utf8"))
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
  }
  if (existsSync(path.join(REPORTS, "reports"))) problems.push("artefacto obsoleto: reports/")
  for (const file of readdirSync(REPORTS)) {
    if (file.endsWith(".html")) problems.push(`HTML no deseado: ${file}`)
  }
  if (problems.length) {
    console.error("Verificación fallida:\n" + problems.join("\n"))
    process.exitCode = 1
  } else {
    console.log("Verificación OK: enlaces, conteos y limpieza de artefactos.")
  }
}

run("node", ["tests/integration/scripts/run-integration-tests.mjs", ...args.filter((a) => !a.startsWith("--with") && a !== "--verify")])
run("node", ["tests/integration/scripts/build-report.mjs"])
if (args.includes("--with-captures")) {
  run("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "tests\\integration\\scripts\\capture-wt-runs.ps1"])
}
if (args.includes("--verify")) verify()
console.log(`Informe final: ${path.relative(ROOT, path.join(REPORTS, "integration-tests-report.md")).replace(/\\/g, "/")}`)
