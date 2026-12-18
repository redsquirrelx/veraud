#!/usr/bin/env node
/**
 * Genera artifacts/agent-tests-report.md y .pdf de la suite architecture-context
 * a partir de su ledger acumulativo (artifacts/langsmith-runs.jsonl +
 * artifacts/langsmith-runs/<run_id>.json).
 * El PDF se renderiza desde el Markdown con el Chromium de Playwright de e2e/.
 * Nunca se edita el PDF a mano: se cambia este generador y se regenera.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SUITE = path.resolve(HERE, "..")
const ROOT = path.resolve(SUITE, "..", "..", "..")
const ARTIFACTS = path.join(SUITE, "artifacts")
const LEDGER = path.join(ARTIFACTS, "langsmith-runs.jsonl")
const RUNS_DIR = path.join(ARTIFACTS, "langsmith-runs")
const MD_PATH = path.join(ARTIFACTS, "agent-tests-report.md")

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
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
  const file = path.join(ARTIFACTS, attempt.record)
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
lines.push("Agente `architecture_context` (workflow V1) sobre el fixture parceldesk, con modelo real y trazas en LangSmith. Las corridas son acumulativas: solo se muestran las `ok`, con sus m?tricas por corrida y el agregado al final.")
lines.push("")
lines.push("## Agentes bajo prueba")
lines.push("")
lines.push(table(["agente (`agent_type`)", "ejecución", "qué hace"], [
  ["`architecture_context`", "`run_architecture_context.py --workflow v1`", "Explora la documentación versionada de un repositorio y devuelve un `ArchitectureContextResult`: claims con evidencia, cobertura por categoría y categorías pendientes. No audita calidad ni lanza audits."],
]))
lines.push("")
lines.push("## Configuración del modelo y de la prueba")
lines.push("")
lines.push(table(["campo", "valor", "fuente"], [
  ["Modelo", modelLabel, "`model` en cada registro"],
  ["Perfil de modelo", "`architecture_context` de `config/agents.yaml` de esta suite", "`scripts/run-langsmith-metrics.py`"],
  ["Proyecto LangSmith", "`architecture-context-agent-tests`", "`scripts/run-langsmith-metrics.py`"],
  ["Repositorio", `fixture parceldesk en \`${commits}\``, "`tests/agents/fixtures/parceldesk` (checkout git temporal)"],
  ["Presupuestos", `${budgetsLabel} (política de \`agent-server/launch.json\`)`, "`runner_config`/`budgets` en cada registro"],
  ["Topes configurados", runnerConfigs, "`runner_config` en cada registro"],
  ["Workflow", "V1 (`--workflow v1`)", "cada registro"],
]))
lines.push("")
lines.push("## Corridas registradas")
lines.push("")
lines.push(table(
  ["run_id", "latencia (s)", "tokens", "coste ($)", "claims", "rondas", "trace"],
  okAttempts.map((attempt) => {
    const record = recordOf(attempt)
    const totals = record.langsmith?.totals ?? {}
    return [
      attempt.run_id, totals.latency_s ?? "—", totals.total_tokens ?? "—", totals.total_cost ?? "—",
      record.summary?.knowledge ?? "—", record.summary?.retrieval_rounds ?? "—",
      record.trace_url ? `[trace](${record.trace_url})` : attempt.trace_id ?? "—",
    ]
  }),
))
lines.push("")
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
lines.push("- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).")
lines.push("- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs).")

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
