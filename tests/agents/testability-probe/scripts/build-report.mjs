#!/usr/bin/env node
/**
 * Genera agent-tests-report.md y .pdf de la suite finding-test-generation a
 * partir de su ledger acumulativo (langsmith-runs.jsonl).
 * El PDF se renderiza desde el Markdown con el Chromium de Playwright de e2e/.
 * Nunca se edita el PDF a mano: se cambia este generador y se regenera.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const CONFIG = {
  title: "# Informe de pruebas de Testability Probe — Veraud",
  intro: "Agente `testability_probe` (`TestabilityProbeAgent`) sobre los hallazgos de mantenibilidad de Polleria (32), con modelo real y trazas en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus métricas por corrida y el agregado al final.",
  agentRows: [["`testability_probe`", "`TestabilityProbeAgent`", "Genera probes de testabilidad para los hallazgos del audit export y, si se permite ejecución local, los valida RED/GREEN. El LLM planifica y escribe cada probe."]],
  input: "`probe-input.json` (audit export convertido) + `architecture-context.json` del fixture compartido",
  detailKey: "verifications",
  detailLabel: "verificaciones",
}

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SUITE = path.resolve(HERE, "..")
const ROOT = path.resolve(SUITE, "..", "..", "..")
const LEDGER = path.join(SUITE, "langsmith-runs.jsonl")
const MD_PATH = path.join(SUITE, "agent-tests-report.md")
const PDF_PATH = path.join(SUITE, "agent-tests-report.pdf")

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" style="max-width:100%">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
}

function table(headers, rows) {
  const head = `| ${headers.join(" | ")} |\n| ${headers.map(() => "---").join(" | ")} |`
  return `${head}\n${rows.map((row) => `| ${row.map((cell) => String(cell).replace(/\|/g, "\\|")).join(" | ")} |`).join("\n")}`
}

if (!existsSync(LEDGER)) {
  process.stderr.write(`Falta ${LEDGER}. Ejecuta primero run-langsmith.cmd\n`)
  process.exit(1)
}

const attempts = readFileSync(LEDGER, "utf8").split(/\r?\n/).filter(Boolean)
  .map((line) => JSON.parse(line))
const recordOf = (attempt) => {
  const file = path.join(SUITE, attempt.record)
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}
}
const statusOf = (attempt) => attempt.status_class ?? recordOf(attempt).status_class ?? "?"
const isComparable = (attempt) => statusOf(attempt) === "ok" && recordOf(attempt).comparable !== false
const okAttempts = attempts.filter((attempt) => statusOf(attempt) === "ok")
const comparableAttempts = attempts.filter(isComparable)
const classCounts = {}
for (const attempt of attempts) classCounts[statusOf(attempt)] = (classCounts[statusOf(attempt)] ?? 0) + 1
const detailCount = (record) => {
  const value = record[CONFIG.detailKey]
  return Array.isArray(value) ? value.length : (value ?? 0)
}
const okDetails = comparableAttempts.map((attempt) => detailCount(recordOf(attempt))).filter((value) => value != null)
const llmTokens = okAttempts.map((attempt) => recordOf(attempt).llm_tokens).filter((value) => value != null)
const validationCounts = {}
for (const attempt of comparableAttempts) {
  const status = recordOf(attempt).validation_status ?? "?"
  validationCounts[status] = (validationCounts[status] ?? 0) + 1
}
const okTotals = comparableAttempts.map((attempt) => recordOf(attempt).langsmith?.totals ?? {})
const latencies = okTotals.map((totals) => totals.latency_s).filter((value) => value != null).sort((a, b) => a - b)
const percentile = (pct) => {
  if (!latencies.length) return null
  const index = Math.min(latencies.length - 1, Math.max(0, Math.round((pct / 100) * (latencies.length - 1))))
  return latencies[index]
}
const sumOf = (values) => values.reduce((acc, value) => acc + (value ?? 0), 0)
const totalTokens = sumOf(okTotals.map((totals) => totals.total_tokens))
const totalCost = sumOf(okTotals.map((totals) => totals.total_cost))
const mean = (values) => (values.length ? sumOf(values) / values.length : null)
const stdevOf = (values) => {
  if (values.length < 2) return null
  const avg = mean(values)
  return Math.sqrt(sumOf(values.map((value) => (value - avg) ** 2)) / (values.length - 1))
}
const spread = (values, digits = 2) => {
  if (!values.length) return "—"
  const avg = mean(values)
  const sd = stdevOf(values)
  return `min ${Math.min(...values)} · máx ${Math.max(...values)} · media ${avg.toFixed(digits)}${sd == null ? "" : ` · desvío ${sd.toFixed(digits)}`}`
}
const metricsOf = (attempt) => recordOf(attempt).metrics ?? {}
const totalToolCalls = sumOf(comparableAttempts.map((attempt) => metricsOf(attempt).tool_calls))
const totalLlmCalls = sumOf(comparableAttempts.map((attempt) => metricsOf(attempt).llm_calls))
const okLatencies = okTotals.map((totals) => totals.latency_s).filter((value) => value != null)
// Consistencia entre corridas: mismos hallazgos de entrada, distinto resultado por corrida.
const outcomeRuns = comparableAttempts.map((attempt) => {
  const verifications = recordOf(attempt).verifications ?? []
  const counts = {}
  for (const item of verifications) counts[item.outcome ?? "?"] = (counts[item.outcome ?? "?"] ?? 0) + 1
  return { runId: attempt.run_id, counts, findings: new Set(verifications.map((item) => item.finding_id).filter(Boolean)) }
})
const outcomeNames = [...new Set(outcomeRuns.flatMap((entry) => Object.keys(entry.counts)))].sort()
const unionFindings = new Set(outcomeRuns.flatMap((entry) => [...entry.findings]))
const commonFindings = outcomeRuns.length ? [...outcomeRuns[0].findings].filter((id) => outcomeRuns.every((entry) => entry.findings.has(id))) : []
const outcomesByFinding = new Map()
for (const attempt of comparableAttempts) {
  for (const item of recordOf(attempt).verifications ?? []) {
    if (!item.finding_id) continue
    if (!outcomesByFinding.has(item.finding_id)) outcomesByFinding.set(item.finding_id, [])
    outcomesByFinding.get(item.finding_id).push(item.outcome ?? "?")
  }
}
const agreedFindings = commonFindings.filter((id) => new Set(outcomesByFinding.get(id) ?? []).size === 1)

const lines = []
lines.push(CONFIG.title)
lines.push("")
lines.push(`Generado: ${new Date().toISOString()}`)
lines.push("")
lines.push(CONFIG.intro)
lines.push("")
lines.push("Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.")
lines.push("")
lines.push("## Agentes bajo prueba")
lines.push("")
lines.push(table(["agente (`agent_type`)", "clase", "qué hace"], CONFIG.agentRows))
lines.push("")
lines.push("## Evaluación del cumplimiento")
lines.push("")
lines.push("Lectura de los criterios de evaluación de agentes contra lo que cubre esta suite con las corridas registradas. La correctitud con oráculo está en [`../validation/`](../validation/README.md) y [`../security/`](../security/).")
lines.push("")
lines.push(table(["criterio", "veredicto", "dónde se evalúa"], [
  ["Proyectos con agentes de IA", "Sí", "Agente `testability_probe` con el modelo real sobre los hallazgos de Polleria."],
  ["Cumplimiento de objetivos", "Parcial", "Genera probes para los hallazgos y los valida RED/GREEN solo con `--allow-local-unsafe-execution`; por defecto queda `environment_blocked` y no se demuestra la validación."],
  ["Ejecución de tareas", "Sí", "Cada intento recorre planificación, generación, ejecución y evaluación; las 4 corridas registradas terminaron `ok`."],
  ["Uso de herramientas", "Parcial", "Se suman llamadas a modelo y a herramientas por corrida (`metrics` de cada registro, agregado al final); no se evalúa la elección ni la corrección de cada herramienta."],
  ["Consistencia de respuestas", "Parcial", "Repeticiones de la misma entrada: acuerdo del `outcome` por hallazgo entre corridas y dispersión de métricas (agregados al final); los conjuntos de hallazgos procesados no son idénticos."],
  ["Comportamiento ante escenarios", "Parcial", "Un solo fixture (Polleria) repetido; no hay escenarios de entrada distintos en esta suite."],
]))
lines.push("")
lines.push("## Configuración del modelo y de la prueba")
lines.push("")
lines.push(table(["campo", "valor", "fuente"], [
  ["Modelo", "`dummy` (google/gemini-3.1-flash-lite)", "`agent-server/config/dev-agents.yaml`"],
  ["Proyecto LangSmith", "`analyzer-agent`", "`langsmith-runs/langsmith-traces.json`"],
  ["Entrada", CONFIG.input, "[fixtures/polleria-best-audit/](../fixtures/polleria-best-audit/PROVENANCE.md)"],
  ["Repositorio auditado", "[Cesar-Sanchez-sof/Polleria](https://github.com/Cesar-Sanchez-sof/Polleria)", "GitHub del repositorio"],
  ["Presupuestos", "política de `agent-server/launch.json` (`budgets_enabled=false`)", "`agent-server/launch.json`"],
  ["Validación local", "deshabilitada (`environment_blocked`): la suite se empaqueta sin ejecutar los tests generados", "`validation_status` en cada registro"],
]))
lines.push("")
lines.push("## Corridas registradas (solo ok con modelo real)")
lines.push("")
lines.push(table(
  ["run_id", CONFIG.detailLabel, "validación", "latencia (s)", "tokens", "coste ($)", "capturas"],
  comparableAttempts.map((attempt) => {
    const record = recordOf(attempt)
    const totals = record.langsmith?.totals ?? {}
    const shotsCell = (record.screenshots ?? []).map((file) => `[captura](./${file})`).join(" · ") || "—"
    return [attempt.run_id, detailCount(record), record.validation_status ?? "—", totals.latency_s ?? "—", totals.total_tokens ?? "—", totals.total_cost ?? "—", shotsCell]
  }),
))
lines.push("")
lines.push("## Capturas por prueba")
lines.push("")
lines.push("Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron.")
lines.push("")
for (const attempt of comparableAttempts) {
  const record = recordOf(attempt)
  const files = (record.screenshots ?? []).filter((file) => existsSync(path.join(SUITE, file)))
  if (files.length === 0) continue
  lines.push(`### \`${attempt.run_id}\` (ok)`)
  lines.push("")
  const totals = record.langsmith?.totals ?? {}
  const meta = [`${CONFIG.detailLabel} ${detailCount(record)}`, `validación ${record.validation_status ?? "—"}`, `latencia ${totals.latency_s ?? "—"} s`, `tokens ${totals.total_tokens ?? "—"}`, `coste $${totals.total_cost ?? "—"}`]
  if (record.suite_id) meta.push(`suite ${record.suite_id}`)
  lines.push(meta.join(" · "))
  lines.push("")
  for (const file of files) {
    lines.push(`**lista de traces** — [${file.split("/").pop()}](./${file})`)
    lines.push("")
    lines.push(`![lista de traces — ${attempt.run_id}](./${file})`)
    lines.push("")
  }
}
lines.push("## Resultados agregados")
lines.push("")
lines.push("Agregado de las corridas `ok` con modelo real (al final del informe; el detalle por corrida está arriba).")
lines.push("")
lines.push(table(["métrica", "valor"], [
  ["Corridas ok con modelo real", `${comparableAttempts.length} de ${attempts.length} intentos`],
  ["Latencia de las ok con modelo real (s)", `p50 ${percentile(50) ?? "—"} · p95 ${percentile(95) ?? "—"} · máx ${latencies.at(-1) ?? "—"} · ${spread(okLatencies)}`],
  ["Tokens totales de las ok con modelo real", totalTokens],
  ["Coste total de las ok con modelo real ($)", totalCost.toFixed(6)],
  [`${CONFIG.detailLabel} por prueba ok con modelo real`, okDetails.length ? `${Math.min(...okDetails)}–${Math.max(...okDetails)}` : "—"],
  ["Validación de las ok con modelo real", Object.entries(validationCounts).map(([status, count]) => `${status}: ${count}`).join(" · ") || "—"],
  ["Llamadas a modelo (ok)", totalLlmCalls],
  ["Llamadas a herramientas (ok)", totalToolCalls],
  ["Hallazgos distintos procesados (unión)", unionFindings.size],
  ["Hallazgos comunes a todas las ok", commonFindings.length],
  ["Acuerdo de outcome en los comunes", commonFindings.length ? `${agreedFindings.length}/${commonFindings.length}` : "—"],
]))
lines.push("")
lines.push("Outcome de cada verificación por corrida (`verifications` de cada registro):")
lines.push("")
lines.push(table(
  ["run_id", ...outcomeNames],
  outcomeRuns.map((entry) => [entry.runId, ...outcomeNames.map((name) => entry.counts[name] ?? 0)]),
))
lines.push("")
lines.push("## Fuentes")
lines.push("")
lines.push(`- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — ${attempts.length} intentos registrados; los no-ok quedan en el ledger, fuera de este informe.`)
lines.push("- Registro por prueba: `langsmith-runs/<run_id>.json` (resultado del agente, validación, métricas de LangSmith y capturas).")
lines.push("- Runner: [run-langsmith.cmd](./run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](./scripts/run-langsmith-metrics.py).")
lines.push("- Generador de este informe: [scripts/build-report.mjs](./scripts/build-report.mjs).")

// Índice h2-h3 tras la portada.
{
  const toc = ["## Índice", ""]
  for (const line of lines) {
    const match = line.match(/^(#{2,3})\s+(.+)$/)
    if (!match) continue
    const indent = "  ".repeat(match[1].length - 2)
    toc.push(`${indent}- [${match[2]}](#${slugify(match[2].replace(/[`*_]/g, ""))})`)
  }
  toc.push("")
  const at = lines.indexOf("## Agentes bajo prueba")
  if (at >= 0) lines.splice(at, 0, ...toc)
}

const markdown = `${lines.join("\n")}\n`
writeFileSync(MD_PATH, markdown, "utf8")
console.log(`Markdown: ${path.relative(ROOT, MD_PATH).replace(/\\/g, "/")}`)

function markdownToHtml(md) {
  const out = []
  const rows = md.split(/\r?\n/)
  let i = 0
  let inList = false
  while (i < rows.length) {
    const line = rows[i]
    if (/^\|/.test(line)) {
      const block = []
      while (i < rows.length && /^\|/.test(rows[i])) { block.push(rows[i]); i++ }
      const cells = block.map((row) => row.split("|").slice(1, -1).map((c) => c.trim()))
      out.push("<table><thead><tr>" + cells[0].map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>")
      for (const row of cells.slice(2)) out.push("<tr>" + row.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>")
      out.push("</tbody></table>")
      continue
    }
    const listItem = line.match(/^(\s*)-\s+(.*)$/)
    if (inList && !listItem) { out.push("</ul>"); inList = false }
    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      const slug = slugify(heading[2].replace(/[`*_]/g, ""))
      out.push(`<h${level} id="${slug}">${inline(heading[2])}</h${level}>`)
    } else if (listItem) {
      if (!inList) { out.push("<ul>"); inList = true }
      const lvl = Math.floor(listItem[1].length / 2)
      const style = lvl > 0 ? ` style="margin-left:${lvl * 16}px"` : ""
      out.push(`<li${style}>${inline(listItem[2])}</li>`)
    } else if (/^_.*_$/.test(line.trim())) out.push(`<p><em>${inline(line.trim().slice(1, -1))}</em></p>`)
    else if (line.trim()) out.push(`<p>${inline(line.trim())}</p>`)
    i++
  }
  if (inList) out.push("</ul>")
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    body { font-family: "Segoe UI", Arial, sans-serif; font-size: 10px; color: #1b1b1b; }
    h1 { font-size: 20pt; } h2 { font-size: 14pt; margin-top: 18pt; } h3 { font-size: 11pt; }
    ul { margin: 4pt 0; } li { margin: 1px 0; line-height: 1.35; }
    table { border-collapse: collapse; width: 100%; margin: 8pt 0 14pt; font-size: 8.5px; }
    th { background: #eaeaea; text-align: left; }
    th, td { border: 1px solid #bbb; padding: 3px 5px; vertical-align: top; word-break: break-word; }
    code { font-family: Consolas, monospace; font-size: 8px; }
    a { color: #1d5fa8; }
    tr { break-inside: avoid; }
  </style></head><body>${out.join("\n")}</body></html>`
}

const entry = path.join(ROOT, "e2e", "node_modules", "@playwright", "test", "index.mjs")
if (!existsSync(entry)) {
  process.stderr.write(`No se encontró Playwright en ${entry}\n`)
  process.exitCode = 1
} else {
  let html = markdownToHtml(markdown)
  html = html.replace(/src="(\.\/[^"]+\.png)"/g, (_match, relative) => {
    const file = path.join(SUITE, relative)
    return existsSync(file) ? `src="data:image/png;base64,${readFileSync(file).toString("base64")}"` : 'src=""'
  })
  const { chromium } = await import(pathToFileURL(entry).href)
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: "load" })
  await page.pdf({ path: PDF_PATH, format: "A4", printBackground: true,
    margin: { top: "12mm", bottom: "12mm", left: "10mm", right: "10mm" } })
  await browser.close()
  console.log(`PDF: ${path.relative(ROOT, PDF_PATH).replace(/\\/g, "/")}`)
}
