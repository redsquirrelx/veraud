#!/usr/bin/env node
/**
 * Genera artifacts/agent-tests-report.md de la suite maintainability a partir
 * de su ledger acumulativo de pruebas con modelo real (artifacts/langsmith-runs.jsonl).
 *
 * Solo Markdown: la presentación PDF (reports.pdf) es opcional y la construye
 * scripts/build-presentation.mjs desde este informe y las capturas de captures/.
 * Nunca se edita el informe a mano: se cambia este generador y se regenera.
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

const attempts = readFileSync(LEDGER, "utf8").split(/\r?\n/).filter(Boolean)
  .map((line) => JSON.parse(line)).filter((event) => event.record)
const recordOf = (attempt) => {
  const file = path.join(ARTIFACTS, attempt.record)
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}
}
const statusOf = (attempt) => recordOf(attempt).status_class ?? attempt.status_class ?? "?"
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
const findings = okAttempts.map((attempt) => recordOf(attempt).summary?.findings).filter((value) => value != null)
const evidence = okAttempts.map((attempt) => recordOf(attempt).summary?.evidence).filter((value) => value != null)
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

const lines = []
lines.push("# Informe de pruebas de Maintainability V2 — Veraud")
lines.push("")
lines.push("## Agentes bajo prueba")
lines.push("")
lines.push("El manager reparte el trabajo entre tres coordinadores y cada coordinador entre sus dos investigadores; la evidencia citada sube por la jerarquía hasta consolidarse.")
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
lines.push("## Configuración del modelo y de la prueba")
lines.push("")
lines.push("Configuración en paridad con los runners históricos de `test-agents`, tal como la fija `scripts/run-langsmith-metrics.py` al lanzar (`run-langsmith.cmd`):")
lines.push("")
lines.push(table(["campo", "valor", "fuente"], [
  ["Modelo", modelLabel, "`model` en cada `langsmith-runs/<run_id>.json`"],
  ["Perfil de modelo", "`dummy` de `config/agents.yaml` de esta suite (google/gemini-3.1-flash-lite, temperatura 1.0, max_tokens 32000, timeout 300 s) vía `resolve_default_model_settings` + `build_chat_model`", "`tests/agents/maintainability/config/agents.yaml` · `scripts/run-langsmith-metrics.py`"],
  ["Proyecto LangSmith", "`maintainability-agent-tests` (`LANGSMITH_PROJECT`/`LANGSMITH_TAGS`)", "`scripts/run-langsmith-metrics.py`"],
  ["Fixture y contexto", "`parceldesk` compartido con su `architecture_context.json` empaquetado rebindeado al snapshot temporal", "`tests/agents/fixtures/parceldesk/` · `tests/agents/fixtures/parceldesk-architecture-context.json` · `support/helpers.py`"],
  ["Presupuestos", `${budgetsLabel} (política de \`agent-server/launch.json\` vía \`load_runner_config\`)`, "`agent-server/launch.json` · `runner_config`/`budgets` en cada JSON"],
  ["Salida por llamada", "32000 tokens efectivos (`max_output_tokens_per_call`, forzado en manager y en el envelope coordinador→investigador)", "`runner_config` en cada JSON"],
  ["Topes configurados", runnerConfigs, "`runner_config` en cada JSON"],
  ["Objetivo", "`Inspeccionar la mantenibilidad de parceldesk.` (targets: `src` · sin modificar archivos)", "`MaintainabilityRequest` en `scripts/run-langsmith-metrics.py`"],
]))
lines.push("")
lines.push("## Corridas registradas")
lines.push("")
lines.push("Cada intento queda registrado sin sobrescribir anteriores; solo se muestran las pruebas `ok`.")
lines.push("")
lines.push(table(
  ["run_id", "findings", "latencia (s)", "tokens", "coste ($)", "trace"],
  okAttempts.map((attempt) => {
    const record = recordOf(attempt)
    const totals = record.langsmith?.totals ?? {}
    return [attempt.run_id, record.summary?.findings ?? "—", totals.latency_s ?? "—", totals.total_tokens ?? "—", totals.total_cost ?? "—", record.trace_url ? `[trace](${record.trace_url})` : attempt.trace_id ?? "—"]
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
  ["Findings por prueba ok", findings.length ? `${Math.min(...findings)}–${Math.max(...findings)}` : "—"],
  ["Dispersión de findings (consistencia)", spread(findings)],
  ["Dispersión de evidencia (consistencia)", spread(evidence)],
]))
lines.push("")
lines.push("## Fuentes")
lines.push("")
lines.push(`- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — ${attempts.length} intentos registrados (${classSummary}); ${nonOkCount} no-ok quedan fuera de este informe pero permanecen en el ledger y su JSON.`)
lines.push("- Registro por prueba: `langsmith-runs/<run_id>.json` (resumen del manager, clasificación y totales de LangSmith: latencia del trace raíz; tokens y coste solo de spans LLM). Re-extraíble sin re-ejecutar con `--reextract-run-id`.")
lines.push("- Trazas en la nube: proyecto `maintainability-agent-tests` de LangSmith (enlace `trace` por fila).")
lines.push("- Runner: [run-langsmith.cmd](../run-langsmith.cmd) → [scripts/run-langsmith-metrics.py](../scripts/run-langsmith-metrics.py).")
lines.push("- Generador de este informe: [scripts/build-report.mjs](../scripts/build-report.mjs). Presentación opcional: [scripts/build-presentation.mjs](../scripts/build-presentation.mjs) (PDF con capturas de `captures/`).")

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
