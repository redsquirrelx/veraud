#!/usr/bin/env node
/**
 * Genera agent-tests-report.md y .pdf a partir de tests/agents/maintainability/agents.json.
 * El PDF se renderiza desde el Markdown con el Chromium de Playwright ya instalado en e2e/.
 * Nunca se edita el PDF a mano: se cambia este generador y se regenera.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPORTS = path.resolve(HERE, "..")
const ROOT = path.resolve(REPORTS, "..", "..", "..")
const REPORT = path.join(REPORTS, "agents.json")
const MD_PATH = path.join(REPORTS, "agent-tests-report.md")
const PDF_PATH = path.join(REPORTS, "agent-tests-report.pdf")

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function stripAnsi(value) {
  return String(value).replace(/\u001B\[[0-?]*[ -/]*[@-~]/g, "")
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

function displayFile(rawFile) {
  const value = String(rawFile ?? "").replace(/\\/g, "/")
  if (!value) return "(sin archivo)"
  const marker = "/tests/agents/maintainability/"
  const index = value.indexOf(marker)
  return index >= 0 ? `tests/agents/maintainability/${value.slice(index + marker.length)}` : value
}

if (!existsSync(REPORT)) {
  process.stderr.write(`Falta ${REPORT}. Ejecuta primero run-agent-tests.mjs\n`)
  process.exit(1)
}

const report = JSON.parse(readFileSync(REPORT, "utf8"))
const { summary, tests } = report
const percent = summary.total ? ((summary.passed / summary.total) * 100).toFixed(1) : "0.0"
const durationSeconds = ((report.durationMs ?? 0) / 1000).toFixed(1)
const hasCapture = existsSync(path.join(REPORTS, "agents-screenshot.png"))
const rawName = String(report.raw ?? "").split(/[\\/]/).pop() || "agents.junit.xml"
const rawCount = existsSync(path.join(REPORTS, rawName))
  ? (readFileSync(path.join(REPORTS, rawName), "utf8").match(/<testcase\b/g) ?? []).length
  : null
const catalogCount = tests.filter((test) => test.descriptionSource === "catalog").length
const lines = []

/* ------------------------------------------------------------------ *
 * Datos de las pruebas con modelo real (ledger acumulativo LangSmith). *
 * Se calculan antes de escribir para poder resumirlos en el Resumen.   *
 * ------------------------------------------------------------------ */
const LEDGER = path.join(REPORTS, "langsmith-runs.jsonl")
const real = (() => {
  if (!existsSync(LEDGER)) return null
  const events = readFileSync(LEDGER, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line))
  const attempts = events.filter((event) => event.record)
  const shots = new Map()
  for (const event of events) if (event.event === "screenshots") shots.set(event.run_id, event.files)
  const recordByRun = new Map()
  for (const attempt of attempts) {
    const perRunPath = path.join(REPORTS, attempt.record)
    recordByRun.set(attempt.run_id, existsSync(perRunPath) ? JSON.parse(readFileSync(perRunPath, "utf8")) : {})
  }
  const recordOf = (attempt) => recordByRun.get(attempt.run_id) ?? {}
  const statusOf = (attempt) => recordOf(attempt).status_class ?? attempt.status_class ?? "?"
  const okAttempts = attempts.filter((attempt) => statusOf(attempt) === "ok")
  const nonOkAttempts = attempts.filter((attempt) => statusOf(attempt) !== "ok")
  const classCounts = {}
  for (const attempt of attempts) classCounts[statusOf(attempt)] = (classCounts[statusOf(attempt)] ?? 0) + 1
  const classSummary = Object.entries(classCounts).sort((a, b) => a[0].localeCompare(b[0]))
    .map(([klass, count]) => `${klass}: ${count}`).join(" · ")

  const okTotals = okAttempts.map((attempt) => recordOf(attempt).langsmith?.totals ?? {})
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

  // Detalle de una prueba no-ok: motivos de terminación de los participantes
  // que no completaron (agrupados), o el del manager si murió antes de delegar.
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

  return {
    attempts, shots, recordOf, statusOf, okAttempts, nonOkAttempts,
    classCounts, classSummary, modelLabel, runnerConfigs, budgetsLabel,
    latencies, percentile, totalTokens, totalCost, findings, nonOkDetail,
  }
})()

/* ------------------------------------------------------------------ *
 * Datos de las pruebas de la verification suite (FTG y probe).        *
 * ------------------------------------------------------------------ */
const VS_LEDGER = path.join(REPORTS, "verification-suite-runs.jsonl")
const vs = (() => {
  if (!existsSync(VS_LEDGER)) return null
  const entries = readFileSync(VS_LEDGER, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line))
  const recordOf = (entry) => {
    if (!entry.record) return {}
    const file = path.join(REPORTS, entry.record)
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, "")) : {}
  }
  const statusOf = (entry) => entry.status_class ?? "?"
  const okEntries = entries.filter((entry) => statusOf(entry) === "ok")
  const failedEntries = entries.filter((entry) => statusOf(entry) !== "ok")
  const byAgent = {}
  for (const entry of entries) {
    byAgent[entry.agent] = byAgent[entry.agent] ?? { attempts: 0, ok: 0 }
    byAgent[entry.agent].attempts++
    if (statusOf(entry) === "ok") byAgent[entry.agent].ok++
  }
  return { entries, okEntries, failedEntries, byAgent, recordOf, statusOf }
})()

/* ---------------- Portada ---------------- */
lines.push("# Informe de tests de agentes — Veraud")
lines.push("")
lines.push(`Generado: ${new Date().toISOString()}`)
lines.push("")
lines.push("Suite de nivel agente: el sistema bajo prueba es el agente `maintainability_manager` y su jerarquía V2. El informe cubre las **pruebas con LLM simulado** (sin red), las **pruebas de la jerarquía con modelo real** y las de los **generadores de verificación**; estas dos últimas se trazan en LangSmith y son acumulativas.")
lines.push("")
lines.push("Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.")
lines.push("")

lines.push("## Ficha del informe técnico")
lines.push("")
lines.push(table(["campo", "valor"], [
  ["Autores", "(pendiente: completar nombres)"],
  ["Correos", "(pendiente: completar correos)"],
  ["Repositorio", "https://github.com/redsquirrelx/veraud"],
  ["Despliegue", "No aplica: suite de pruebas local, sin servicio desplegado"],
  ["Artículos de referencia", "(pendiente: enlace a Google Drive)"],
  ["Pruebas", ["Este informe", "[agents.json](./agents.json)", "[agents.junit.xml](./agents.junit.xml)", ...(real ? ["[langsmith-runs.jsonl](./langsmith-runs.jsonl)"] : [])].join(" + ")],
]))
lines.push("")

/* ---------------- Agentes bajo prueba ---------------- */
lines.push("## Agentes bajo prueba")
lines.push("")
lines.push("El informe distingue dos familias de agentes: la jerarquía Maintainability V2 (probada completa con LLM simulado y, con modelo real, a través del manager) y los dos generadores de verificación.")
lines.push("")
lines.push(table(["término", "qué significa"], [
  ["**LLM simulado**", "La jerarquía real se ejecuta con respuestas guionizadas, sin red ni proveedor: mismas entradas → mismo resultado (suite determinista de pytest)."],
  ["**Modelo real**", "Corridas de la jerarquía contra Gemini, trazadas en LangSmith y acumuladas: cada intento queda en el ledger, la tabla final solo muestra las `ok`."],
  ["**Generadores de verificación**", "Los agentes de la *verification suite* (`finding_test_generation` y `testability_probe`): reciben un audit export de mantenibilidad y producen tests o probes de verificación."],
]))
lines.push("")
lines.push("### Jerarquía Maintainability V2")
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
lines.push("### Generadores de verificación")
lines.push("")
lines.push("Convierten un audit export de mantenibilidad en artefactos ejecutables: el LLM selecciona la regla y sus parámetros, pero los tests los escribe la plantilla determinista.")
lines.push("")
lines.push(table(["agente (`agent_type`)", "clase", "qué hace"], [
  ["`finding_test_generation`", "`FindingTestGenerationAgent`", "Genera tests de verificación (suite portable `.tallercito`) a partir de los hallazgos del audit export."],
  ["`testability_probe`", "`TestabilityProbeAgent`", "Genera probes de testabilidad para esos mismos hallazgos y, si se permite ejecución local, los valida RED/GREEN."],
]))
lines.push("")
lines.push("En las pruebas con LLM simulado el modelo está guionizado; las pruebas con modelo real usan el proveedor configurado (Gemini) y se trazan en LangSmith.")
lines.push("")
lines.push("El agente de contexto de arquitectura (`architecture_context`) no forma parte de este informe: se prueba en `tests/agents/architecture-context/`, con su propio [informe](../architecture-context/agent-tests-report.md) y [PDF](../architecture-context/agent-tests-report.pdf).")
lines.push("")

/* ---------------- Cómo se ejecutaron ---------------- */
{
  const shortCommand = report.command.length > 300 ? `${report.command.slice(0, 300)}… (${report.command.length} caracteres)` : report.command
  lines.push("## Cómo se ejecutan las pruebas con LLM simulado")
  lines.push("")
  lines.push("Las pruebas con LLM simulado se ejecutan con `tests/agents/maintainability/run.cmd`, que puede lanzarse desde cualquier carpeta:")
  lines.push("")
  lines.push("`run.cmd → runner/bootstrap.ps1 → run-and-report.mjs --verify --with-captures → run-agent-tests.mjs → agents.json → build-report.mjs (este informe)`; en paralelo, `capture-wt-runs.ps1` vuelve a correr la suite dentro de Windows Terminal para capturarla.")
  lines.push("")
  lines.push("1) **Arranque.** `runner/bootstrap.ps1` comprueba que Node (`v26.12.1`), uv (`0.13.5`) y git (`2.56.0`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en `tests/black-box/.runtime/tools/`. A partir de ahí trabaja desde la raíz del repo.")
  lines.push(`2) **Ejecución.** \`run-agent-tests.mjs\` corre el comando \`${shortCommand}\` desde la raíz del repo, con la salida visible en terminal. El resultado queda en tres archivos: \`agents.log\` (salida), \`${rawName}\` (crudo) y \`agents.json\` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). La línea de tiempo de la corrida queda en \`run.log\`.`)
  lines.push("3) **Informe.** `build-report.mjs` lee `agents.json` (más `descriptions.json` y el ledger `langsmith-runs.jsonl` cuando existe) y genera este documento en Markdown y PDF (Chromium). El PDF no se edita a mano: se regenera desde este generador.")
  lines.push("4) **Captura en Windows Terminal.** `capture-wt-runs.ps1` abre una ventana real de `wt.exe`, ejecuta allí el mismo comando y, al terminar, captura la ventana con `PrintWindow(PW_RENDERFULLCONTENT)` sin enfocarla ni minimizarla. Guarda `agents-screenshot.png`, su `agents-metadata.json` y el resumen único `summary-all.png`, y cierra la ventana.")
  lines.push(`5) **Verificación y cierre.** \`run-and-report.mjs --verify\` comprueba enlaces, conteos contra el crudo, descripciones catalogadas (${catalogCount}/${summary.total} en \`descriptions.json\`) y limpieza de artefactos. El código de salida del \`run.cmd\` refleja la orquestación; en esta corrida la suite terminó con código ${report.exitCode}.`)
  lines.push("")
  lines.push("Las pruebas del agente con modelo real (métricas) **no** forman parte de `run.cmd`: se lanzan aparte con `run-langsmith.cmd` (acumulativo) y se documentan en su sección, con la configuración del modelo y las fuentes de cada métrica.")
  lines.push("")
}

/* ---------------- Resumen (las dos modalidades) ---------------- */
lines.push("## Resumen")
lines.push("")
lines.push("Cubre las tres familias de pruebas del informe: LLM simulado, jerarquía con modelo real y generadores de verificación. El detalle de cada una está en su sección.")
lines.push("")
{
  const rows = [[
    "Pruebas con LLM simulado",
    `${summary.total} tests · ${summary.passed} passed · ${summary.failed} failed · ${summary.skipped} skipped`,
    `${durationSeconds} s`,
    "[agents.log](./agents.log) · [agents.json](./agents.json) · [agents.junit.xml](./agents.junit.xml)",
  ]]
  if (real) {
    const p50 = real.percentile(50)
    const otherClasses = Object.entries(real.classCounts).filter(([klass]) => klass !== "ok")
      .sort((a, b) => a[0].localeCompare(b[0])).map(([klass, count]) => `${klass}: ${count}`).join(" · ")
    rows.push([
      "Pruebas con modelo real (LangSmith)",
      `${real.okAttempts.length} ok de ${real.attempts.length} intentos${otherClasses ? ` (${otherClasses})` : ""}`,
      p50 != null ? `p50 de las ok: ${p50} s` : "—",
      "[langsmith-runs.jsonl](./langsmith-runs.jsonl) · [langsmith-runs/](./langsmith-runs)",
    ])
  }
  if (vs) {
    const counts = Object.entries(vs.byAgent).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([agent, value]) => `${agent}: ${value.ok}/${value.attempts}`).join(" · ")
    rows.push([
      "Generadores de verificación (tests + probe)",
      `${vs.okEntries.length} ok de ${vs.entries.length} intentos (${counts})`,
      "ver detalle por agente",
      "[verification-suite-runs.jsonl](./verification-suite-runs.jsonl) · [capturas](./verification-suite-runs/captures)",
    ])
  }
  lines.push(table(["bloque", "resultado", "duración", "evidencia"], rows))
}
lines.push("")

/* ---------------- Pruebas con LLM simulado ---------------- */
lines.push("## Pruebas con LLM simulado")
lines.push("")
lines.push("Ejecuta el manager, sus tres coordinadores y los seis investigadores con LLM simulado y sin red, sobre la copia empaquetada de parceldesk.")
lines.push("")
lines.push(table(
  ["suite", "total", "passed", "failed", "skipped", "duración (s)", "log", "json", "crudo"],
  [["agents", summary.total, summary.passed, summary.failed, summary.skipped, durationSeconds,
    `[agents.log](./agents.log)`, `[agents.json](./agents.json)`, `[agents.junit.xml](./agents.junit.xml)`]],
))
lines.push("")
lines.push("### Captura de la corrida")
lines.push("")
if (hasCapture) {
  lines.push("Captura final de las pruebas con LLM simulado ejecutadas dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):")
  lines.push("")
  lines.push("![Resumen de la corrida](./summary-all.png)")
  lines.push("")
  lines.push(table(["suite", "captura final", "metadatos"],
    [["agents", `[agents-screenshot.png](./agents-screenshot.png)`, `[agents-metadata.json](./agents-metadata.json)`]]))
} else {
  lines.push("_Sin captura: ejecuta `run.cmd` o `--with-captures` para generarla._")
}
lines.push("")
lines.push("### Detalle de la suite")
lines.push("")
lines.push(`Comando: \`${report.command}\``)
lines.push("")
lines.push("Captura de consola: [agents.log](./agents.log) · Resultado crudo: [agents.junit.xml](./agents.junit.xml)")
lines.push("")
if (hasCapture) lines.push("![agents](./agents-screenshot.png)")
lines.push("")
{
  const byCategory = new Map()
  for (const test of tests) {
    const key = test.category || "(sin categoría)"
    if (!byCategory.has(key)) byCategory.set(key, { total: 0, passed: 0, failed: 0, skipped: 0 })
    const entry = byCategory.get(key)
    entry.total++
    entry[test.status] = (entry[test.status] ?? 0) + 1
  }
  lines.push("#### Por categoría")
  lines.push("")
  lines.push(table(["categoría", "total", "passed", "failed", "skipped"],
    [...byCategory.entries()].sort((a, b) => a[0].localeCompare(b[0]))
      .map(([category, counts]) => [category, counts.total, counts.passed, counts.failed, counts.skipped])))
  lines.push("")
}
{
  const failed = tests.filter((test) => test.status === "failed")
  lines.push(`#### Fallos: ${failed.length}`)
  lines.push("")
  if (failed.length === 0) lines.push("Sin fallos.")
  else {
    lines.push(table(["test", "categoría", "duración (ms)", "error"], failed.slice(0, 80).map((test) => [
      test.name, test.category, test.durationMs,
      stripAnsi((test.error ?? "").split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? "").slice(0, 220) || "sin mensaje",
    ])))
    if (failed.length > 80) lines.push("", `_Se muestran 80 de ${failed.length} fallos; el resto está en agents.junit.xml._`)
  }
  lines.push("")
}
lines.push("### Fuentes de las pruebas con LLM simulado")
lines.push("")
lines.push(`- Resultados por test: [agents.json](./agents.json) — ${summary.total} tests, generado el ${report.generatedAt}.`)
lines.push("- Captura de terminal: [agents.log](./agents.log) · línea de tiempo: [run.log](./run.log)")
lines.push(`- Resultado crudo del runner: [${rawName}](./${rawName})${rawCount !== null ? ` — ${rawCount} casos` : ""}.`)
lines.push("- Captura real de Windows Terminal: [summary-all.png](./summary-all.png) · [agents-screenshot.png](./agents-screenshot.png) · [agents-metadata.json](./agents-metadata.json)")
lines.push(`- Catálogo de descripciones: [descriptions.json](./descriptions.json) (${catalogCount}/${summary.total}); manifiesto de categorías: [config/categories.json](./config/categories.json).`)
lines.push("")

/* ---------------- Pruebas con modelo real ---------------- */
if (real) {
  const { attempts, shots, recordOf, statusOf, okAttempts, nonOkAttempts, classSummary,
    modelLabel, runnerConfigs, budgetsLabel, latencies, percentile, totalTokens, totalCost, findings, nonOkDetail } = real
  lines.push("## Pruebas del agente con modelo real (métricas)")
  lines.push("")
  lines.push("Cada intento con modelo real queda registrado sin sobrescribir anteriores; la tabla final solo incluye pruebas `ok` (las fallidas o parciales quedan en el ledger y en su JSON, fuera de la tabla).")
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
  lines.push("### Resultados agregados")
  lines.push("")
  lines.push("Totales de las pruebas `ok` a partir de sus registros; los no-ok se cuentan por clase.")
  lines.push("")
  lines.push(table(["métrica", "valor"], [
    ["Intentos acumulados", attempts.length],
    ["Por clase", classSummary],
    ["Latencia de las ok (s)", `p50 ${percentile(50) ?? "—"} · p95 ${percentile(95) ?? "—"} · máx ${latencies.at(-1) ?? "—"}`],
    ["Tokens totales de las ok", totalTokens],
    ["Coste total de las ok ($)", totalCost.toFixed(6)],
    ["Findings por prueba ok", findings.length ? `${Math.min(...findings)}–${Math.max(...findings)}` : "—"],
  ]))
  lines.push("")
  lines.push("### Tabla final de las pruebas con modelo real (ok)")
  lines.push("")
  lines.push(table(
    ["run_id", "latencia (s)", "tokens", "coste ($)", "findings", "trace", "capturas"],
    okAttempts.map((attempt) => {
      const record = recordOf(attempt)
      const totals = record.langsmith?.totals ?? {}
      const shotsCell = (shots.get(attempt.run_id) ?? record.screenshots ?? []).map((file) => `[captura](./${file})`).join(" · ") || "—"
      const latency = totals.latency_s != null ? `${totals.latency_s}s` : "—"
      return [attempt.run_id, latency, totals.total_tokens ?? "—", totals.total_cost ?? "—", record.summary?.findings ?? "—", record.trace_url ? `[trace](${record.trace_url})` : attempt.trace_id ?? "—", shotsCell]
    }),
  ))
  lines.push("")
  lines.push(`### Intentos no ok de las pruebas con modelo real (${nonOkAttempts.length})`)
  lines.push("")
  lines.push("Guardados en el ledger y en su JSON, fuera de la tabla final. El detalle agrupa los motivos de terminación de los participantes que no completaron.")
  lines.push("")
  lines.push(table(
    ["run_id", "clase", "detalle", "latencia (s)", "tokens", "coste ($)", "registro"],
    nonOkAttempts.map((attempt) => {
      const record = recordOf(attempt)
      const totals = record.langsmith?.totals ?? {}
      return [
        attempt.run_id, statusOf(attempt), nonOkDetail(attempt),
        totals.latency_s ?? "—", totals.total_tokens ?? "—", totals.total_cost ?? "—",
        `[json](./${attempt.record.replace(/\\/g, "/")})`,
      ]
    }),
  ))
  lines.push("")
  lines.push("### Capturas por prueba")
  lines.push("")
  lines.push("Capturas de Chrome (PrintWindow) de cada prueba `ok`, en el orden en que se tomaron. Las pruebas no-`ok` no tienen capturas registradas (quedan en el ledger y su JSON).")
  lines.push("")
  const shotLabel = (file) => {
    if (file.endsWith("-traces.png")) return "lista de traces (Latency/Tokens/Cost)"
    if (file.endsWith("-run.png")) return "árbol del trace"
    if (file.endsWith("-investigator-attributes.png")) return "atributos del nodo LLM"
    if (file.endsWith("-investigator.png")) return "detalle del nodo LLM (desglose de coste)"
    if (file.endsWith("-overview.png")) return "resumen"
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
      lines.push(`**${shotLabel(file)}** — [${file.split("/").pop()}](${file.startsWith("./") ? file : `./${file}`})`)
      lines.push("")
      lines.push(`![${shotLabel(file)} — ${attempt.run_id}](./${file})`)
      lines.push("")
    }
  }
  lines.push("### Fuentes de las pruebas con modelo real")
  lines.push("")
  lines.push(`- Ledger acumulativo: [langsmith-runs.jsonl](./langsmith-runs.jsonl) — ${attempts.length} intentos (${classSummary}), con eventos de capturas y reclasificaciones.`)
  lines.push(`- Registro por prueba: \`langsmith-runs/<run_id>.json\` — resumen del manager (estado, findings, evidencia, consumo), clasificación y totales extraídos de LangSmith (latencia del trace raíz; tokens y coste solo de los spans LLM para no duplicar: los padres de cadena propagan el uso de sus hijos). Re-extraíble sin re-ejecutar con \`--reextract-run-id <run_id>\`.`)
  lines.push("- Trazas en la nube: proyecto `maintainability-agent-tests` de LangSmith (enlace `trace` por fila en la tabla final).")
  lines.push("- Capturas de Chrome: `langsmith-runs/<run_id>-traces.png` (lista con Latency/Tokens/Cost), `<run_id>-run.png` (árbol del trace) y `<run_id>-investigator.png` (detalle LLM con desglose de coste), vía `scripts/capture-window.ps1` (PrintWindow); la alternativa Playwright es `scripts/capture-langsmith-run.mjs`.")
  lines.push("- Runner y logs: `run-langsmith.cmd` → `scripts/run-langsmith-metrics.py`. La salida de consola de cada prueba con modelo real no se archiva en la suite: queda en la terminal que la lanzó (solo el JSON/ledger y el trace quedan como evidencia permanente). Clasificación por limitaciones/terminaciones: `ok` si el manager completó; marcadores duros de cuota (`429`/`quota_exhausted`) → `rate_limit`; límites de llamadas/herramientas → `limit_exceeded`; parcial sin marcadores duros → `partial_other`.")
  lines.push("")
}

/* ---------------- Verification suite (FTG + probe) ---------------- */
if (vs) {
  lines.push("## Generadores de verificación (métricas)")
  lines.push("")
  lines.push("Corridas acumuladas de los dos generadores de verificación (`finding_test_generation` y `testability_probe`) sobre el mejor output de mantenibilidad guardado ([Polleria](https://github.com/Cesar-Sanchez-sof/Polleria), 32 hallazgos). Ese output se reutiliza tal cual como entrada: no se vuelve a auditar el repositorio para estas pruebas. Como en las pruebas con modelo real, cada intento queda en el ledger sin sobrescribir anteriores y la tabla final solo incluye los `ok`.")
  lines.push("")
  lines.push("### Configuración de los generadores")
  lines.push("")
  lines.push(table(["campo", "valor", "fuente"], [
    ["Agentes", "`finding_test_generation` y `testability_probe`", "`agent-server/src/server/agents/`"],
    ["Modelo", "`dummy` (google/gemini-3.1-flash-lite) vía `--agent-config dummy`; el FTG determinista corre con `--llm none`", "`agent-server/config/dev-agents.yaml` · ledger"],
    ["Entrada reutilizada", "`audit-export.json` (32 hallazgos) + `architecture-context.json` (274 claims, mismo commit): salida de la ejecución de mantenibilidad sobre el repositorio, reutilizada para ejecutar estos agentes", "[artifacts/polleria-best-audit/](./artifacts/polleria-best-audit/)"],
    ["Repositorio auditado", "[Cesar-Sanchez-sof/Polleria](https://github.com/Cesar-Sanchez-sof/Polleria) en `b516646…`", "GitHub del repositorio"],
    ["Trazas LangSmith", "proyecto `analyzer-agent`", "`verification-suite-runs/langsmith-traces.json`"],
  ]))
  lines.push("")
  lines.push("### Fuentes de los generadores")
  lines.push("")
  lines.push(`- Ledger acumulativo: [verification-suite-runs.jsonl](./verification-suite-runs.jsonl) — ${vs.entries.length} intentos (${vs.okEntries.length} ok).`)
  lines.push("- Registro por corrida: `verification-suite-runs/<run_id>.json` (resultado completo del agente) y `verification-suite-runs/captures/` (capturas de Chrome de LangSmith).")
  lines.push("- Artefactos de entrada y salidas de los agentes: [artifacts/polleria-best-audit/](./artifacts/polleria-best-audit/) (`audit-export.json`, `architecture-context.json`, `probe-input.json`, `ftg/`, `probe/`).")
  lines.push("")
  lines.push("### Tabla final de los generadores (ok)")
  lines.push("")
  lines.push(table(
    ["run_id", "agente", "suite_id", "specs / verif.", "validación", "capturas"],
    vs.okEntries.map((entry) => {
      const record = vs.recordOf(entry)
      const amount = entry.agent === "finding_test_generation" ? record.specs?.length : record.verifications?.length
      const shotsCell = (record.screenshots ?? []).map((file) => `[captura](./${file})`).join(" · ") || "—"
      return [entry.run_id, entry.agent, entry.suite_id ?? "—", amount ?? "—", entry.validation_status ?? "—", shotsCell]
    }),
  ))
  lines.push("")
  lines.push(`### Intentos no ok de los generadores (${vs.failedEntries.length})`)
  lines.push("")
  lines.push("Guardados en el ledger, fuera de la tabla final.")
  lines.push("")
  lines.push(table(
    ["run_id", "agente", "clase", "motivo"],
    vs.failedEntries.map((entry) => [entry.run_id, entry.agent, vs.statusOf(entry), entry.reason ?? "—"]),
  ))
  lines.push("")
}

/* ---------------- Inventario ---------------- */
lines.push("## Inventario de tests")
lines.push("")
lines.push(`Resultados: \`{passed: ${summary.passed}, failed: ${summary.failed}, skipped: ${summary.skipped}, total: ${summary.total}}\``)
lines.push("")
lines.push(`Descripciones catalogadas: ${catalogCount}/${summary.total}`)
lines.push("")
lines.push("Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.")
lines.push("")
{
  const byCategory = new Map()
  for (const test of tests) {
    const category = test.category || "(sin categoría)"
    const fullFile = displayFile(test.file)
    const prefix = "tests/agents/maintainability/"
    const file = fullFile.startsWith(prefix) ? fullFile.slice(prefix.length) : fullFile
    if (!byCategory.has(category)) byCategory.set(category, new Map())
    const byFile = byCategory.get(category)
    if (!byFile.has(file)) byFile.set(file, [])
    byFile.get(file).push(test)
  }
  for (const category of [...byCategory.keys()].sort((a, b) => a.localeCompare(b))) {
    const byFile = byCategory.get(category)
    const testCount = [...byFile.values()].reduce((acc, arr) => acc + arr.length, 0)
    lines.push(`### ${category} (${byFile.size} archivos · ${testCount} tests)`)
    lines.push("")
    for (const file of [...byFile.keys()].sort((a, b) => a.localeCompare(b))) {
      lines.push(`#### ${file}`)
      lines.push("")
      lines.push(table(
        ["estado", "test", "duración (ms)", "descripción"],
        byFile.get(file).map((test) => {
          const description = test.descriptionSource === "catalog" && test.description ? test.description : "—"
          let cell = description
          if (test.status !== "passed") {
            const message = test.error
              ? stripAnsi(String(test.error)).split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? ""
              : (test.status === "skipped" ? "sin motivo registrado" : "sin mensaje")
            cell = `${description} Error: ${String(message).slice(0, 240)}`
          }
          return [`**${test.status}**`, test.name, test.durationMs, cell]
        }),
      ))
      lines.push("")
    }
  }
}

lines.push("## Notas")
lines.push("")
lines.push("- Los IDs generados por ejecución se normalizan al comparar repetibilidad; no forman parte del contrato del agente.")
lines.push("- No hay CI configurada: los quality gates son manuales.")
lines.push("- El PDF se genera desde este Markdown con `scripts/build-report.mjs`; no se edita a mano.")

/* ---------------- Orden e índice (h2-h3) ---------------- */
{
  // Prioridad del informe: primero lo que usa modelo real; las pruebas con
  // LLM simulado (integración) y el inventario van después.
  const ORDER = [
    "Agentes bajo prueba",
    "Resumen",
    "Pruebas del agente con modelo real (métricas)",
    "Generadores de verificación (métricas)",
    "Cómo se ejecutan las pruebas con LLM simulado",
    "Pruebas con LLM simulado",
    "Inventario de tests",
    "Notas",
  ]
  const head = []
  const sections = new Map()
  let current = null
  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/)
    if (match) {
      current = match[1].trim()
      sections.set(current, [line])
    } else if (current) {
      sections.get(current).push(line)
    } else {
      head.push(line)
    }
  }
  const body = []
  for (const title of ORDER) {
    const block = sections.get(title)
    if (!block) continue
    body.push(...block)
    sections.delete(title)
  }
  for (const block of sections.values()) body.push(...block)

  // La ficha es portada: va antes del índice, no es una sección del cuerpo.
  const fichaTitle = "Ficha del informe técnico"
  const fichaAt = body.indexOf(`## ${fichaTitle}`)
  let portada = []
  if (fichaAt >= 0) {
    let end = fichaAt + 1
    while (end < body.length && !/^##\s/.test(body[end])) end++
    portada = body.splice(fichaAt, end - fichaAt)
  }

  const toc = ["## Índice", ""]
  for (const line of body) {
    const match = line.match(/^(#{2,3})\s+(.+)$/)
    if (!match) continue
    const indent = "  ".repeat(match[1].length - 2)
    toc.push(`${indent}- [${match[2]}](#${slugify(match[2].replace(/[`*_]/g, ""))})`)
  }
  toc.push("")
  lines.length = 0
  lines.push(...head, ...portada, ...toc, ...body)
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
