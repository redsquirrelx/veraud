#!/usr/bin/env node
/**
 * Genera agent-tests-report.md y .pdf de la suite maintainability a partir de
 * su ledger acumulativo de pruebas con modelo real (langsmith-runs.jsonl).
 * El PDF se renderiza desde el Markdown con el Chromium de Playwright de e2e/.
 * Nunca se edita el PDF a mano: se cambia este generador y se regenera.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPORTS = path.resolve(HERE, "..")
const ROOT = path.resolve(REPORTS, "..", "..", "..")
const MD_PATH = path.join(REPORTS, "agent-tests-report.md")
const PDF_PATH = path.join(REPORTS, "agent-tests-report.pdf")
const LEDGER = path.join(REPORTS, "langsmith-runs.jsonl")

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

/* ------------------------------------------------------------------ *
 * Pruebas con modelo real (ledger acumulativo LangSmith).             *
 * ------------------------------------------------------------------ */
const events = readFileSync(LEDGER, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line))
const attempts = events.filter((event) => event.record)
const shots = new Map()
for (const event of events) if (event.event === "screenshots") shots.set(event.run_id, event.files)
const recordOf = (attempt) => {
  const file = path.join(REPORTS, attempt.record)
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}
}
const statusOf = (attempt) => recordOf(attempt).status_class ?? attempt.status_class ?? "?"
const isComparable = (attempt) => statusOf(attempt) === "ok" && recordOf(attempt).comparable !== false
const okAttempts = attempts.filter(isComparable)
const classCounts = {}
for (const attempt of attempts) classCounts[statusOf(attempt)] = (classCounts[statusOf(attempt)] ?? 0) + 1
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
const findings = okAttempts.map((attempt) => recordOf(attempt).summary?.findings).filter((value) => value != null)
const uniques = (pick) => [...new Set(attempts.map(pick).filter((value) => value != null && value !== ""))].sort()
const modelLabel = uniques((attempt) => {
  const model = recordOf(attempt).model
  return model ? `${model.provider ?? "?"}/${model.name ?? "?"}` : null
}).join(", ") || "—"
const runnerConfigs = uniques((attempt) => {
  const config = recordOf(attempt).runner_config
  return config
    ? `max_output_tokens_per_call=${config.max_output_tokens_per_call}, max_total_tokens_config=${config.max_total_tokens_config}, timeout_seconds_config=${config.timeout_seconds_config}, max_output_tokens_config=${config.max_output_tokens_config}`
    : null
}).join(" · ") || "—"
const budgetsLabel = uniques((attempt) => {
  const value = recordOf(attempt).budgets_enabled
  return value == null ? null : `budgets_enabled=${value}`
}).join(", ") || "—"
// Detalle de una prueba no-ok: motivos de terminación de los participantes que no completaron.
const nonOkDetail = (attempt) => {
  const runSummary = recordOf(attempt).summary ?? {}
  const byReason = new Map()
  for (const coordinator of runSummary.coordinators ?? []) {
    for (const invocation of coordinator.invocations ?? []) {
      if (invocation.status === "completed" || !invocation.termination_reason) continue
      const reason = invocation.termination_reason
      if (!byReason.has(reason)) byReason.set(reason, [])
      byReason.get(reason).push(invocation.investigator_id)
    }
  }
  if (!byReason.size) return runSummary.termination_reason ?? recordOf(attempt).error ?? "sin detalle"
  return [...byReason.entries()].map(([reason, ids]) => `${ids.join(", ")}: ${reason}`).join(" · ")
}
const nonOkCount = attempts.length - okAttempts.length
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
const evidence = okAttempts.map((attempt) => recordOf(attempt).summary?.evidence).filter((value) => value != null)
const consumptionOf = (attempt) => recordOf(attempt).summary?.consumption ?? {}
const totalToolCalls = sumOf(okAttempts.map((attempt) => consumptionOf(attempt).tool_calls))
const totalModelCalls = sumOf(okAttempts.map((attempt) => consumptionOf(attempt).model_calls))
const investigatorStats = new Map()
for (const attempt of okAttempts) {
  for (const coordinator of recordOf(attempt).summary?.coordinators ?? []) {
    for (const invocation of coordinator.invocations ?? []) {
      const id = invocation.investigator_id ?? "?"
      const entry = investigatorStats.get(id) ?? { runs: 0, model: 0, tool: 0, findings: 0 }
      entry.runs += 1
      entry.model += invocation.model_calls ?? 0
      entry.tool += invocation.tool_calls ?? 0
      entry.findings += invocation.findings ?? 0
      investigatorStats.set(id, entry)
    }
  }
}

const lines = []
lines.push("# Informe de pruebas de Maintainability V2 — Veraud")
lines.push("")
lines.push(`Generado: ${new Date().toISOString()}`)
lines.push("")
lines.push("Jerarquía Maintainability V2 ejecutada con el modelo real y trazada en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus métricas por corrida y el agregado al final.")
lines.push("")
lines.push("Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.")
lines.push("")
lines.push("## Agentes bajo prueba")
lines.push("")
lines.push("El manager reparte el trabajo entre tres coordinadores y cada coordinador entre sus dos investigadores; la evidencia citada sube por la jerarquía hasta consolidarse. En la suite propia también se prueba con LLM simulado (ver `local-llm-simulado/`).")
lines.push("")
lines.push(table(["nivel", "agente (`agent_type`)", "qué hace"], [
  ["Manager", "`maintainability_manager`", "Planifica la auditoría (qué coordinadores e investigadores), delega, recoge los assessments y los sintetiza en el resultado final con hallazgos y evidencia."],
  ["Coordinador", "`modularity`", "Planifica las investigaciones de modularidad, delega en `architecture_boundary` y `responsibility` y consolida sus hallazgos."],
  ["Coordinador", "`reusability`", "Igual para reusabilidad, con `abstraction` y `reuse_parametrization_doc_driven`."],
  ["Coordinador", "`testability`", "Igual para testabilidad, con `test_isolation` y `test_controllability`."],
]))
lines.push("")
lines.push("#### Investigadores")
lines.push("")
lines.push("Exploran el repositorio con herramientas de solo lectura y devuelven hallazgos con evidencia vinculada al snapshot.")
lines.push("")
lines.push(table(["investigador (`agent_type`)", "dimensión que evalúa"], [
  ["`architecture_boundary`", "Límites arquitectónicos: dependencias entre capas o componentes y cumplimiento de sus contratos."],
  ["`responsibility`", "Responsabilidades y cohesión: si un módulo asume más de lo que le corresponde."],
  ["`abstraction`", "Abstracciones: duplicación o helpers que deberían compartir una abstracción común."],
  ["`reuse_parametrization_doc_driven`", "Reutilización y parametrización, guiadas por la documentación de arquitectura."],
  ["`test_isolation`", "Aislamiento de tests: estado compartido, orden, dependencias globales."],
  ["`test_controllability`", "Controlabilidad de tests: reloj, azar, red, sistema de archivos y otras dependencias no controladas."],
]))
lines.push("")
lines.push("Los generadores de verificación (`finding_test_generation` y `testability_probe`) y el agente de contexto de arquitectura (`architecture_context`) tienen sus propias suites: [`../finding-test-generation/`](../finding-test-generation/agent-tests-report.md), [`../testability-probe/`](../testability-probe/agent-tests-report.md) y [`../architecture-context/`](../architecture-context/agent-tests-report.md).")
lines.push("")
lines.push("## Evaluación del cumplimiento")
lines.push("")
lines.push("Lectura de los criterios de evaluación de agentes contra lo que cubre esta suite con las corridas registradas. La correctitud con oráculo se evalúa en [`../validation/`](../validation/README.md) y [`../security/`](../security/); aquí no hay oráculo de hallazgos esperados para el fixture.")
lines.push("")
lines.push(table(["criterio", "veredicto", "dónde se evalúa"], [
  ["Proyectos con agentes de IA", "Sí", "Jerarquía Maintainability V2 completa con el modelo real sobre `parceldesk` (corridas registradas)."],
  ["Cumplimiento de objetivos", "Parcial", "Objetivo fijo (`Inspeccionar la mantenibilidad de parceldesk`) y `ok` = el manager completó con resultado; se cuentan hallazgos y evidencia, pero no se comprueba que cada hallazgo sea correcto (sin oráculo)."],
  ["Ejecución de tareas", "Sí", "Cada intento ejecuta la jerarquía de punta a punta; los fallos se clasifican (`rate_limit`, `partial_other`, …) y quedan en el ledger."],
  ["Uso de herramientas", "Parcial", "Los registros cuentan llamadas a modelo y a herramientas por investigador (tabla al final); no se evalúa la corrección de cada herramienta ni su elección."],
  ["Consistencia de respuestas", "Parcial", "Repeticiones de la misma entrada con dispersión de hallazgos, evidencia, tokens y latencia; el solape de hallazgos no se calcula porque el resultado completo no se persiste localmente."],
  ["Comportamiento ante escenarios", "Parcial", "Un solo fixture (`parceldesk`, target `src`); los escenarios multi-repositorio y multi-lenguaje viven en `../validation/`."],
]))
lines.push("")
lines.push("## Pruebas del agente con modelo real (métricas)")
lines.push("")
lines.push("Cada intento con modelo real queda registrado sin sobrescribir anteriores; solo se muestran las pruebas `ok`.")
lines.push("")
lines.push("### Configuración del modelo y de la prueba")
lines.push("")
lines.push("Configuración en paridad con los runners históricos de `test-agents`, tal como la fija `scripts/run-langsmith-metrics.py` al lanzar (`run-langsmith.cmd`):")
lines.push("")
lines.push(table(["campo", "valor", "fuente"], [
  ["Modelo", modelLabel, "`model` en cada `langsmith-runs/<run_id>.json`"],
  ["Perfil de modelo", "`dummy` vía `resolve_default_model_settings` + `build_chat_model` (SDK de chat, no `build_model`)", "`scripts/run-langsmith-metrics.py` · `agent-server/config/dev-agents.yaml`"],
  ["Proyecto LangSmith", "`maintainability-agent-tests` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`)", "`scripts/run-langsmith-metrics.py`"],
  ["Fixture y contexto", "`parceldesk` con su `architecture_context.json` empaquetado rebindeado al snapshot temporal", "`fixtures/parceldesk/` · `fixtures/parceldesk-architecture-context.json` · `support/helpers.py`"],
  ["Presupuestos", `${budgetsLabel} (política de \`agent-server/launch.json\` vía \`load_runner_config\`)`, "`agent-server/launch.json` · `runner_config`/`budgets` en cada JSON"],
  ["Salida por llamada", "32000 tokens efectivos (`max_output_tokens_per_call`, forzado en manager y en el envelope coordinador→investigador)", "`runner_config` en cada JSON"],
  ["Topes configurados", runnerConfigs, "`runner_config` en cada JSON"],
  ["Objetivo", "`Inspeccionar la mantenibilidad de parceldesk.` (targets: `src` · sin modificar archivos)", "`MaintainabilityRequest` en `scripts/run-langsmith-metrics.py`"],
]))
lines.push("")
lines.push("### Corridas registradas (solo ok con modelo real)")
lines.push("")
lines.push(table(
  ["run_id", "findings", "latencia (s)", "tokens", "coste ($)", "trace", "capturas"],
  okAttempts.map((attempt) => {
    const record = recordOf(attempt)
    const totals = record.langsmith?.totals ?? {}
    const shotsCell = (shots.get(attempt.run_id) ?? record.screenshots ?? []).map((file) => `[captura](./${file})`).join(" · ") || "—"
    return [attempt.run_id, record.summary?.findings ?? "—", totals.latency_s ?? "—", totals.total_tokens ?? "—", totals.total_cost ?? "—", record.trace_url ? `[trace](${record.trace_url})` : attempt.trace_id ?? "—", shotsCell]
  }),
))
lines.push("")
lines.push("### Capturas por prueba")
lines.push("")
lines.push("Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron.")
lines.push("")
const shotLabel = (file) => {
  if (file.endsWith("-traces.png")) return "lista de traces (Latency/Tokens/Cost)"
  if (file.endsWith("-run.png")) return "árbol del trace"
  if (file.endsWith("-investigator-attributes.png")) return "atributos del nodo LLM"
  if (file.endsWith("-investigator.png")) return "detalle del nodo LLM (desglose de coste)"
  return "captura"
}
for (const attempt of okAttempts) {
  const record = recordOf(attempt)
  const files = [...new Set(shots.get(attempt.run_id) ?? record.screenshots ?? [])]
    .filter((file) => existsSync(path.join(REPORTS, file)))
  if (files.length === 0) continue
  const totals = record.langsmith?.totals ?? {}
  const runSummary = record.summary ?? {}
  lines.push(`#### \`${attempt.run_id}\` (ok)`)
  lines.push("")
  const meta = [`latencia ${totals.latency_s ?? "—"} s`, `tokens ${totals.total_tokens ?? "—"}`, `coste $${totals.total_cost ?? "—"}`, `findings ${runSummary.findings ?? "—"}`, `evidencia ${runSummary.evidence ?? "—"}`]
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
lines.push("### Resultados agregados")
lines.push("")
lines.push("Agregado de las corridas `ok` con modelo real (al final del informe; el detalle por corrida está arriba).")
lines.push("")
lines.push(table(["métrica", "valor"], [
  ["Corridas ok con modelo real", `${okAttempts.length} de ${attempts.length} intentos`],
  ["Latencia de las ok (s)", `p50 ${percentile(50) ?? "—"} · p95 ${percentile(95) ?? "—"} · máx ${latencies.at(-1) ?? "—"}`],
  ["Tokens totales de las ok", totalTokens],
  ["Coste total de las ok ($)", totalCost.toFixed(6)],
  ["Findings por prueba ok", findings.length ? `${Math.min(...findings)}–${Math.max(...findings)}` : "—"],
  ["Dispersión de findings (consistencia)", spread(findings)],
  ["Dispersión de evidencia (consistencia)", spread(evidence)],
  ["Llamadas a modelo (ok)", totalModelCalls],
  ["Llamadas a herramientas (ok)", totalToolCalls],
]))
lines.push("")
lines.push("### Uso de herramientas por investigador (corridas ok)")
lines.push("")
lines.push("Sumas sobre las corridas `ok`, desde `summary.coordinators[].invocations[]` de cada registro. Los findings son los crudos de cada investigador, antes de la consolidación del manager. LangSmith marca `tool_runs=0` porque las herramientas del agente no se trazan como runs de tipo tool; este conteo viene del consumo propio del agente.")
lines.push("")
lines.push(table(
  ["investigador", "invocaciones ok", "llamadas a modelo", "llamadas a herramienta", "findings"],
  [...investigatorStats.entries()].sort((a, b) => b[1].tool - a[1].tool)
    .map(([id, entry]) => [id, entry.runs, entry.model, entry.tool, entry.findings]),
))
lines.push("")
lines.push("### Fuentes")
lines.push("")
lines.push(`- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — ${attempts.length} intentos registrados (${nonOkCount} no-ok quedan fuera de este informe, en el ledger y su JSON).`)
lines.push("- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del manager, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.")
lines.push("- Trazas en la nube: proyecto `maintainability-agent-tests` de LangSmith (enlace `trace` por fila).")
lines.push("- Runner: [run-langsmith.cmd](./run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](./scripts/run-langsmith-metrics.py). Capturas: [scripts/capture-window.ps1](./scripts/capture-window.ps1) (PrintWindow) o [scripts/capture-langsmith-run.mjs](./scripts/capture-langsmith-run.mjs) (Playwright).")
lines.push("- Generador de este informe: [scripts/build-report.mjs](./scripts/build-report.mjs).")
lines.push("")
lines.push("## Notas")
lines.push("")
lines.push("- Los IDs generados por ejecución se normalizan al comparar repetibilidad; no forman parte del contrato del agente.")
lines.push("- No hay CI configurada: los quality gates son manuales.")
lines.push("- El PDF se genera desde este Markdown con `scripts/build-report.mjs`; no se edita a mano.")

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
    h4 { font-size: 10.5pt; margin-top: 12pt; } h5 { font-size: 9.5pt; } h6 { font-size: 9pt; }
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
  html = html.replace(/src="((?:\.\.?\/)[^"]+\.png)"/g, (_match, relative) => {
    const file = path.resolve(REPORTS, relative)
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
