import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, extname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"
import { marked } from "marked"
import {
  buildDocxBuffer,
  closeRasterizer,
  coverChildren,
  createBookmarkRegistry,
  imageSize,
  noticeParagraph,
  partTitleParagraph,
  prepareBookmarks,
  rasterizeSvg,
  tocChildren,
  tokensToChildren,
} from "./docx.mjs"

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, "..", "..")
const outputDir = join(repoRoot, "manual")

const formatArg = process.argv.find((arg) => arg.startsWith("--format="))?.split("=")[1] ?? "all"
const validFormats = new Set(["md", "pdf", "docx", "all"])
if (!validFormats.has(formatArg)) throw new Error(`Formato inválido: ${formatArg}. Usa md, pdf, docx o all.`)

const documents = [
  {
    id: "manual-usuario",
    source: join(repoRoot, "manual", "fuentes", "usuario.md"),
    title: "Manual de usuario",
    subtitle: "Uso de la aplicación Veraud",
    description: "Guía funcional de la interfaz: proyectos, análisis, auditorías, resultados y verificación.",
  },
  {
    id: "manual-instalacion",
    source: join(repoRoot, "manual", "fuentes", "instalacion.md"),
    title: "Manual de instalación reproducible y operación local",
    subtitle: "Guía paso a paso para instalar y arrancar Veraud",
    description: "Instalación en Windows, comprobación de la puesta en marcha, primer uso y solución de problemas frecuentes.",
  },
]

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

function mimeType(path) {
  switch (extname(path).toLowerCase()) {
    case ".png": return "image/png"
    case ".jpg":
    case ".jpeg": return "image/jpeg"
    case ".gif": return "image/gif"
    case ".webp": return "image/webp"
    case ".svg": return "image/svg+xml"
    default: throw new Error(`Extensión de imagen no soportada: ${path}`)
  }
}

function resolveImagePath(href, baseDir) {
  const clean = href.split("#")[0].split("?")[0]
  const path = clean.startsWith("/")
    ? join(repoRoot, "frontend", "public", clean.replace(/^\/+/, ""))
    : resolve(baseDir, clean)
  if (!existsSync(path)) throw new Error(`Imagen no encontrada: ${href} (resuelta como ${path})`)
  return path
}

function resolveImage(href, baseDir) {
  if (/^(https?:|data:)/i.test(href)) return href
  const path = resolveImagePath(href, baseDir)
  return `data:${mimeType(path)};base64,${readFileSync(path).toString("base64")}`
}

async function loadImageForDocx(href, baseDir) {
  if (/^(https?:|data:)/i.test(href)) throw new Error(`Imagen externa no soportada en DOCX: ${href}`)
  const path = resolveImagePath(href, baseDir)
  const ext = extname(path).toLowerCase()
  if (ext === ".svg") return rasterizeSvg(path)
  const type = { ".png": "png", ".jpg": "jpg", ".jpeg": "jpg", ".gif": "gif" }[ext]
  if (!type) throw new Error(`Extensión de imagen no soportada en DOCX: ${path}`)
  const data = readFileSync(path)
  return { data, type, ...imageSize(data, type) }
}

function makeRenderer(prefix, baseDir) {
  const renderer = new marked.Renderer()

  renderer.heading = (text, level, raw) => {
    const id = `${prefix}-${slugify(raw ?? text)}`
    return `<h${level} id="${escapeHtml(id)}">${text}</h${level}>\n`
  }

  renderer.image = (href, title, text) => {
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : ""
    return `<img src="${resolveImage(href, baseDir)}" alt="${escapeHtml(text ?? "")}"${titleAttr}>`
  }

  renderer.link = (href, title, text) => {
    const target = href.startsWith("#") ? `#${prefix}-${href.slice(1)}` : href
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : ""
    const external = /^https?:/i.test(target) ? ' target="_blank" rel="noopener noreferrer"' : ""
    return `<a href="${escapeHtml(target)}"${titleAttr}${external}>${text}</a>`
  }

  return renderer
}

function figureCaptions(html) {
  return html.replace(
    /<p>(<img [^>]+>)<\/p>\s*<p><em>(.*?)<\/em><\/p>/gs,
    "<figure>$1<figcaption>$2</figcaption></figure>",
  )
}

function stripFirstHeading(markdown) {
  return markdown.replace(/^#\s+.*(?:\r?\n)+/, "")
}

function sourceMarkdown(doc) {
  return stripFirstHeading(readFileSync(doc.source, "utf8"))
}

function renderBody(doc, prefix) {
  const markdown = sourceMarkdown(doc)
  const renderer = makeRenderer(prefix, dirname(doc.source))
  const html = marked.parse(markdown, { renderer, mangle: false, headerIds: false })
  return figureCaptions(html)
}

function docxContext(doc, registry, numbering) {
  return {
    prefix: doc.id,
    registry,
    numbering,
    listCounter: 0,
    loadImage: (href) => loadImageForDocx(href, dirname(doc.source)),
  }
}

async function writeDocx(path, { title, headerText, children, numbering }) {
  const buffer = await buildDocxBuffer({ title, headerText, children, numbering })
  writeFileSync(path, buffer)
  console.log(`Generado: ${path}`)
}

function cover(doc, className = "cover") {
  return `<section class="${className}">
    <p class="cover-kicker">Veraud</p>
    <h1>${escapeHtml(doc.title)}</h1>
    <p class="cover-subtitle">${escapeHtml(doc.subtitle)}</p>
    <p class="cover-description">${escapeHtml(doc.description)}</p>
    <dl class="cover-meta">
      <dt>Documento</dt><dd>${escapeHtml(doc.title)}</dd>
      <dt>Idioma</dt><dd>Español</dd>
      <dt>Generado</dt><dd>${new Date().toISOString().slice(0, 10)}</dd>
    </dl>
  </section>`
}

const css = readFileSync(join(repoRoot, "manual", "estilos", "manual.css"), "utf8")

function pageHtml({ title, body }) {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>${css}</style>
</head>
<body>${body}</body>
</html>`
}

function validateInternalLinks(html, label) {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))]
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1])
  const missing = [...new Set(anchors.filter((anchor) => !ids.includes(anchor)))]
  if (duplicates.length) throw new Error(`${label}: IDs duplicados: ${duplicates.join(", ")}`)
  if (missing.length) throw new Error(`${label}: anclas sin destino: ${missing.join(", ")}`)
  console.log(`${label}: ${ids.length} IDs, ${anchors.length} enlaces internos válidos`)
}

async function pdf(html, path, title) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: "load" })
    await page.emulateMedia({ media: "print" })
    await page.pdf({
      path,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: `<div style="font:8px 'Segoe UI',sans-serif;color:#7a8a96;width:100%;padding:0 16mm;">${escapeHtml(title)}</div>`,
      footerTemplate: `<div style="font:8px 'Segoe UI',sans-serif;color:#7a8a96;width:100%;padding:0 16mm;text-align:center;">Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>`,
      margin: { top: "18mm", right: "16mm", bottom: "18mm", left: "16mm" },
    })
  } finally {
    await browser.close()
  }
}

function validateHelpImages() {
  const locales = ["es", "en"]
  const summary = []
  for (const locale of locales) {
    const path = join(repoRoot, "frontend", "src", "shared", "i18n", "locales", locale, "help.json")
    const data = JSON.parse(readFileSync(path, "utf8"))
    const images = (data.sections ?? []).flatMap((section) => section.images ?? [])
    for (const image of images) {
      if (!image.src?.startsWith("/manual/")) throw new Error(`Ruta de imagen inesperada en ${locale}: ${image.src}`)
      const file = join(repoRoot, "frontend", "public", image.src.replace(/^\/+/, ""))
      if (!existsSync(file)) throw new Error(`Imagen de la ayuda ${locale} no encontrada: ${image.src}`)
    }
    summary.push(`${locale}: ${data.sections?.length ?? 0} secciones, ${images.length} imágenes`)
  }
  return summary
}

function validateDocumentImages(doc) {
  const markdown = readFileSync(doc.source, "utf8")
  const matches = [...markdown.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)]
  for (const [, href] of matches) resolveImage(href, dirname(doc.source))
  return matches.length
}

function combinedStructure(rendered) {
  // Reading order in the combined manual: install first, then use the app.
  // The separate documents keep their own order and internal links.
  const byId = new Map(rendered.map((entry) => [entry.doc.id, entry]))
  const ordered = [byId.get("manual-instalacion"), byId.get("manual-usuario")].filter(Boolean)
  const sectionLinks = (entry) => [...readFileSync(entry.doc.source, "utf8").matchAll(/^##\s+(.+)$/gm)]
    .map((match) => stripInlineMarkdown(match[1].trim()))
    .filter((title) => slugify(title) !== "índice")
    .map((title) => ({ title, id: `${entry.doc.id}-${slugify(title)}` }))
  const tocEntries = ordered.map((entry, index) => ({
    partId: `parte-${index + 1}`,
    title: `Parte ${index + 1}. ${entry.doc.title}`,
    sections: sectionLinks(entry),
  }))
  return { ordered, tocEntries }
}

async function main() {
  mkdirSync(outputDir, { recursive: true })
  const helpSummary = validateHelpImages()
  console.log(`Ayuda embebida válida: ${helpSummary.join(" · ")}`)

  for (const doc of documents) {
    if (!existsSync(doc.source)) throw new Error(`Fuente no encontrada: ${doc.source}`)
    const imageCount = validateDocumentImages(doc)
    console.log(`${doc.id}: ${imageCount} imágenes resueltas`)
  }

  if (formatArg === "md") {
    console.log("Markdown validado. No se generó PDF (--format=md).")
    return
  }

  const rendered = []
  for (const doc of documents) {
    const markdown = sourceMarkdown(doc)
    const body = renderBody(doc, doc.id)
    const html = pageHtml({ title: doc.title, body: `${cover(doc)}<main class="doc-body">${body}</main>` })
    validateInternalLinks(html, doc.id)
    if (formatArg === "pdf" || formatArg === "all") {
      const pdfPath = join(outputDir, `${doc.id}.pdf`)
      await pdf(html, pdfPath, doc.title)
      console.log(`Generado: ${pdfPath}`)
    }
    if (formatArg === "docx") {
      const registry = createBookmarkRegistry()
      const numbering = []
      const tokens = marked.lexer(markdown)
      prepareBookmarks(tokens, doc.id, registry)
      const children = [...coverChildren(doc), ...(await tokensToChildren(tokens, docxContext(doc, registry, numbering)))]
      await writeDocx(join(outputDir, `${doc.id}.docx`), { title: doc.title, headerText: doc.title, children, numbering })
    }
    rendered.push({ doc, body, markdown })
  }

  if (formatArg === "all") {
    const combinedTitle = "Manual completo de Veraud"
    const combinedCover = {
      title: combinedTitle,
      subtitle: "Manual de instalación y manual de usuario",
      description: "Documento consolidado con índice navegable: instala Veraud (Parte 1) y aprende a usarlo (Parte 2).",
    }
    const { ordered, tocEntries } = combinedStructure(rendered)
    const toc = tocEntries.map((entry) => `
      <h3><a href="#${entry.partId}">${escapeHtml(entry.title)}</a></h3>
      <ul>${entry.sections.map((section) => `<li><a href="#${section.id}">${escapeHtml(section.title)}</a></li>`).join("")}</ul>
    `).join("\n")
    const tocHtml = `<section class="combined-toc"><h2>Contenido</h2>${toc}</section>`
    const parts = ordered.map(({ doc, body }, index) => {
      const bridgeAfter = index === 0
        ? `<p class="part-nav">Siguiente paso → <a href="#manual-usuario-1-cómo-empezar">Manual de usuario: Cómo empezar</a></p>`
        : ""
      const bridgeBefore = index === 1
        ? `<p class="part-nav">¿Acabas de instalar Veraud? Vuelve a la <a href="#parte-1">Parte 1 · Manual de instalación</a>, sección <a href="#manual-instalacion-5-primer-uso">5. Primer uso</a>.</p>`
        : ""
      return `
      <h1 class="part-title" id="parte-${index + 1}">Parte ${index + 1}. ${escapeHtml(doc.title)}</h1>
      ${bridgeBefore}${body}${bridgeAfter}
    `
    }).join("\n")
    const html = pageHtml({ title: combinedTitle, body: `${cover(combinedCover)}<main class="doc-body">${tocHtml}${parts}</main>` })
    validateInternalLinks(html, "manual-veraud-completo")
    const pdfPath = join(outputDir, "manual-veraud-completo.pdf")
    await pdf(html, pdfPath, combinedTitle)
    console.log(`Generado: ${pdfPath}`)
  }

  if (formatArg === "docx") {
    const combinedTitle = "Manual completo de Veraud"
    const combinedCover = {
      title: combinedTitle,
      subtitle: "Manual de instalación y manual de usuario",
      description: "Documento consolidado con índice navegable: instala Veraud (Parte 1) y aprende a usarlo (Parte 2).",
    }
    const { ordered, tocEntries } = combinedStructure(rendered)
    const registry = createBookmarkRegistry()
    const numbering = []
    const tokensById = new Map()
    for (const entry of ordered) {
      const tokens = marked.lexer(entry.markdown)
      prepareBookmarks(tokens, entry.doc.id, registry)
      tokensById.set(entry.doc.id, tokens)
    }
    for (const entry of tocEntries) registry.register(entry.partId)
    const children = [...coverChildren(combinedCover), ...tocChildren(tocEntries, registry)]
    for (const [index, entry] of ordered.entries()) {
      children.push(partTitleParagraph(`Parte ${index + 1}. ${entry.doc.title}`, registry, `parte-${index + 1}`))
      if (index === 1) {
        children.push(noticeParagraph([
          { text: "¿Acabas de instalar Veraud? Vuelve a la " },
          { text: "Parte 1 · Manual de instalación", anchorId: "parte-1" },
          { text: ", sección " },
          { text: "5. Primer uso", anchorId: "manual-instalacion-5-primer-uso" },
          { text: "." },
        ], registry))
      }
      children.push(...(await tokensToChildren(tokensById.get(entry.doc.id), docxContext(entry.doc, registry, numbering))))
      if (index === 0) {
        children.push(noticeParagraph([
          { text: "Siguiente paso → " },
          { text: "Manual de usuario: Cómo empezar", anchorId: "manual-usuario-1-cómo-empezar" },
        ], registry))
      }
    }
    await writeDocx(join(outputDir, "manual-veraud-completo.docx"), { title: combinedTitle, headerText: combinedTitle, children, numbering })
  }
}

try {
  await main()
} finally {
  if (formatArg === "docx") await closeRasterizer()
}
