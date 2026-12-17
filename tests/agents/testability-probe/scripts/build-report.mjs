#!/usr/bin/env node
/**
 * Genera artifacts/agent-tests-report.md de la suite testability-probe a
 * partir de su ledger acumulativo (artifacts/langsmith-runs.jsonl).
 *
 * Solo Markdown: la presentación PDF (reports.pdf) la construye
 * scripts/build-presentation.mjs desde este informe y las capturas de captures/.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SUITE = path.resolve(HERE, "..")
const ROOT = path.resolve(SUITE, "..", "..", "..")
const ARTIFACTS = path.join(SUITE, "artifacts")
const MD_PATH = path.join(ARTIFACTS, "agent-tests-report.md")
const LEDGER = path.join(ARTIFACTS, "langsmith-runs.jsonl")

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
  process.stderr.write(`Falta ${LEDGER}. Ejecuta primero run-langsmith.cmd\n`)
  process.exit(1)
}

const attempts = readFileSync(LEDGER, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean)
  .map((line) => JSON.parse(line)).filter((event) => event.record)
const recordOf = (attempt) => {
  const file = path.join(ARTIFACTS, attempt.record)
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}
}
const statusOf = (attempt) => recordOf(attempt).status_class ?? attempt.status_class ?? "?"
const findingsOf = (record) => record.summary?.total_findings ?? record.total_findings ?? "—"
const verificationsOf = (record) => {
  const value = record.summary?.verifications ?? record.verifications
  return Array.isArray(value) ? value.length : value ?? "—"
}
const validationOf = (record) => record.summary?.validation_status ?? record.validation_status ?? "—"
function outcomeCounts(record) {
  const value = record.summary?.outcomes ?? record.verifications
  if (Array.isArray(value)) {
    const counts = {}
    for (const item of value) counts[item.outcome] = (counts[item.outcome] ?? 0) + 1
    return counts
  }
  return value ?? {}
}
const okAttempts = attempts.filter((attempt) => statusOf(attempt) === "ok")
const nonOkCount = attempts.length - okAttempts.length
const classCounts = {}
for (const attempt of attempts) classCounts[statusOf(attempt)] = (classCounts[statusOf(attempt)] ?? 0) + 1
const classSummary = Object.entries(classCounts).sort((a, b) => a[0].localeCompare(b[0]))
  .map(([klass, count]) => `${klass}: ${count}`).join(" · ")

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
const uniques = (pick) => [...new Set(attempts.map(pick).filter((value) => value != null && value !== ""))].sort()
const modelLabel = uniques((attempt) => {
  const model = recordOf(attempt).model
  return model ? `${model.provider ?? "?"}/${model.name ?? "?"}` : null
}).join(", ") || "—"
const verifications = okAttempts.map((attempt) => verificationsOf(recordOf(attempt))).filter((value) => typeof value === "number")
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
const outcomeNames = [...new Set(okAttempts.flatMap((attempt) =>
  Object.keys(outcomeCounts(recordOf(attempt)))))].sort()

const lines = []
lines.push("# Informe de pruebas de Testability Probe — Veraud")
lines.push("")
lines.push("## Agentes bajo prueba")
lines.push("")
lines.push(table(["agente (`agent_type`)", "clase", "qué hace"], [
  ["`testability_probe`", "`TestabilityProbeAgent`", "Genera probes de testabilidad para los hallazgos de un audit de mantenibilidad y, si se permite ejecución local, los valida RED/GREEN. El LLM planifica, investiga, escribe, evalúa y repara cada probe."],
]))
lines.push("")
lines.push("## Configuración del modelo y de la prueba")
lines.push("")
lines.push(table(["campo", "valor", "fuente"], [
  ["Modelo", modelLabel, "`model` en cada `artifacts/langsmith-runs/<run_id>.json`"],
  ["Perfil de modelo", "`dummy` de `config/agents.yaml` de esta suite (google/gemini-3.1-flash-lite, temperatura 1.0, max_tokens 4000, timeout 30 s)", "`tests/agents/testability-probe/config/agents.yaml`"],
  ["Proyecto LangSmith", "`analyzer-agent` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`)", "`scripts/run-langsmith-metrics.py`"],
  ["Entrada", "`probe-input.json` + `architecture-context.json` del fixture compartido", "`tests/agents/fixtures/polleria-best-audit/`"],
  ["Repositorio auditado", "checkout empaquetado del commit `b516646`", "`tests/agents/fixtures/polleria/polleria-b516646.zip`"],
  ["Presupuestos", "política de `agent-server/launch.json`", "`agent-server/launch.json`"],
  ["Validación local", "deshabilitada (`environment_blocked`): la suite se empaqueta sin ejecutar los probes generados", "`validation_status` en cada registro"],
]))
lines.push("")
lines.push("## Corridas registradas")
lines.push("")
lines.push("Cada intento queda registrado sin sobrescribir anteriores; solo se muestran las pruebas `ok`.")
lines.push("")
lines.push(table(
  ["run_id", "hallazgos", "verificaciones", "validación", "latencia (s)", "tokens", "coste ($)", "trace"],
  okAttempts.map((attempt) => {
    const record = recordOf(attempt)
    const totals = record.langsmith?.totals ?? {}
    return [attempt.run_id, findingsOf(record), verificationsOf(record), validationOf(record), totals.latency_s ?? "—", totals.total_tokens ?? "—", totals.total_cost ?? "—", record.trace_url ? `[trace](${record.trace_url})` : attempt.trace_id ?? "—"]
  }),
))
lines.push("")
lines.push("## Resultados agregados")
lines.push("")
lines.push("Agregado de las corridas `ok` con modelo real.")
lines.push("")
lines.push(table(["métrica", "valor"], [
  ["Corridas ok con modelo real", `${okAttempts.length} de ${attempts.length} intentos`],
  ["Latencia de las ok (s)", `p50 ${percentile(50) ?? "—"} · p95 ${percentile(95) ?? "—"} · máx ${latencies.at(-1) ?? "—"}`],
  ["Tokens totales de las ok", totalTokens],
  ["Coste total de las ok ($)", totalCost.toFixed(6)],
  ["Verificaciones por prueba ok", verifications.length ? `${Math.min(...verifications)}–${Math.max(...verifications)}` : "—"],
  ["Dispersión de verificaciones (consistencia)", spread(verifications)],
]))
lines.push("")
lines.push("Outcomes por corrida (`outcomes` del resumen de cada registro):")
lines.push("")
lines.push(table(
  ["run_id", ...outcomeNames],
  okAttempts.map((attempt) => {
    const counts = outcomeCounts(recordOf(attempt))
    return [attempt.run_id, ...outcomeNames.map((name) => counts[name] ?? 0)]
  }),
))
lines.push("")
lines.push("## Fuentes")
lines.push("")
lines.push(`- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — ${attempts.length} intentos registrados (${classSummary}); ${nonOkCount} no-ok quedan fuera de este informe pero permanecen en el ledger y su JSON.`)
lines.push("- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del resultado, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.")
lines.push("- Trazas en la nube: proyecto `analyzer-agent` de LangSmith (enlace `trace` por fila).")
lines.push("- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).")
lines.push("- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs). Presentación opcional: [scripts/build-presentation.mjs](../scripts/build-presentation.mjs) (PDF con capturas de `captures/`).")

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
