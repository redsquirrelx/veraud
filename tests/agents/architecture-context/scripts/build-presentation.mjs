#!/usr/bin/env node
/**
 * Documento de presentación OPCIONAL (PDF) de la suite architecture-context.
 *
 * No es un artefacto de las pruebas: parte del informe estructurado
 * (artifacts/agent-tests-report.md) y de las capturas opcionales (captures/),
 * y escribe reports.pdf junto al README.
 *
 * Usa un navegador Chromium del sistema (Chrome, Edge o Chromium) en modo
 * headless para imprimir el HTML a PDF; no depende de Playwright.
 *
 * Uso:
 *   node tests/agents/architecture-context/scripts/build-presentation.mjs
 */
import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SUITE = path.resolve(HERE, "..")
const ROOT = path.resolve(SUITE, "..", "..", "..")
const ARTIFACTS = path.join(SUITE, "artifacts")
const MD_PATH = path.join(ARTIFACTS, "agent-tests-report.md")
const CAPTURES_DIR = path.join(SUITE, "captures")
const PDF_PATH = path.join(SUITE, "reports.pdf")

if (!existsSync(MD_PATH)) {
  process.stderr.write(`Falta ${MD_PATH}: ejecutá primero scripts/build-report.mjs\n`)
  process.exit(1)
}

const markdown = readFileSync(MD_PATH, "utf8")
const captures = existsSync(CAPTURES_DIR)
  ? readdirSync(CAPTURES_DIR).filter((file) => file.endsWith(".png")).sort()
  : []

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" style="max-width:100%">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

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
      const cells = block.map((row) => row.split("|").slice(1, -1).map((cell) => cell.trim()))
      out.push("<table><thead><tr>" + cells[0].map((cell) => `<th>${inline(cell)}</th>`).join("") + "</tr></thead><tbody>")
      for (const row of cells.slice(2)) out.push("<tr>" + row.map((cell) => `<td>${inline(cell)}</td>`).join("") + "</tr>")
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
      const level = Math.floor(listItem[1].length / 2)
      const style = level > 0 ? ` style="margin-left:${level * 16}px"` : ""
      out.push(`<li${style}>${inline(listItem[2])}</li>`)
    } else if (/^_.*_$/.test(line.trim())) out.push(`<p><em>${inline(line.trim().slice(1, -1))}</em></p>`)
    else if (line.trim()) out.push(`<p>${inline(line.trim())}</p>`)
    i++
  }
  if (inList) out.push("</ul>")
  return out.join("\n")
}

function capturesHtml(files) {
  if (!files.length) return ""
  const figures = files.map((file) => {
    const caption = escapeHtml(file.replace(/\.png$/i, ""))
    const data = readFileSync(path.join(CAPTURES_DIR, file)).toString("base64")
    return `<figure><img src="data:image/png;base64,${data}" alt="${caption}"><figcaption>${caption}</figcaption></figure>`
  }).join("\n")
  return `<h2 id="capturas">Capturas</h2>\n${figures}`
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.EDGE_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google/Chrome/Application/chrome.exe"),
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
  ].filter(Boolean)
  for (const candidate of candidates) if (existsSync(candidate)) return candidate
  for (const name of ["chrome", "msedge", "chromium", "google-chrome"]) {
    const probe = spawnSync(name, ["--version"], { encoding: "utf8" })
    if (!probe.error && probe.status === 0) return name
  }
  return null
}

const browser = findBrowser()
if (!browser) {
  process.stderr.write("No se encontró Chrome, Edge ni Chromium para generar el PDF\n")
  process.exit(1)
}

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  body { font-family: "Segoe UI", Arial, sans-serif; font-size: 10px; color: #1b1b1b; }
  h1 { font-size: 20pt; } h2 { font-size: 14pt; margin-top: 18pt; } h3 { font-size: 11pt; }
  ul { margin: 4pt 0; } li { margin: 1px 0; line-height: 1.35; }
  table { border-collapse: collapse; width: 100%; margin: 8pt 0 14pt; font-size: 8.5px; }
  th { background: #eaeaea; text-align: left; }
  th, td { border: 1px solid #bbb; padding: 3px 5px; vertical-align: top; word-break: break-word; }
  code { font-family: Consolas, monospace; font-size: 8px; }
  a { color: #1d5fa8; }
  tr { break-inside: avoid; }
  figure { margin: 10pt 0 16pt; break-inside: avoid; }
  figure img { max-width: 100%; border: 1px solid #ccc; }
  figcaption { font-size: 8pt; color: #555; margin-top: 3pt; }
</style></head><body>
${markdownToHtml(markdown)}
${capturesHtml(captures)}
</body></html>`

const work = mkdtempSync(path.join(os.tmpdir(), "architecture-context-presentation-"))
const htmlPath = path.join(work, "presentation.html")
writeFileSync(htmlPath, html, "utf8")
const printed = spawnSync(
  browser,
  [
    "--headless=new",
    "--disable-gpu",
    `--user-data-dir=${path.join(work, "profile")}`,
    "--no-pdf-header-footer",
    "--print-to-pdf-no-header",
    `--print-to-pdf=${PDF_PATH}`,
    pathToFileURL(htmlPath).href,
  ],
  { encoding: "utf8" },
)
rmSync(work, { recursive: true, force: true })
if (!existsSync(PDF_PATH)) {
  process.stderr.write(`No se pudo generar el PDF con ${browser}\n${printed.stderr ?? ""}`)
  process.exit(1)
}
console.log(`PDF: ${path.relative(ROOT, PDF_PATH).replace(/\\/g, "/")}`)
