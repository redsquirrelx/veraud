#!/usr/bin/env node
/**
 * Genera el informe de tests de integración a partir de tests/integration/<app>.json:
 *   - integration-tests-report.md
 *   - integration-tests-report.pdf (Chromium de Playwright de tests/black-box, sin dependencias nuevas)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, "..", "..", "..")
const REPORTS = path.join(ROOT, "tests", "integration")
const APPS = ["backend", "frontend", "agent-server"]

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function stripAnsi(value) {
  return String(value).replace(/\u001B\[[0-?]*[ -/]*[@-~]/g, "")
}

const manifestPath = path.join(REPORTS, "categories.json")
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { files: [] }
const targetByOriginal = new Map()
for (const item of manifest.files ?? []) {
  targetByOriginal.set(String(item.original ?? "").replace(/\\/g, "/"), String(item.target ?? "").replace(/\\/g, "/"))
}

function displayFile(rawFile) {
  const value = String(rawFile ?? "").replace(/\\/g, "/")
  if (!value) return "(sin archivo)"
  const marker = "/tests/integration/"
  const index = value.indexOf(marker)
  if (index >= 0) return `tests/integration/${value.slice(index + marker.length)}`
  return targetByOriginal.get(value.replace(/^\.\//, "")) ?? value
}

function appendInventory(lines, reports) {
  lines.push("## Inventario de tests")
  lines.push("")
  lines.push(`Fecha: ${reports[0]?.generatedAt ?? new Date().toISOString()}`)
  lines.push("")
  lines.push(`Resultados: \`{passed: ${totals.passed}, failed: ${totals.failed}, skipped: ${totals.skipped}, total: ${totals.total}}\``)
  lines.push("")
  lines.push("Un test por línea, agrupado por aplicación y archivo. Los no-passed incluyen el último mensaje de error.")
  lines.push("")
  for (const report of reports) {
    lines.push(`### ${report.app}`)
    lines.push("")
    const byFile = new Map()
    for (const test of report.tests) {
      const file = displayFile(test.file)
      if (!byFile.has(file)) byFile.set(file, [])
      byFile.get(file).push(test)
    }
    for (const [file, tests] of byFile) {
      lines.push(`#### ${file}`)
      lines.push("")
      for (const test of tests) {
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
  }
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

const reports = []
for (const app of APPS) {
  const file = path.join(REPORTS, `${app}.json`)
  if (!existsSync(file)) {
    process.stderr.write(`Falta ${file}. Ejecuta primero run-integration-tests.mjs\n`)
    process.exitCode = 1
    continue
  }
  reports.push(JSON.parse(readFileSync(file, "utf8")))
}

const lines = []
lines.push("# Informe de tests de integración — Veraud")
lines.push("")
lines.push(`Generado: ${new Date().toISOString()}`)
lines.push("")
lines.push("Ejecución de todas las suites de integración desde `tests/integration/`, con el resultado de cada test.")
lines.push("")

const totals = reports.reduce((acc, r) => {
  acc.total += r.summary.total; acc.passed += r.summary.passed
  acc.failed += r.summary.failed; acc.skipped += r.summary.skipped
  return acc
}, { total: 0, passed: 0, failed: 0, skipped: 0 })
lines.push("## Resultado final")
lines.push("")
lines.push(`**${totals.total} tests · ${totals.passed} passed (${((totals.passed / totals.total) * 100).toFixed(1)} %) · ${totals.failed} failed · ${totals.skipped} skipped.**`)
lines.push("")
lines.push("Los fallos se detallan por aplicación. Versión imprimible: [integration-tests-report.pdf](./integration-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.")
lines.push("")

lines.push("## Resumen por aplicación")
lines.push("")
lines.push(table(
  ["app", "total", "passed", "failed", "skipped", "duración (s)", "log", "json"],
  reports.map((r) => [
    r.app, r.summary.total, r.summary.passed, r.summary.failed, r.summary.skipped,
    ((r.durationMs ?? 0) / 1000).toFixed(1),
    `[${r.app}.log](./${r.app}.log)`,
    `[${r.app}.json](./${r.app}.json)`,
  ]),
))
lines.push("")

lines.push("## Capturas reales de Windows Terminal")
lines.push("")
lines.push("Captura final de cada corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):")
lines.push("")
lines.push("![Resumen de las corridas](./summary-all.png)")
lines.push("")
lines.push(table(
  ["app", "captura final", "metadatos"],
  APPS.map((app) => [
    app,
    `[${app}-screenshot.png](./${app}-screenshot.png)`,
    `[${app}-metadata.json](./${app}-metadata.json)`,
  ]),
))
lines.push("")

for (const r of reports) {
  lines.push(`## ${r.app}`)
  lines.push("")
  const shortCommand = r.command.length > 300 ? `${r.command.slice(0, 300)}… (${r.command.length} caracteres)` : r.command
  lines.push(`Comando: \`${shortCommand}\``)
  lines.push("")
  const rawName = String(r.raw ?? "").split(/[\\/]/).pop() || "resultado-crudo"
  lines.push(`Captura de consola: [${r.app}.log](./${r.app}.log) · Resultado crudo: [${rawName}](./${rawName})`)
  lines.push("")
  lines.push(`Captura real de WT: ![${r.app}](./${r.app}-screenshot.png)`)
  lines.push("")

  const byCategory = new Map()
  for (const t of r.tests) {
    const key = t.category || "(sin categoría)"
    if (!byCategory.has(key)) byCategory.set(key, { total: 0, passed: 0, failed: 0, skipped: 0 })
    const entry = byCategory.get(key)
    entry.total++
    entry[t.status] = (entry[t.status] ?? 0) + 1
  }
  lines.push("### Por categoría")
  lines.push("")
  lines.push(table(
    ["categoría", "total", "passed", "failed", "skipped"],
    [...byCategory.entries()].sort((a, b) => a[0].localeCompare(b[0]))
      .map(([category, s]) => [category, s.total, s.passed, s.failed, s.skipped]),
  ))
  lines.push("")

  const failed = r.tests.filter((t) => t.status === "failed")
  lines.push(`### Fallos: ${failed.length}`)
  lines.push("")
  if (failed.length === 0) lines.push("Sin fallos.")
  else {
    lines.push(table(
      ["test", "categoría", "duración (ms)", "error"],
      failed.slice(0, 80).map((t) => [
        t.name,
        t.category,
        t.durationMs,
        stripAnsi((t.error ?? "").split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? "").slice(0, 220) || "sin mensaje",
      ]),
    ))
    if (failed.length > 80) lines.push("", `_Se muestran 80 de ${failed.length} fallos; el resto está en ${r.raw}._`)
  }
  lines.push("")
  if (r.tolerated) {
    lines.push(`### Tolerados preexistentes: ${r.tolerated.summary.failed} fallidos de ${r.tolerated.summary.total} tests (no cuentan en el resumen)`)
    lines.push("")
    for (const t of r.tolerated.tests) lines.push(`- [${t.status}] ${t.name} — ${displayFile(t.file)}`)
    if (r.tolerated.summary.failed === 0) lines.push("", "_Todos los tolerados pasan: revisar la lista BACKEND_TOLERATED en run-integration-tests.mjs._")
    lines.push("")
  }
}

appendInventory(lines, reports)

lines.push("## Notas")
lines.push("")
lines.push("- `history/` guarda los resúmenes de las últimas corridas y sus logs comprimidos.")

const markdown = `${lines.join("\n")}\n`
const mdPath = path.join(REPORTS, "integration-tests-report.md")
writeFileSync(mdPath, markdown, "utf8")
console.log(`Markdown: ${path.relative(ROOT, mdPath).replace(/\\/g, "/")}`)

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
      const header = cells[0]
      const body = cells.slice(2)
      out.push("<table><thead><tr>" + header.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>")
      for (const row of body) out.push("<tr>" + row.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>")
      out.push("</tbody></table>")
      continue
    }
    if (inList && !/^-\s/.test(line)) { out.push("</ul>"); inList = false }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`)
    } else if (/^-\s+/.test(line)) {
      if (!inList) { out.push("<ul>"); inList = true }
      out.push(`<li>${inline(line.replace(/^-\s+/, ""))}</li>`)
    } else if (/^_.*_$/.test(line.trim())) {
      out.push(`<p><em>${inline(line.trim().slice(1, -1))}</em></p>`)
    } else if (line.trim()) {
      out.push(`<p>${inline(line.trim())}</p>`)
    }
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

const entry = path.join(ROOT, "tests", "black-box", "node_modules", "@playwright", "test", "index.mjs")
if (!existsSync(entry)) {
  process.stderr.write(`No se encontró Playwright en ${entry}\n`)
  process.exitCode = 1
} else {
  let html = markdownToHtml(markdown)
  html = html.replace(/src="(\.\/[^"]+\.png)"/g, (_match, relative) => {
    const file = path.join(REPORTS, relative)
    if (!existsSync(file)) return 'src=""'
    return `src="data:image/png;base64,${readFileSync(file).toString("base64")}"`
  })
  const { chromium } = await import(pathToFileURL(entry).href)
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: "load" })
  const pdfPath = path.join(REPORTS, "integration-tests-report.pdf")
  await page.pdf({ path: pdfPath, format: "A4", printBackground: true, margin: { top: "12mm", bottom: "12mm", left: "10mm", right: "10mm" } })
  await browser.close()
  console.log(`PDF: ${path.relative(ROOT, pdfPath).replace(/\\/g, "/")}`)
}
