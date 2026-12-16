#!/usr/bin/env node
/**
 * Genera agent-tests-report.md y .pdf de la suite architecture-context a partir
 * de su ledger acumulativo (langsmith-runs.jsonl + langsmith-runs/<run_id>.json).
 * El PDF se renderiza desde el Markdown con el Chromium de Playwright de e2e/.
 * Nunca se edita el PDF a mano: se cambia este generador y se regenera.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SUITE = path.resolve(HERE, "..")
const ROOT = path.resolve(SUITE, "..", "..", "..")
const LEDGER = path.join(SUITE, "langsmith-runs.jsonl")
const RUNS_DIR = path.join(SUITE, "langsmith-runs")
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
  process.stderr.write(`Falta ${LEDGER}. Ejecuta primero run-langsmith-metrics.py\n`)
  process.exit(1)
}

const attempts = readFileSync(LEDGER, "utf8").split(/\r?\n/).filter(Boolean)
  .map((line) => JSON.parse(line)).filter((event) => event.record)
const recordOf = (attempt) => {
  const file = path.join(SUITE, attempt.record)
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}
}
const statusOf = (attempt) => recordOf(attempt).status_class ?? attempt.status_class ?? "?"
const okAttempts = attempts.filter((attempt) => statusOf(attempt) === "ok")
const nonOkAttempts = attempts.filter((attempt) => statusOf(attempt) !== "ok")
const classCounts = {}
for (const attempt of attempts) classCounts[statusOf(attempt)] = (classCounts[statusOf(attempt)] ?? 0) + 1
const classSummary = Object.entries(classCounts).sort((a, b) => a[0].localeCompare(b[0]))
  .map(([klass, count]) => `${klass}: ${count}`).join(" · ")
const otherSummary = Object.entries(classCounts).filter(([klass]) => klass !== "ok")
  .sort((a, b) => a[0].localeCompare(b[0])).map(([klass, count]) => `${klass}: ${count}`).join(" · ")

const totalsOf = (attempt) => recordOf(attempt).langsmith?.totals ?? {}
const okTotals = okAttempts.map(totalsOf)
const latencies = okTotals.map((totals) => totals.latency_s).filter((value) => value != null).sort((a, b) => a - b)
const percentile = (pct) => {
  if (!latencies.length) return null
  const index = Math.min(latencies.length - 1, Math.max(0, Math.round((pct / 100) * (latencies.length - 1))))
  return latencies[index]
}
const sumOf = (values) => values.reduce((acc, value) => acc + (value ?? 0), 0)
const totalTokens = sumOf(okTotals.map((totals) => totals.total_tokens))
const totalCost = sumOf(okTotals.map((totals) => totals.total_cost))
const claims = okAttempts.map((attempt) => recordOf(attempt).summary?.knowledge).filter((value) => value != null)
const uniques = (pick) => [...new Set(attempts.map(pick).filter((value) => value != null && value !== ""))].sort()
const modelLabel = uniques((attempt) => {
  const model = recordOf(attempt).model
  return model ? `${model.provider ?? "?"}/${model.name ?? "?"}` : null
}).join(", ") || "—"
const runnerConfigs = uniques((attempt) => {
  const config = recordOf(attempt).runner_config
  return config
    ? `max_output_tokens_per_call=${config.max_output_tokens_per_call}, timeout_seconds=${config.timeout_seconds}, max_model_calls_config=${config.max_model_calls_config}, max_total_tokens_config=${config.max_total_tokens_config}`
    : null
}).join(" · ") || "—"
const budgetsLabel = uniques((attempt) => {
  const value = recordOf(attempt).budgets_enabled
  return value == null ? null : `budgets_enabled=${value}`
}).join(", ") || "—"
const commits = uniques((attempt) => recordOf(attempt).commit).join(", ") || "—"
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
const rounds = okAttempts.map((attempt) => recordOf(attempt).summary?.retrieval_rounds).filter((value) => value != null)
const consulted = okAttempts.map((attempt) => recordOf(attempt).summary?.consulted_documents).filter((value) => value != null)
// Consistencia entre corridas: solape de claims (Jaccard) leyendo el resultado canónico de cada ok.
const claimSets = okAttempts.map((attempt) => {
  const file = path.join(RUNS_DIR, `${attempt.run_id}-context.json`)
  if (!existsSync(file)) return null
  const knowledge = JSON.parse(readFileSync(file, "utf8")).knowledge ?? []
  return new Set(knowledge.map((claim) => String(claim.statement ?? "").trim().toLowerCase()).filter(Boolean))
}).filter(Boolean)
const jaccards = []
for (let i = 0; i < claimSets.length; i++) {
  for (let j = i + 1; j < claimSets.length; j++) {
    const a = claimSets[i]
    const b = claimSets[j]
    let intersection = 0
    for (const item of a) if (b.has(item)) intersection++
    const union = a.size + b.size - intersection
    if (union) jaccards.push(intersection / union)
  }
}
const categoryFreq = new Map()
for (const attempt of okAttempts) {
  for (const category of recordOf(attempt).summary?.covered_categories ?? []) {
    categoryFreq.set(category, (categoryFreq.get(category) ?? 0) + 1)
  }
}

const lines = []
lines.push("# Informe de pruebas del architecture context — Veraud")
lines.push("")
lines.push(`Generado: ${new Date().toISOString()}`)
lines.push("")
lines.push("Agente `architecture_context` (workflow V2) sobre el fixture parceldesk, con modelo real y trazas en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus m?tricas por corrida y el agregado al final.")
lines.push("")
lines.push("Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.")
lines.push("")
lines.push("## Agentes bajo prueba")
lines.push("")
lines.push(table(["agente (`agent_type`)", "ejecución", "qué hace"], [
  ["`architecture_context`", "`run_architecture_context.py --workflow v2`", "Explora la documentación versionada de un repositorio y devuelve un `ArchitectureContextResult`: claims con evidencia, cobertura por categoría y categorías pendientes. No audita calidad ni lanza audits."],
]))
lines.push("")
lines.push("## Evaluación del cumplimiento")
lines.push("")
lines.push("Lectura de los criterios de evaluación de agentes contra lo que cubre esta suite con las corridas registradas. Los escenarios multi-repositorio y multi-lenguaje de los investigadores están en [`../validation/`](../validation/README.md).")
lines.push("")
lines.push(table(["criterio", "veredicto", "dónde se evalúa"], [
  ["Proyectos con agentes de IA", "Sí", "Agente `architecture_context` (workflow V2) con el modelo real sobre `parceldesk`."],
  ["Cumplimiento de objetivos", "Parcial", "El resultado canónico (`ArchitectureContextResult`) se valida por esquema y se registra la cobertura por categoría; no hay oráculo de claims esperados para medir acierto."],
  ["Ejecución de tareas", "Sí", "Cada intento ejecuta el agente completo y termina `complete` o se clasifica (`partial_other`, …) en el ledger."],
  ["Uso de herramientas", "Parcial", "Se registran rondas de retrieval y documentos consultados (agregados al final); no hay contador de llamadas a herramientas por registro y LangSmith marca `tool_runs=0`."],
  ["Consistencia de respuestas", "Parcial", "Repeticiones de la misma entrada: dispersión de claims y solape Jaccard entre los contextos canónicos de las corridas ok (agregados al final); el contexto no es perfectamente estable."],
  ["Comportamiento ante escenarios", "Parcial", "Un solo fixture (`parceldesk`) y un solo workflow (V2); la variación por repositorio y lenguaje se cubre en `../validation/`."],
]))
lines.push("")
lines.push("## Configuración del modelo y de la prueba")
lines.push("")
lines.push(table(["campo", "valor", "fuente"], [
  ["Modelo", modelLabel, "`model` en cada registro"],
  ["Perfil de modelo", "`architecture_context` de `agent-server/config/dev-agents.yaml`", "`scripts/run-langsmith-metrics.py`"],
  ["Proyecto LangSmith", "`architecture-context-agent-tests`", "`scripts/run-langsmith-metrics.py`"],
  ["Repositorio", `fixture parceldesk en \`${commits}\``, "`agent-server/examples/testisolation/parceldesk-01/repository`"],
  ["Presupuestos", `${budgetsLabel} (política de \`agent-server/launch.json\`)`, "`runner_config`/`budgets` en cada registro"],
  ["Topes configurados", runnerConfigs, "`runner_config` en cada registro"],
  ["Workflow", "V2 (`--workflow v2`)", "cada registro"],
]))
lines.push("")
lines.push("## Corridas registradas (solo ok con modelo real)")
lines.push("")
lines.push(table(
  ["run_id", "latencia (s)", "tokens", "coste ($)", "claims", "rondas", "trace", "capturas"],
  okAttempts.map((attempt) => {
    const record = recordOf(attempt)
    const totals = record.langsmith?.totals ?? {}
    const shotsCell = (record.screenshots ?? []).map((file) => `[captura](./${file})`).join(" · ") || "—"
    return [
      attempt.run_id, totals.latency_s ?? "—", totals.total_tokens ?? "—", totals.total_cost ?? "—",
      record.summary?.knowledge ?? "—", record.summary?.retrieval_rounds ?? "—",
      record.trace_url ? `[trace](${record.trace_url})` : attempt.trace_id ?? "—", shotsCell,
    ]
  }),
))
lines.push("")
lines.push("## Capturas por prueba")
lines.push("")
lines.push("Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron.")
lines.push("")
const shotLabel = (file) => file.endsWith("-traces.png") ? "lista de traces (Latency/Tokens/Cost)" : file.endsWith("-run.png") ? "árbol del trace" : "captura"
for (const attempt of okAttempts) {
  const record = recordOf(attempt)
  const files = (record.screenshots ?? []).filter((file) => existsSync(path.join(SUITE, file)))
  if (files.length === 0) continue
  const totals = record.langsmith?.totals ?? {}
  const runSummary = record.summary ?? {}
  lines.push(`#### \`${attempt.run_id}\` (ok)`)
  lines.push("")
  const meta = [`latencia ${totals.latency_s ?? "—"} s`, `tokens ${totals.total_tokens ?? "—"}`, `coste $${totals.total_cost ?? "—"}`, `claims ${runSummary.knowledge ?? "—"}`, `rondas ${runSummary.retrieval_rounds ?? "—"}`]
  if (record.trace_url) meta.push(`[trace](${record.trace_url})`)
  lines.push(meta.join(" · "))
  lines.push("")
  for (const file of files) {
    lines.push(`**${shotLabel(file)}** — [${file.split("/").pop()}](./${file})`)
    lines.push("")
    lines.push(`![${shotLabel(file)} — ${attempt.run_id}](./${file})`)
    lines.push("")
  }
}
lines.push("## Resultados agregados")
lines.push("")
lines.push("Agregado de las corridas `ok` con modelo real (al final del informe; el detalle por corrida est? arriba).")
lines.push("")
lines.push(table(["métrica", "valor"], [
  ["Latencia de las ok (s)", `p50 ${percentile(50) ?? "—"} · p95 ${percentile(95) ?? "—"} · máx ${latencies.at(-1) ?? "—"}`],
  ["Tokens totales de las ok", totalTokens],
  ["Coste total de las ok ($)", totalCost.toFixed(6)],
  ["Claims por prueba ok", claims.length ? `${Math.min(...claims)}–${Math.max(...claims)}` : "—"],
  ["Dispersión de claims (consistencia)", spread(claims, 1)],
  ["Solape de claims entre corridas (Jaccard)", jaccards.length ? `media ${mean(jaccards).toFixed(3)} · mín ${Math.min(...jaccards).toFixed(3)} · máx ${Math.max(...jaccards).toFixed(3)} (${jaccards.length} pares)` : "—"],
  ["Rondas de retrieval", spread(rounds, 1)],
  ["Documentos consultados por corrida", uniques((attempt) => recordOf(attempt).summary?.consulted_documents).join(", ") || "—"],
]))
lines.push("")
lines.push("Cobertura por categoría en las corridas `ok`:")
lines.push("")
lines.push(table(
  ["categoría", `corridas ok que la cubren (de ${okAttempts.length})`],
  [...categoryFreq.entries()].sort((a, b) => b[1] - a[1]),
))
lines.push("")
lines.push("## Fuentes")
lines.push("")
lines.push(`- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — ${attempts.length} intentos (${classSummary}).`)
lines.push("- Registro por prueba y contexto canónico: `langsmith-runs/<run_id>.json` y `<run_id>-context.json` (totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM).")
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
