import { execFileSync, spawn } from "node:child_process"
import { closeSync, copyFileSync, createWriteStream, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import os from "node:os"
import { chromium } from "@playwright/test"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const repoRoot = resolve(root, "..", "..")
const runId = new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-")
const runtimeRoot = join(root, ".runtime")
const staging = join(runtimeRoot, "current")
const appdata = join(runtimeRoot, "appdata")
const resultsRoot = join(root, "results")
const screenshotResults = join(resultsRoot, "screenshots")
const logResults = join(resultsRoot, "logs")
const traceResults = join(resultsRoot, "traces")
const playwrightArtifacts = join(staging, "playwright-artifacts")
const reportPath = join(staging, "playwright-results.json")
const requested = process.argv.slice(2)
let selectedFeature

if (requested.length) {
  if (requested.length !== 2 || requested[0] !== "--test") {
    console.error("Usage: run.cmd [--test <feature-folder>]")
    process.exit(2)
  }
  selectedFeature = requested[1]
  if (!functionalFolders().includes(selectedFeature)) {
    console.error(`Unknown feature folder: ${selectedFeature}`)
    process.exit(2)
  }
}

mkdirSync(runtimeRoot, { recursive: true })
const lockPath = join(runtimeRoot, "run.lock")
let lockFd
try {
  lockFd = openSync(lockPath, "wx")
  writeFileSync(lockFd, `${process.pid}\n`)
} catch {
  const ownerPid = Number(readFileSync(lockPath, "utf8").trim())
  let ownerIsAlive = false
  if (Number.isInteger(ownerPid) && ownerPid > 0) {
    try { process.kill(ownerPid, 0); ownerIsAlive = true } catch (error) { ownerIsAlive = error.code === "EPERM" }
  }
  if (ownerIsAlive) {
    console.error(`Another black-box run is active (PID ${ownerPid}). Published results were not changed.`)
    process.exit(2)
  }
  rmSync(lockPath, { force: true })
  try {
    lockFd = openSync(lockPath, "wx")
    writeFileSync(lockFd, `${process.pid}\n`)
  } catch {
    console.error("Another black-box run acquired the lock concurrently. Published results were not changed.")
    process.exit(2)
  }
}
process.on("exit", () => {
  try { closeSync(lockFd) } catch {}
  try { rmSync(lockPath, { force: true }) } catch {}
})

rmSync(staging, { recursive: true, force: true })
mkdirSync(playwrightArtifacts, { recursive: true })
mkdirSync(appdata, { recursive: true })
const startedAt = new Date()
const runLogPath = join(staging, "execution.log")
const runLog = createWriteStream(runLogPath, { flags: "a" })
runLog.write(`Veraud black-box test run\nID: ${runId}\nStarted: ${startedAt.toISOString()}\n\n`)

let browserVersion = "Unavailable"
try {
  const browser = await chromium.launch()
  browserVersion = `Chromium ${browser.version()}`
  await browser.close()
} catch (error) {
  runLog.write(`[environment] Chromium launch failed during version detection: ${error?.message ?? error}\n`)
}

const environment = {
  os: `${os.type()} ${os.release()}`,
  platform: process.platform,
  architecture: process.arch,
  node: process.version,
  pnpm: execFileSync("pnpm", ["--version"], { encoding: "utf8" }).trim(),
  playwright: JSON.parse(readFileSync(join(root, "node_modules", "@playwright", "test", "package.json"), "utf8")).version,
  browser: browserVersion,
  browserProject: "Desktop Chrome (Playwright Chromium)",
  physicalDevice: "No physical device was verified; automated Chromium ran on this host.",
}
const args = ["exec", "playwright", "test", "--config", "playwright.config.ts", "--retries=0"]
if (selectedFeature) args.push(`tests/${selectedFeature}`)
const command = `pnpm ${args.join(" ")}`
const environmentPath = join(staging, "environment.json")
const executionPath = join(staging, "execution.json")
writeFileSync(environmentPath, `${JSON.stringify(environment, null, 2)}\n`)
writeFileSync(executionPath, `${JSON.stringify({ runId, command, startedAt: startedAt.toISOString(), selectedFeature: selectedFeature ?? null, retries: 0 }, null, 2)}\n`)

const childEnvironment = {
  ...process.env,
  VERAUD_E2E_APPDATA: appdata,
  VERAUD_E2E_RESULTS_JSON: reportPath,
  VERAUD_E2E_ARTIFACTS_DIR: playwrightArtifacts,
}
runLog.write(`Command: ${command}\n`)
console.log(`[black-box] Run: ${runId}`)
console.log(`[black-box] Command: ${command}`)
console.log(`[black-box] Runtime log: ${runLogPath}`)

const child = spawn("pnpm", args, { cwd: root, env: childEnvironment, shell: process.platform === "win32", windowsHide: true })
child.stdout.on("data", (chunk) => { process.stdout.write(chunk); runLog.write(chunk) })
child.stderr.on("data", (chunk) => { process.stderr.write(chunk); runLog.write(chunk) })
const exitCode = await new Promise((resolveExit, reject) => {
  child.once("error", reject)
  child.once("close", (code) => resolveExit(code ?? 1))
})
const finishedAt = new Date()
runLog.write(`\nExit code: ${exitCode}\nFinished: ${finishedAt.toISOString()}\n`)
await new Promise((resolveEnd) => runLog.end(resolveEnd))

if (!existsSync(reportPath)) {
  console.error("Playwright did not create a result report. Existing published results were preserved.")
  process.exitCode = exitCode || 1
} else {
  const report = JSON.parse(readFileSync(reportPath, "utf8"))
  const stagedLogs = join(staging, "logs")
  mkdirSync(stagedLogs, { recursive: true })
  const availableLogs = readdirSync(appdata).filter((name) => name.endsWith(".log"))
  for (const name of availableLogs) copyFileSync(join(appdata, name), join(stagedLogs, name))
  copyFileSync(runLogPath, join(stagedLogs, "execution.log"))

  const conditions = flattenSpecs(report.suites ?? [])
  const conditionNumbers = new Map()
  const featureRows = new Map()
  const featureArtifacts = new Map()
  for (const spec of conditions) {
    const feature = getFeature(spec.file)
    if (!feature) continue
    for (const test of spec.tests ?? []) {
      const result = test.results?.at(-1) ?? {}
      const title = displayTitle(spec)
      const conditionNumber = (conditionNumbers.get(feature) ?? 0) + 1
      conditionNumbers.set(feature, conditionNumber)
      const prefix = `${feature}-${String(conditionNumber).padStart(2, "0")}`
      const evidenceFiles = { screenshots: [], logs: [], traces: [] }
      for (const attachment of result.attachments ?? []) {
        const isImage = attachment.contentType?.startsWith("image/") ?? false
        const isTrace = attachment.contentType?.includes("zip") || attachment.name.toLowerCase().includes("trace")
        const category = isImage ? "screenshots" : isTrace ? "traces" : "logs"
        const extension = extensionFor(attachment)
        const filename = `${prefix}-${safeName(attachment.name)}${extension}`
        const destination = join(staging, category, filename)
        mkdirSync(dirname(destination), { recursive: true })
        const attachmentPath = attachment.path ? (isAbsolute(attachment.path) ? attachment.path : resolve(root, attachment.path)) : null
        if (attachmentPath && existsSync(attachmentPath)) copyFileSync(attachmentPath, destination)
        else if (attachment.body) writeFileSync(destination, Buffer.from(attachment.body, "base64"))
        else continue
        attachment.path = relative(resultsRoot, join(resultsRoot, category, filename)).split(sep).join("/")
        evidenceFiles[category].push(filename)
      }
      const status = result.status ?? test.status ?? "unknown"
      const logFilename = `${prefix}.log`
      const log = [`Test: ${title}`, `Feature: ${feature}`, `Condition: ${conditionNumber}`, `Status: ${status}`, `Duration: ${result.duration ?? 0} ms`, `Started: ${result.startTime ?? "not reported"}`]
      if (result.error?.message) log.push(`Error: ${result.error.message}`)
      if (result.error?.stack) log.push("", result.error.stack)
      writeFileSync(join(stagedLogs, logFilename), `${log.join("\n")}\n`)
      evidenceFiles.logs.push(logFilename)
      const rows = featureRows.get(feature) ?? []
      rows.push({ feature, title, status, duration: result.duration ?? 0, prefix, evidenceFiles })
      featureRows.set(feature, rows)
      const files = featureArtifacts.get(feature) ?? { screenshots: [], logs: [], traces: [] }
      for (const category of Object.keys(files)) files[category].push(...evidenceFiles[category])
      featureArtifacts.set(feature, files)
    }
  }

  stripInlineEvidenceBodies(report)
  writeFileSync(join(staging, "playwright-results.json"), `${JSON.stringify(report, null, 2)}\n`)
  const manifestPath = join(resultsRoot, "execution.json")
  const previousManifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {}
  const featureRuns = selectedFeature ? { ...(previousManifest.featureRuns ?? {}) } : {}
  const replaceFeatures = selectedFeature ? [selectedFeature] : [...featureRows.keys()]
  for (const feature of replaceFeatures) {
    const rows = featureRows.get(feature) ?? []
    featureRuns[feature] = {
      runId,
      status: summarizeStatuses(rows),
      conditionCount: rows.length,
      artifacts: featureArtifacts.get(feature) ?? { screenshots: [], logs: [], traces: [] },
    }
  }

  const filesToRemove = { screenshots: [], logs: [], traces: [] }
  for (const feature of replaceFeatures) {
    const previous = previousManifest.featureRuns?.[feature]?.artifacts
    if (!previous) continue
    for (const category of Object.keys(filesToRemove)) filesToRemove[category].push(...(previous[category] ?? []))
  }
  for (const [category, filenames] of Object.entries(filesToRemove)) {
    const destination = resultDirectory(category)
    for (const filename of filenames) {
      if (basename(filename) === filename) rmSync(join(destination, filename), { force: true })
    }
  }

  for (const category of ["screenshots", "logs", "traces"]) {
    const destination = resultDirectory(category)
    mkdirSync(destination, { recursive: true })
    const source = join(staging, category)
    if (!existsSync(source)) continue
    for (const filename of readdirSync(source)) copyFileSync(join(source, filename), join(destination, filename))
  }
  for (const filename of availableLogs) {
    const source = join(stagedLogs, filename)
    if (existsSync(source)) copyFileSync(source, join(logResults, filename))
  }
  copyFileSync(join(stagedLogs, "execution.log"), join(logResults, "execution.log"))

  const finishedManifest = {
    runId,
    command,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    selectedFeature: selectedFeature ?? null,
    retries: 0,
    exitCode,
    environment,
    featureRuns,
  }
  writeFileSync(join(resultsRoot, "results.md"), executionSummary({ ...finishedManifest, startedAt, finishedAt, featureRows }))
  writeFileSync(join(resultsRoot, "execution.json"), `${JSON.stringify(finishedManifest, null, 2)}\n`)
  writeFileSync(join(resultsRoot, "environment.json"), `${JSON.stringify(environment, null, 2)}\n`)
  copyFileSync(join(staging, "playwright-results.json"), join(resultsRoot, "playwright-results.json"))
  console.log(`[black-box] Published results: ${resultsRoot}`)
  console.log(`[black-box] Screenshots: ${screenshotResults}`)
  console.log(`[black-box] Logs: ${logResults}`)
  console.log(`[black-box] Traces: ${traceResults}`)
  rmSync(staging, { recursive: true, force: true })
  process.exitCode = exitCode
}

function flattenSpecs(suites, parents = []) {
  return suites.flatMap((suite) => {
    const ancestry = suite.title ? [...parents, suite.title] : parents
    return [...flattenSpecs(suite.suites ?? [], ancestry), ...(suite.specs ?? []).map((spec) => ({ ...spec, ancestry }))]
  })
}

function functionalFolders() {
  return readdirSync(join(root, "tests"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && readdirSync(join(root, "tests", entry.name)).some((name) => name.endsWith(".spec.ts")))
    .map((entry) => entry.name)
}

function getFeature(filePath = "") {
  const normalized = String(filePath).replaceAll("\\", "/")
  return normalized.match(/(?:^|\/)tests\/([^/]+)\//)?.[1] ?? normalized.match(/^([^/]+)\/[^/]+\.spec\.[^/]+$/)?.[1]
}

function displayTitle(spec) {
  const specFile = String(spec.file ?? "").replaceAll("\\", "/")
  const suiteTitles = spec.ancestry.filter((title) => title.replaceAll("\\", "/") !== specFile)
  return [...suiteTitles, spec.title].filter(Boolean).join(" / ")
}

function safeName(text) {
  return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-|-$/g, "").slice(0, 120) || "test"
}

function extensionFor(attachment) {
  const contentType = attachment.contentType ?? ""
  if (contentType.includes("png")) return ".png"
  if (contentType.includes("jpeg")) return ".jpg"
  if (contentType.includes("zip")) return ".zip"
  if (contentType.includes("json")) return ".json"
  if (contentType.includes("markdown")) return ".md"
  if (contentType.startsWith("text/")) return ".txt"
  return ""
}

function escapeMarkdown(text = "") { return String(text).replaceAll("|", "\\|").replaceAll("\n", " ") }

function executionSummary(metadata) {
  const rows = [...(metadata.featureRows?.values() ?? [])].flat()
  const statuses = ["passed", "failed", "skipped", "timedOut", "interrupted", "unknown"]
  const count = Object.fromEntries(statuses.map((status) => [status, rows.filter((row) => row.status === status).length]))
  const lines = [
    `# Execution ${metadata.runId}`, "", `- Started: ${metadata.startedAt.toISOString()}`, `- Finished: ${metadata.finishedAt.toISOString()}`,
    `- Command: \`${metadata.command}\``, `- Scope: ${metadata.selectedFeature ?? "full functional suite (live tests excluded)"}`,
    `- Exit code: ${metadata.exitCode}`, `- Environment: ${metadata.environment.os}; Node ${metadata.environment.node}; pnpm ${metadata.environment.pnpm}; Playwright ${metadata.environment.playwright}; ${metadata.environment.browser}.`,
    "", "## Summary", "", `Tests: ${rows.length}; passed: ${count.passed}; failed: ${count.failed}; skipped: ${count.skipped}; timed out: ${count.timedOut}; interrupted: ${count.interrupted}.`,
    "", "## Test results", "", "| Test | Status | Duration | Evidence |", "|---|---:|---:|---|",
  ]
  for (const row of rows) {
    const artifacts = [
      ...row.evidenceFiles.screenshots.map((filename) => `[${filename}](screenshots/${filename})`),
      ...row.evidenceFiles.logs.map((filename) => `[${filename}](logs/${filename})`),
      ...row.evidenceFiles.traces.map((filename) => `[${filename}](traces/${filename})`),
    ]
    lines.push(`| ${escapeMarkdown(`${row.feature} / ${row.title}`)} | ${row.status} | ${row.duration} ms | ${artifacts.join(" · ") || "—"} |`)
  }
  lines.push("", "## Result files", "", "- Execution log and per-condition logs: `logs/`.", "- Screenshots: `screenshots/`.", "- Failure traces: `traces/`.", "- Execution manifest: `execution.json`.", "- Environment: `environment.json`.", "- Playwright report: `playwright-results.json`.", "- Runtime databases, workspace, credentials, and temporary browser artifacts are excluded.", "")
  return lines.join("\n")
}

function resultDirectory(category) {
  if (category === "screenshots") return screenshotResults
  if (category === "logs") return logResults
  if (category === "traces") return traceResults
  throw new Error(`Unknown results directory: ${category}`)
}

function summarizeStatuses(rows) {
  const failed = rows.filter((row) => row.status === "failed" || row.status === "timedOut" || row.status === "interrupted").length
  return failed ? "failed" : rows.length && rows.every((row) => row.status === "passed") ? "passed" : "partial"
}

function stripInlineEvidenceBodies(report) {
  for (const spec of flattenSpecs(report.suites ?? [])) {
    for (const test of spec.tests ?? []) {
      for (const result of test.results ?? []) {
        for (const attachment of result.attachments ?? []) delete attachment.body
      }
    }
  }
}
