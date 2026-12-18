#!/usr/bin/env node
/**
 * Captura OPCIONAL de la corrida real en la interfaz web de LangSmith con Playwright.
 *
 * No ejecuta al agente y no modifica el registro del intento ni el ledger:
 * solo escribe PNGs en captures/, la entrada de la presentación (reports.pdf),
 * fuera de los artefactos de las pruebas.
 *
 * Reutiliza el Chromium de e2e/ y un perfil persistente local
 * (.langsmith-profile/): el primer uso abre el navegador visible para que
 * hagas login una sola vez; las siguientes capturas reutilizan la sesion.
 *
 * Uso:
 *   node tests/agents/maintainability/scripts/capture-langsmith-run.mjs --run-id <id> --trace-url <url>
 *   ... --headless        (sin ventana; exige sesion previa en el perfil)
 */
import { existsSync, mkdirSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SUITE = path.resolve(HERE, "..")
const ROOT = path.resolve(SUITE, "..", "..", "..")
const CAPTURES_DIR = path.join(SUITE, "captures")
const PROFILE_DIR = path.join(SUITE, ".langsmith-profile")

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

// Acepta las formas /runs/<id> y /r/<id> (la que devuelve Run.url del SDK).
const projectUrl = traceUrl.replace(/\/(?:runs|r)\/[^/?#]+.*$/, "")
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

  mkdirSync(CAPTURES_DIR, { recursive: true })
  const tracesShot = path.join(CAPTURES_DIR, `${runId}-traces.png`)
  await page.screenshot({ path: tracesShot })
  files.push(tracesShot)

  await page.goto(traceUrl, { waitUntil: "domcontentloaded", timeout: 60000 })
  if (!(await waitForTrace(headless ? 60000 : 300000))) throw new Error("No cargo el detalle del trace.")
  const runShot = path.join(CAPTURES_DIR, `${runId}-run.png`)
  await page.screenshot({ path: runShot })
  files.push(runShot)

  const investigator = page.locator("text=test_isolation").first()
  if ((await investigator.count().catch(() => 0)) > 0) {
    await investigator.click({ timeout: 5000 }).catch(() => {})
    await page.waitForTimeout(1500)
  }
  const invShot = path.join(CAPTURES_DIR, `${runId}-investigator.png`)
  await page.screenshot({ path: invShot })
  files.push(invShot)

  process.stdout.write(
    `Capturas de ${runId}: ${files.map((file) => path.relative(ROOT, file).replaceAll("\\", "/")).join(", ")}\n`,
  )
} catch (error) {
  process.stderr.write(`Captura fallida (${runId}): ${error.message}\n`)
  process.exitCode = 2
} finally {
  await context.close().catch(() => {})
}
