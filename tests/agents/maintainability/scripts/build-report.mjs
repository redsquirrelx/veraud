#!/usr/bin/env node
/**
 * Genera agent-tests-report.md y .pdf a partir de tests/agents/maintainability/agents.json.
 * La PDF se renderiza con el Chromium de Playwright ya instalado en e2e/.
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
const hasCapture = existsSync(path.join(REPORTS, "agents-screenshot.png"))
const lines = []

lines.push("# Informe de tests de agentes — Veraud")
lines.push("")
lines.push(`Generado: ${report.generatedAt}`)
lines.push("")
lines.push("Suite de nivel agente: el sistema bajo prueba es el agente `maintainability_manager` y su jerarquía V2, con LLM simulado y sin red.")
lines.push("")
lines.push("Versión imprimible: [agent-tests-report.pdf](./agent-tests-report.pdf). Todos los enlaces apuntan a archivos de esta carpeta.")
lines.push("")
lines.push("## Resultado final")
lines.push("")
lines.push(`**${summary.total} tests · ${summary.passed} passed (${percent} %) · ${summary.failed} failed · ${summary.skipped} skipped.**`)
lines.push("")
lines.push(table(
  ["suite", "total", "passed", "failed", "skipped", "duración (s)", "log", "json", "crudo"],
  [["agents", summary.total, summary.passed, summary.failed, summary.skipped,
    ((report.durationMs ?? 0) / 1000).toFixed(1),
    `[agents.log](./agents.log)`, `[agents.json](./agents.json)`, `[agents.junit.xml](./agents.junit.xml)`]],
))
lines.push("")

lines.push("## Capturas reales de Windows Terminal")
lines.push("")
if (hasCapture) {
  lines.push("Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):")
  lines.push("")
  lines.push("![Resumen de la corrida](./summary-all.png)")
  lines.push("")
  lines.push(table(["suite", "captura final", "metadatos"],
    [["agents", `[agents-screenshot.png](./agents-screenshot.png)`, `[agents-metadata.json](./agents-metadata.json)`]]))
} else {
  lines.push("_Sin captura: ejecuta `run.cmd` o `--with-captures` para generarla._")
}
lines.push("")

lines.push("## agents")
lines.push("")
lines.push(`Comando: \`${report.command}\``)
lines.push("")
lines.push("Captura de consola: [agents.log](./agents.log) · Resultado crudo: [agents.junit.xml](./agents.junit.xml)")
lines.push("")
if (hasCapture) lines.push("![agents](./agents-screenshot.png)")
lines.push("")
const byCategory = new Map()
for (const test of tests) {
  const key = test.category || "(sin categoría)"
  if (!byCategory.has(key)) byCategory.set(key, { total: 0, passed: 0, failed: 0, skipped: 0 })
  const entry = byCategory.get(key)
  entry.total++
  entry[test.status] = (entry[test.status] ?? 0) + 1
}
lines.push("### Por categoría")
lines.push("")
lines.push(table(["categoría", "total", "passed", "failed", "skipped"],
  [...byCategory.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([category, s]) => [category, s.total, s.passed, s.failed, s.skipped])))
lines.push("")

const failed = tests.filter((test) => test.status === "failed")
lines.push(`### Fallos: ${failed.length}`)
lines.push("")
if (failed.length === 0) lines.push("Sin fallos.")
else {
  lines.push(table(["test", "categoría", "duración (ms)", "error"], failed.slice(0, 80).map((test) => [
    test.name, test.category, test.durationMs,
    stripAnsi((test.error ?? "").split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? "").slice(0, 220) || "sin mensaje",
  ])))
}
lines.push("")

lines.push("## Inventario de tests")
lines.push("")
lines.push(`Resultados: \`{passed: ${summary.passed}, failed: ${summary.failed}, skipped: ${summary.skipped}, total: ${summary.total}}\``)
lines.push("")
lines.push("Un test por línea. Los no-passed incluyen el último mensaje de error.")
lines.push("")
const byFile = new Map()
for (const test of tests) {
  const file = displayFile(test.file)
  if (!byFile.has(file)) byFile.set(file, [])
  byFile.get(file).push(test)
}
for (const [file, group] of byFile) {
  lines.push(`### ${file}`)
  lines.push("")
  for (const test of group) {
    lines.push(`[${test.status}] ${test.name} (${test.durationMs} ms)`)
    if (test.status !== "passed") {
      const message = test.error
        ? stripAnsi(String(test.error)).split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? ""
        : (test.status === "skipped" ? "sin motivo registrado" : "sin mensaje")
      lines.push(`- error: ${String(message).slice(0, 240)}`)
    }
  }
  lines.push("")
}

lines.push("## Notas")
lines.push("")
lines.push("- Los IDs generados por ejecución se normalizan al comparar repetibilidad; no forman parte del contrato del agente.")
lines.push("- No hay CI configurada: los quality gates son manuales.")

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
    if (inList && !/^-\s/.test(line)) { out.push("</ul>"); inList = false }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`)
    else if (/^-\s+/.test(line)) {
      if (!inList) { out.push("<ul>"); inList = true }
      out.push(`<li>${inline(line.replace(/^-\s+/, ""))}</li>`)
    } else if (/^_.*_$/.test(line.trim())) out.push(`<p><em>${inline(line.trim().slice(1, -1))}</em></p>`)
    else if (line.trim()) out.push(`<p>${inline(line.trim())}</p>`)
    i++
  }
  if (inList) out.push("</ul>")
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    body { font-family: "Segoe UI", Arial, sans-serif; font-size: 10px; color: #1b1b1b; }
    h1 { font-size: 20pt; } h2 { font-size: 14pt; margin-top: 18pt; } h3 { font-size: 11pt; }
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
    const file = path.join(REPORTS, relative)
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
