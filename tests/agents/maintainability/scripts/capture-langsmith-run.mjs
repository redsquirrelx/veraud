#!/usr/bin/env node
/**
 * Captura la corrida real en la interfaz web de LangSmith con Playwright.
 *
 * Reutiliza el Chromium de e2e/ y un perfil persistente local
 * (.langsmith-profile/): el primer uso abre el navegador visible para que
 * hagas login una sola vez; las siguientes capturas reutilizan la sesion.
 *
 * Uso:
 *   node tests/agents/maintainability/scripts/capture-langsmith-run.mjs --run-id <id> --trace-url <url>
 *   ... --headless        (sin ventana; exige sesion previa en el perfil)
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPORTS = path.resolve(HERE, "..")
const ROOT = path.resolve(REPORTS, "..", "..", "..")
const LEDGER = path.join(REPORTS, "langsmith-runs.jsonl")
const RUNS_DIR = path.join(REPORTS, "langsmith-runs")
const PROFILE_DIR = path.join(REPORTS, ".langsmith-profile")

const args = process.argv.slice(2)
function arg(name, fallback = null) {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}
const runId = arg("--run-id")
const traceUrl = arg("--trace-url")
const headless = args.includes("--headless")

if (!runId || !traceUrl) {
  process.stderr.write("Uso: capture-langsmith-run.mjs --run-id <id> --trace-url <url> [--headless]\n")
  process.exit(1)
}

const entry = path.join(ROOT, "e2e", "node_modules", "@playwright", "test", "index.mjs")
if (!existsSync(entry)) {
  process.stderr.write(`Falta Playwright en ${entry} (e2e/ sin instalar)\n`)
  process.exit(1)
}
const { chromium } = await import(pathToFileURL(entry).href)

const context = await chromium.launchPersistentContext(PROFILE_DIR, {
  headless,
  viewport: { width: 1600, height: 1000 },
})
const page = context.pages()[0] ?? (await context.newPage())

const projectUrl = traceUrl.split("/runs/")[0]
const marker = "maintainability-agent-metrics"

async function waitForTrace(timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const text = await page.evaluate(() => document.body?.innerText ?? "").catch(() => "")
    if (text.includes(marker) || text.includes("maintainability-v2-manager")) return true
    await page.waitForTimeout(2000)
  }
  return false
}

const files = []
try {
  await page.goto(projectUrl, { waitUntil: "domcontentloaded", timeout: 60000 })
  const ready = await waitForTrace(headless ? 60000 : 300000)
  if (!ready) {
    throw new Error(
      headless
        ? "Sin sesion de LangSmith en el perfil persistente: ejecuta primero sin --headless y haz login."
        : "No se vio el trace en la UI (¿login pendiente en la ventana abierta?).",
    )
  }

  const tracesShot = path.join(RUNS_DIR, `${runId}-traces.png`)
  await page.screenshot({ path: tracesShot })
  files.push(path.relative(REPORTS, tracesShot).replaceAll("\\", "/"))

  await page.goto(traceUrl, { waitUntil: "domcontentloaded", timeout: 60000 })
  if (!(await waitForTrace(headless ? 60000 : 300000))) throw new Error("No cargo el detalle del trace.")
  const runShot = path.join(RUNS_DIR, `${runId}-run.png`)
  await page.screenshot({ path: runShot })
  files.push(path.relative(REPORTS, runShot).replaceAll("\\", "/"))

  const investigator = page.locator("text=test_isolation").first()
  if ((await investigator.count().catch(() => 0)) > 0) {
    await investigator.click({ timeout: 5000 }).catch(() => {})
    await page.waitForTimeout(1500)
  }
  const invShot = path.join(RUNS_DIR, `${runId}-investigator.png`)
  await page.screenshot({ path: invShot })
  files.push(path.relative(REPORTS, invShot).replaceAll("\\", "/"))

  const perRunPath = path.join(RUNS_DIR, `${runId}.json`)
  if (existsSync(perRunPath)) {
    const record = JSON.parse(readFileSync(perRunPath, "utf8"))
    record.screenshots = files
    const { writeFileSync } = await import("node:fs")
    writeFileSync(perRunPath, JSON.stringify(record, null, 2))
  }
  appendFileSync(
    LEDGER,
    `${JSON.stringify({ event: "screenshots", run_id: runId, at: new Date().toISOString(), files })}\n`,
  )
  process.stdout.write(`Capturas de ${runId}: ${files.join(", ")}\n`)
} catch (error) {
  appendFileSync(
    LEDGER,
    `${JSON.stringify({ event: "screenshots_failed", run_id: runId, at: new Date().toISOString(), error: String(error).slice(0, 500) })}\n`,
  )
  process.stderr.write(`Captura fallida (${runId}): ${error.message}\n`)
  process.exitCode = 2
} finally {
  await context.close().catch(() => {})
}
