import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs"
import { dirname, isAbsolute, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"
import { marked } from "marked"

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, "..", "..")
const sourcePath = join(repoRoot, "docs", "data-dictionary.md")
const outputArg = process.argv.find((arg) => arg.startsWith("--output="))?.split("=").slice(1).join("=")
const outputPath = outputArg
  ? (isAbsolute(outputArg) ? outputArg : resolve(repoRoot, outputArg))
  : join(repoRoot, "docs", "data-dictionary.pdf")

if (!existsSync(sourcePath)) throw new Error(`Fuente no encontrada: ${sourcePath}`)

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function stripInlineMarkdown(value) {
  return String(value)
    .replace(/<[^>]+>/g, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
}

function slugify(value) {
  return stripInlineMarkdown(value)
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
}

function collectHeadings(markdown) {
  const headings = []
  let inFence = false
  for (const line of markdown.split(/\r?\n/)) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const match = line.match(/^##\s+(.+?)\s*$/)
    if (match) headings.push(match[1])
  }
  return headings
}

function stripFirstHeading(markdown) {
  return markdown.replace(/^#\s+.*(?:\r?\n)+/, "")
}

function stripIndexSection(markdown) {
  return markdown.replace(/^##\s+Índice\s*$[\s\S]*?(?=^##\s+)/m, "")
}

const source = readFileSync(sourcePath, "utf8")
const bodyMarkdown = stripIndexSection(stripFirstHeading(source))
const headings = collectHeadings(bodyMarkdown)

const renderer = new marked.Renderer()
renderer.heading = (text, level, raw) => {
  const id = slugify(raw ?? text)
  return `<h${level} id="${escapeHtml(id)}">${text}</h${level}>\n`
}
renderer.link = (href, title, text) => {
  const titleAttr = title ? ` title="${escapeHtml(title)}"` : ""
  return `<a href="${escapeHtml(href)}"${titleAttr}>${text}</a>`
}

const body = marked.parse(bodyMarkdown, { renderer, mangle: false, headerIds: false })
const toc = headings.map((heading, index) => `<li><a href="#${escapeHtml(slugify(heading))}"><span class="toc-number">${String(index + 1).padStart(2, "0")}</span>${heading}</a></li>`).join("\n")

const css = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html { font-size: 10pt; }
  body {
    margin: 0;
    color: #17212b;
    background: #fff;
    font-family: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    line-height: 1.45;
  }
  h1, h2, h3 { color: #12304a; line-height: 1.2; page-break-after: avoid; }
  h2 {
    break-before: page;
    font-size: 17pt;
    margin: 0 0 9pt;
    padding-bottom: 5pt;
    border-bottom: 2px solid #2a6f97;
  }
  h2:first-of-type { break-before: auto; }
  h3 { font-size: 12pt; margin: 14pt 0 6pt; }
  p { margin: 0 0 7pt; orphans: 3; widows: 3; }
  ul, ol { margin: 0 0 8pt 18pt; padding: 0; }
  li { margin: 2pt 0; }
  blockquote {
    margin: 8pt 0;
    padding: 7pt 10pt;
    border-left: 4px solid #2a6f97;
    background: #eef6fb;
    color: #21435c;
    page-break-inside: avoid;
  }
  blockquote p:last-child { margin-bottom: 0; }
  code {
    font-family: "Cascadia Mono", Consolas, "Liberation Mono", monospace;
    font-size: 0.86em;
    background: #f1f4f7;
    border-radius: 3px;
    padding: 1px 3px;
  }
  pre {
    background: #f6f8fa;
    border: 1px solid #d8dee4;
    border-radius: 6px;
    padding: 8pt 10pt;
    white-space: pre-wrap;
    page-break-inside: avoid;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 8pt 0 12pt;
    font-size: 7.4pt;
    line-height: 1.3;
  }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  th, td {
    border: 1px solid #cfd8df;
    padding: 3pt 4pt;
    vertical-align: top;
    text-align: left;
    overflow-wrap: anywhere;
  }
  th { background: #e8eef3; color: #12304a; font-weight: 600; }
  tbody tr:nth-child(even) { background: #f8fafb; }
  td:nth-child(1), td:nth-child(2), td:nth-child(7) {
    font-family: "Cascadia Mono", Consolas, "Liberation Mono", monospace;
    font-size: 6.9pt;
  }
  a { color: #1d5f87; text-decoration: none; }
  .cover {
    min-height: 178mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
    page-break-after: always;
    padding: 8mm 14mm;
  }
  .cover-kicker { margin: 0 0 8pt; color: #2a6f97; font-size: 13pt; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; }
  .cover h1 { border: 0; font-size: 38pt; margin: 0 0 8pt; padding: 0; }
  .cover-subtitle { font-size: 17pt; color: #34556d; margin: 0 0 12pt; }
  .cover-description { max-width: 190mm; font-size: 11pt; color: #526473; }
  .cover-meta { display: grid; grid-template-columns: 30mm 1fr; gap: 4pt 8pt; margin-top: 20pt; font-size: 9.5pt; }
  .cover-meta dt { color: #526473; font-weight: 600; }
  .cover-meta dd { margin: 0; }
  .toc-page { page-break-after: always; }
  .toc-page h1 { font-size: 24pt; margin: 0 0 14pt; border-bottom: 2px solid #2a6f97; padding-bottom: 6pt; }
  .toc { columns: 2; column-gap: 18mm; padding-left: 0; list-style: none; margin: 0; }
  .toc li { break-inside: avoid; margin: 0 0 7pt; }
  .toc a { display: flex; gap: 8pt; align-items: baseline; font-size: 10.5pt; }
  .toc-number { display: inline-block; min-width: 15pt; color: #7a8a96; font-family: "Cascadia Mono", Consolas, monospace; font-size: 8pt; }
`

const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Diccionario de datos · Veraud</title>
  <style>${css}</style>
</head>
<body>
  <section class="cover">
    <p class="cover-kicker">Veraud</p>
    <h1>Diccionario de datos</h1>
    <p class="cover-subtitle">Esquema Prisma · SQLite</p>
    <p class="cover-description">Tablas, columnas, restricciones, índices y relaciones de la base de datos de Veraud.</p>
    <dl class="cover-meta">
      <dt>Fuente</dt><dd>docs/data-dictionary.md</dd>
      <dt>Generador</dt><dd>scripts/export-data-dictionary.mjs</dd>
      <dt>Motor</dt><dd>SQLite</dd>
      <dt>Idioma</dt><dd>Español</dd>
      <dt>Generado</dt><dd>${new Date().toISOString().slice(0, 10)}</dd>
    </dl>
  </section>
  <section class="toc-page">
    <h1>Contenido</h1>
    <ol class="toc">${toc}</ol>
  </section>
  <main>${body}</main>
</body>
</html>`

function validateInternalLinks(document, label) {
  const ids = [...document.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))]
  const anchors = [...document.matchAll(/href="#([^"]+)"/g)].map((match) => match[1])
  const missing = [...new Set(anchors.filter((anchor) => !ids.includes(anchor)))]
  if (duplicates.length) throw new Error(`${label}: IDs duplicados: ${duplicates.join(", ")}`)
  if (missing.length) throw new Error(`${label}: anclas sin destino: ${missing.join(", ")}`)
  console.log(`${label}: ${ids.length} IDs, ${anchors.length} enlaces internos válidos`)
}

validateInternalLinks(html, "data-dictionary")
mkdirSync(dirname(outputPath), { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: "load" })
  await page.emulateMedia({ media: "print" })
  await page.pdf({
    path: outputPath,
    format: "A4",
    landscape: true,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="font:8px 'Segoe UI',sans-serif;color:#7a8a96;width:100%;padding:0 12mm;">Diccionario de datos · Veraud</div>`,
    footerTemplate: `<div style="font:8px 'Segoe UI',sans-serif;color:#7a8a96;width:100%;padding:0 12mm;text-align:center;">Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>`,
    margin: { top: "16mm", right: "12mm", bottom: "16mm", left: "12mm" },
  })
} finally {
  await browser.close()
}

console.log(`PDF generado: ${outputPath}`)
console.log(`${headings.length} secciones, ${(statSync(outputPath).size / 1024).toFixed(1)} KiB`)
