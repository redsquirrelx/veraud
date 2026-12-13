#!/usr/bin/env node
/**
 * Genera el informe de UNA suite a partir de tests/integration/<app>/<app>.json:
 *   - tests/integration/<app>/integration-tests-report.md
 *   - tests/integration/<app>/integration-tests-report.pdf (Chromium de Playwright de tests/black-box, sin dependencias nuevas)
 * Uso: node tests/integration/scripts/build-report.mjs --only=<backend|frontend|agent-server>  (--only es obligatorio)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, "..", "..", "..")
const REPORTS = path.join(ROOT, "tests", "integration")
const args = process.argv.slice(2)
const onlyArg = args.find((a) => a.startsWith("--only="))
const ONLY = onlyArg ? onlyArg.slice("--only=".length) : ""
if (!["backend", "frontend", "agent-server"].includes(ONLY)) {
  process.stderr.write("Se requiere --only=<backend|frontend|agent-server> (cada app tiene su propio run.cmd)\n")
  process.exit(2)
}
const APPS = [ONLY]
const APP_DIR = path.join(REPORTS, ONLY)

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

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

// Comando visible portable: quita el prefijo absoluto de la raíz del repo (JSONs antiguos).
function relativizeCommand(cmd) {
  let out = String(cmd)
  for (const prefix of [ROOT + "\\", ROOT + "/", ROOT]) out = out.split(prefix).join("")
  return out.replace(/\\/g, "/")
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
  const catalogCount = reports.reduce(
    (acc, r) => acc + (r.tests ?? []).filter((t) => t.descriptionSource === "catalog").length, 0)
  if (catalogCount > 0) {
    lines.push(`Descripciones catalogadas: ${catalogCount}/${totals.total}`)
    lines.push("")
  }
  lines.push("Una tabla por archivo con estado, test, duración y descripción. Los no-passed incluyen el último mensaje de error en la misma celda.")
  lines.push("")
  const sourceReport = reports[0]
  if (sourceReport) {
    const rawName = String(sourceReport.raw ?? "").split(/[\\/]/).pop() || "resultado-crudo"
    const rawPath = path.join(APP_DIR, rawName)
    let rawCount = null
    if (existsSync(rawPath)) {
      const rawText = readFileSync(rawPath, "utf8")
      rawCount = sourceReport.app === "frontend"
        ? JSON.parse(rawText).numTotalTests
        : (rawText.match(/<testcase\b/g) ?? []).length
    }
    lines.push("### Fuentes de los tests")
    lines.push("")
    lines.push(`- Resultados por test: [${sourceReport.app}.json](./${sourceReport.app}.json) — ${sourceReport.summary.total} tests, generado el ${sourceReport.generatedAt}.`)
    lines.push(`- Captura de terminal: [${sourceReport.app}.log](./${sourceReport.app}.log)`)
    lines.push(`- Resultado crudo del runner: [${rawName}](./${rawName})${rawCount !== null ? ` — ${rawCount} casos` : ""}.`)
    lines.push(`- Captura real de Windows Terminal: [${sourceReport.app}-screenshot.png](./${sourceReport.app}-screenshot.png) · [${sourceReport.app}-metadata.json](./${sourceReport.app}-metadata.json)`)
    if (sourceReport.tolerated) {
      lines.push(`- Tests tolerados preexistentes: ${sourceReport.tolerated.summary.total} tests en ${sourceReport.tolerated.files.join(", ")} (incluidos en el crudo; no cuentan en el resumen).`)
    }
    lines.push("")
  }
  for (const report of reports) {
    lines.push(`### Inventario: ${report.app}`)
    lines.push("")
    const byCategory = new Map()
    for (const test of report.tests) {
      const category = test.category || "(sin categoría)"
      const fullFile = displayFile(test.file)
      const prefix = `tests/integration/${report.app}/`
      const file = fullFile.startsWith(prefix) ? fullFile.slice(prefix.length) : fullFile
      if (!byCategory.has(category)) byCategory.set(category, new Map())
      const byFile = byCategory.get(category)
      if (!byFile.has(file)) byFile.set(file, [])
      byFile.get(file).push(test)
    }
    for (const [category, byFile] of byCategory) {
      const testCount = [...byFile.values()].reduce((acc, arr) => acc + arr.length, 0)
      lines.push(`#### ${category} (${byFile.size} archivos · ${testCount} tests)`)
      lines.push("")
      for (const [file, tests] of byFile) {
        lines.push(`##### ${file}`)
        lines.push("")
        lines.push(table(
          ["estado", "test", "duración (ms)", "descripción"],
          tests.map((test) => {
            const description = test.descriptionSource === "catalog" && test.description
              ? test.description
              : "—"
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
  const file = path.join(APP_DIR, `${app}.json`)
  if (!existsSync(file)) {
    process.stderr.write(`Falta ${file}. Ejecuta primero run-integration-tests.mjs --only=${app}\n`)
    process.exitCode = 1
    continue
  }
  reports.push(JSON.parse(readFileSync(file, "utf8")))
}
for (const r of reports) r.command = relativizeCommand(r.command)

const lines = []
lines.push("# Informe de tests de integración — Veraud")
lines.push("")
lines.push(`Generado: ${new Date().toISOString()}`)
lines.push("")
lines.push(`Ejecución de la suite de integración \`${ONLY}\` desde \`tests/integration/${ONLY}/\`, con el resultado de cada test.`)
lines.push("")

const totals = reports.reduce((acc, r) => {
  acc.total += r.summary.total; acc.passed += r.summary.passed
  acc.failed += r.summary.failed; acc.skipped += r.summary.skipped
  return acc
}, { total: 0, passed: 0, failed: 0, skipped: 0 })
lines.push("## Resultado de la corrida")
lines.push("")
lines.push(`**${totals.total} tests · ${totals.passed} passed (${((totals.passed / totals.total) * 100).toFixed(1)} %) · ${totals.failed} failed · ${totals.skipped} skipped.**`)
lines.push("")
lines.push("Los fallos se detallan por aplicación. Versión imprimible: [integration-tests-report.pdf](./integration-tests-report.pdf). Todos los enlaces de este informe apuntan a archivos de esta misma carpeta.")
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

lines.push("### Captura de la corrida")
lines.push("")
lines.push("Captura final de la corrida ejecutada dentro de `wt.exe` (PrintWindow, sin enfocar la ventana):")
lines.push("")
lines.push(`![Captura de la corrida en Windows Terminal](./${ONLY}-screenshot.png)`)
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
  lines.push(`## Detalle de la suite: ${r.app}`)
  lines.push("")
  const shortCommand = r.command.length > 300 ? `${r.command.slice(0, 300)}… (${r.command.length} caracteres)` : r.command
  lines.push(`Comando: \`${shortCommand}\``)
  lines.push("")
  const rawName = String(r.raw ?? "").split(/[\\/]/).pop() || "resultado-crudo"
  lines.push(`Captura de consola: [${r.app}.log](./${r.app}.log) · Resultado crudo: [${rawName}](./${rawName})`)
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
    for (const t of r.tolerated.tests) lines.push(`- [${t.status}] ${t.name} — ${displayFile(t.file)}${t.description ? ` — ${t.description}` : ""}`)
    if (r.tolerated.summary.failed === 0) lines.push("", "_Todos los tolerados pasan: revisar la lista BACKEND_TOLERATED en run-integration-tests.mjs._")
    lines.push("")
  }
}

appendInventory(lines, reports)

// Sin sección Notas: el contenido de `history/` ya se explica en el paso de Ejecución del flujo.

// Sección inicial: cómo se ejecutaron los tests (flujo run.cmd -> ...), con datos de la corrida.
{
  const r = reports[0]
  if (r) {
    const shortCommand = r.command.length > 300 ? `${r.command.slice(0, 300)}… (${r.command.length} caracteres)` : r.command
    const rawName = String(r.raw ?? "").split(/[\\/]/).pop() || "resultado-crudo"
    const flow = [
      "## Cómo se ejecutaron los tests",
      "",
      `La suite se ejecuta con \`tests/integration/${r.app}/run.cmd\`, que puede lanzarse desde cualquier carpeta:`,
      "",
      `\`${r.app}/run.cmd → runner/bootstrap.ps1 → run-and-report.mjs → run-integration-tests.mjs → ${r.app}.json → build-report.mjs (este informe)\`; en paralelo, \`capture-wt-runs.ps1\` vuelve a correr la suite dentro de Windows Terminal para capturarla.`,
      "",
      `1) **Arranque.** \`runner/bootstrap.ps1\` comprueba que Node (\`v26.12.1\`), uv (\`0.13.5\`) y git (\`2.56.0\`) del sistema sean las versiones fijadas; si alguna difiere, usa la copia portable correspondiente en \`tests/black-box/.runtime/tools/\`. A partir de ahí trabaja desde la raíz del repo.`,
      `2) **Ejecución.** \`run-integration-tests.mjs\` corre el comando \`${shortCommand}\` desde el directorio de la app, con la salida visible en terminal. El resultado queda en tres archivos: \`${r.app}.log\` (salida), \`${rawName}\` (crudo) y \`${r.app}.json\` (un registro por test con estado, duración, error, categoría y descripción catalogada cuando existe). Antes de sobrescribir, la corrida anterior se archiva en \`history/\`.${r.tolerated ? " Los tests de los archivos tolerados se reportan aparte y no cuentan en el resumen." : ""}`,
      `3) **Informe.** \`build-report.mjs\` lee \`${r.app}.json\` y genera este documento en Markdown y PDF (Chromium).`,
      `4) **Captura en Windows Terminal.** \`capture-wt-runs.ps1\` abre una ventana real de \`wt.exe\`, ejecuta allí el mismo comando y, al terminar, captura la ventana con \`PrintWindow\` sin enfocarla ni minimizarla. Guarda \`${r.app}-screenshot.png\` y su \`${r.app}-metadata.json\` (con el código de salida de la captura), y cierra la ventana.`,
      `5) **Verificación y cierre.** Se comprueban enlaces, conteos contra el crudo y limpieza de artefactos. El código de salida del \`run.cmd\` refleja la orquestación; en esta corrida la suite terminó con código ${r.exitCode}.`,
      "",
    ]
    const at = lines.indexOf("## Resultado de la corrida")
    if (at >= 0) lines.splice(at, 0, ...flow)
  }
}

// Índice de secciones con enlaces internos (h2-h5), insertado antes de "Cómo se ejecutaron los tests".
{
  const toc = ["## Índice", ""]
  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.+)$/)
    if (!match || match[1].length < 2) continue
    const indent = "  ".repeat(match[1].length - 2)
    toc.push(`${indent}- [${match[2]}](#${slugify(match[2].replace(/[`*_]/g, ""))})`)
  }
  toc.push("")
  const at = lines.indexOf("## Cómo se ejecutaron los tests")
  if (at >= 0) lines.splice(at, 0, ...toc)
}

const markdown = `${lines.join("\n")}\n`
const mdPath = path.join(APP_DIR, "integration-tests-report.md")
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
      const cls = header.includes("descripción") ? ' class="inventory"' : ""
      out.push(`<table${cls}><thead><tr>` + header.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>")
      for (const row of body) out.push("<tr>" + row.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>")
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
    h1 { font-size: 20pt; } h2 { font-size: 14pt; margin-top: 18pt; break-before: page; }
    h2#indice { break-before: auto; } h3 { font-size: 11pt; }
    h4 { font-size: 10.5pt; margin-top: 12pt; } h5 { font-size: 9.5pt; } h6 { font-size: 9pt; }
    ul { margin: 4pt 0; } li { margin: 1px 0; line-height: 1.35; }
    table { border-collapse: collapse; width: 100%; margin: 8pt 0 14pt; font-size: 8.5px; }
    th { background: #eaeaea; text-align: left; }
    th, td { border: 1px solid #bbb; padding: 3px 5px; vertical-align: top; word-break: break-word; }
    code { font-family: Consolas, monospace; font-size: 8px; }
    a { color: #1d5fa8; }
    tr { break-inside: avoid; }
    table.inventory { table-layout: fixed; }
    table.inventory th:nth-child(1), table.inventory td:nth-child(1) { width: 8%; }
    table.inventory th:nth-child(2), table.inventory td:nth-child(2) { width: 34%; }
    table.inventory th:nth-child(3), table.inventory td:nth-child(3) { width: 8%; }
    table.inventory th:nth-child(4), table.inventory td:nth-child(4) { width: 50%; }
  </style></head><body>${out.join("\n")}</body></html>`
}

const entry = path.join(ROOT, "tests", "black-box", "node_modules", "@playwright", "test", "index.mjs")
if (!existsSync(entry)) {
  process.stderr.write(`No se encontró Playwright en ${entry}\n`)
  process.exitCode = 1
} else {
  let html = markdownToHtml(markdown)
  html = html.replace(/src="(\.\/[^"]+\.png)"/g, (_match, relative) => {
    const file = path.join(APP_DIR, relative)
    if (!existsSync(file)) return 'src=""'
    return `src="data:image/png;base64,${readFileSync(file).toString("base64")}"`
  })
  const { chromium } = await import(pathToFileURL(entry).href)
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: "load" })
  const pdfPath = path.join(APP_DIR, "integration-tests-report.pdf")
  await page.pdf({ path: pdfPath, format: "A4", printBackground: true, margin: { top: "12mm", bottom: "12mm", left: "10mm", right: "10mm" } })
  await browser.close()
  console.log(`PDF: ${path.relative(ROOT, pdfPath).replace(/\\/g, "/")}`)
}
