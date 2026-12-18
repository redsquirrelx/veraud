// DOCX rendering for the manuals.
//
// The PDF path prints the marked HTML with Chromium (manual.css). Word cannot
// reuse that HTML faithfully, so this module converts the marked token tree
// directly into a .docx document: heading styles, bookmarks for internal
// links, numbering, tables and images. It intentionally supports only the
// token types present in the manual sources and throws on anything else, so a
// new Markdown construct fails the build instead of being silently dropped.
import { readFileSync } from "node:fs"
import { chromium } from "@playwright/test"
import {
  AlignmentType,
  Bookmark,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  InternalHyperlink,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  UnderlineType,
  WidthType,
} from "docx"

const FONT = "Segoe UI"
const MONO_FONT = "Consolas"
const INK = "17212B"
const HEADING_COLOR = "12304A"
const ACCENT = "2A6F97"
const LINK_COLOR = "1D5F87"
const MUTED = "526473"
const CONTENT_WIDTH_TWIPS = 10092 // A4 width minus 16mm side margins.
const MAX_IMAGE_WIDTH_PX = 620

// Same slug rules as build-manual.mjs, so DOCX bookmarks match the PDF anchors.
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

export function createBookmarkRegistry() {
  const byId = new Map()
  let counter = 0
  return {
    register(fullId) {
      if (!byId.has(fullId)) {
        counter += 1
        byId.set(fullId, { id: counter, name: `bm${counter}` })
      }
      return byId.get(fullId)
    },
    anchorFor(fullId) {
      const bookmark = byId.get(fullId)
      if (!bookmark) throw new Error(`Marcador interno desconocido en DOCX: ${fullId}`)
      return bookmark.name
    },
  }
}

export function prepareBookmarks(tokens, prefix, registry) {
  for (const token of tokens) {
    if (token.type === "heading") registry.register(`${prefix}-${slugify(token.text)}`)
  }
}

// --- Images -----------------------------------------------------------------

export function imageSize(data, type) {
  if (type === "png") return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) }
  if (type === "gif") return { width: data.readUInt16LE(6), height: data.readUInt16LE(8) }
  if (type === "jpg") {
    let offset = 2
    while (offset < data.length - 9) {
      if (data[offset] !== 0xff) break
      const marker = data[offset + 1]
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: data.readUInt16BE(offset + 5), width: data.readUInt16BE(offset + 7) }
      }
      offset += 2 + data.readUInt16BE(offset + 2)
    }
  }
  throw new Error(`Tamaño de imagen no soportado para DOCX: ${type}`)
}

let rasterBrowser

// Word cannot embed the SVG diagrams, so rasterize them with the same
// Chromium used for the PDF manuals.
export async function rasterizeSvg(path) {
  rasterBrowser ??= await chromium.launch()
  const page = await rasterBrowser.newPage({ viewport: { width: 1400, height: 900 } })
  try {
    const uri = `data:image/svg+xml;base64,${readFileSync(path).toString("base64")}`
    await page.setContent(`<img src="${uri}" style="width:1300px;height:auto;display:block">`, { waitUntil: "load" })
    const box = await page.evaluate(() => {
      const img = document.querySelector("img")
      return { width: img?.clientWidth || 1300, height: img?.clientHeight || 900 }
    })
    const data = await page.screenshot({ type: "png", fullPage: true })
    return { data, type: "png", width: box.width, height: box.height }
  } finally {
    await page.close()
  }
}

export async function closeRasterizer() {
  if (rasterBrowser) {
    await rasterBrowser.close()
    rasterBrowser = undefined
  }
}

function fitImage(width, height) {
  if (width <= MAX_IMAGE_WIDTH_PX) return { width, height }
  const scale = MAX_IMAGE_WIDTH_PX / width
  return { width: MAX_IMAGE_WIDTH_PX, height: Math.round(height * scale) }
}

// --- Inline conversion --------------------------------------------------------

function stripTags(value) {
  return String(value).replace(/<[^>]+>/g, "")
}

async function inlineRuns(tokens, ctx, format = {}) {
  const runs = []
  for (const token of tokens ?? []) {
    switch (token.type) {
      case "text":
      case "escape":
        runs.push(new TextRun({ text: token.text, font: FONT, size: 22, color: INK, ...format }))
        break
      case "strong":
        runs.push(...(await inlineRuns(token.tokens, ctx, { ...format, bold: true })))
        break
      case "em":
        runs.push(...(await inlineRuns(token.tokens, ctx, { ...format, italics: true })))
        break
      case "del":
        runs.push(...(await inlineRuns(token.tokens, ctx, { ...format, strike: true })))
        break
      case "codespan":
        runs.push(new TextRun({
          text: token.text,
          font: MONO_FONT,
          size: 19,
          color: HEADING_COLOR,
          shading: { type: ShadingType.CLEAR, fill: "F1F4F7", color: "auto" },
          ...format,
        }))
        break
      case "link": {
        const linkFormat = { ...format, color: LINK_COLOR, underline: { style: UnderlineType.SINGLE } }
        const children = await inlineRuns(token.tokens?.length ? token.tokens : [{ type: "text", text: token.text || token.href }], ctx, linkFormat)
        if (token.href.startsWith("#")) {
          const anchor = ctx.registry.anchorFor(`${ctx.prefix}-${token.href.slice(1)}`)
          runs.push(new InternalHyperlink({ anchor, children }))
        } else {
          runs.push(new ExternalHyperlink({ link: token.href, children }))
        }
        break
      }
      case "image": {
        const image = await ctx.loadImage(token.href)
        runs.push(new ImageRun({ type: image.type, data: image.data, transformation: fitImage(image.width, image.height) }))
        break
      }
      case "br":
        runs.push(new TextRun({ break: 1 }))
        break
      case "html": {
        const text = stripTags(token.text)
        if (text) runs.push(new TextRun({ text, font: FONT, size: 22, color: INK, ...format }))
        break
      }
      default:
        throw new Error(`Token inline no soportado en DOCX: ${token.type}`)
    }
  }
  return runs
}

function linkRuns(parts, ctx, format = {}) {
  // Internal links become Word bookmarks; plain parts are normal runs.
  return parts.map((part) => {
    if (!part.anchorId) return new TextRun({ text: part.text, font: FONT, size: 22, color: INK, ...format })
    const runs = [new TextRun({ text: part.text, font: FONT, size: 22, color: LINK_COLOR, bold: true, underline: { style: UnderlineType.SINGLE }, ...format })]
    return new InternalHyperlink({ anchor: ctx.registry.anchorFor(part.anchorId), children: runs })
  })
}

// --- Block conversion ---------------------------------------------------------

const HEADING_LEVELS = {
  2: HeadingLevel.HEADING_1,
  3: HeadingLevel.HEADING_2,
  4: HeadingLevel.HEADING_3,
  5: HeadingLevel.HEADING_4,
  6: HeadingLevel.HEADING_5,
}

function quoteProps(ctx) {
  if (!ctx.inQuote) return {}
  return {
    shading: { type: ShadingType.CLEAR, fill: "EEF6FB" },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: ACCENT, space: 10 } },
  }
}

function isCaptionParagraph(token) {
  if (token.type !== "paragraph" || !token.tokens?.length) return false
  if (!token.tokens.every((child) => child.type === "em" || child.type === "text")) return false
  const text = token.tokens.map((child) => child.tokens?.[0]?.text ?? child.text ?? "").join("").trim()
  return /^Figura\b/.test(text)
}

function numberingConfig(reference, ordered) {
  return {
    reference,
    levels: [0, 1, 2, 3].map((level) => ({
      level,
      format: ordered ? LevelFormat.DECIMAL : LevelFormat.BULLET,
      text: ordered ? `%${level + 1}.` : "•",
      alignment: AlignmentType.LEFT,
      style: {
        paragraph: {
          indent: { left: 720 * (level + 1), hanging: 360 },
          spacing: { after: 40 },
        },
        run: { font: FONT, size: 22, color: INK },
      },
    })),
  }
}

async function listChildren(list, ctx, level) {
  // The numbering array is shared by the whole document, so its length gives
  // a unique reference even when several source documents are combined.
  const reference = `lista-${ctx.numbering.length + 1}`
  ctx.numbering.push(numberingConfig(reference, list.ordered))
  const children = []
  for (const item of list.items) {
    let firstBlockDone = false
    for (const block of item.tokens ?? []) {
      if (block.type === "list") {
        children.push(...(await listChildren(block, ctx, level + 1)))
        continue
      }
      if (block.type !== "text" && block.type !== "paragraph") {
        children.push(...(await tokensToChildren([block], ctx)))
        continue
      }
      const inline = block.tokens?.length ? block.tokens : [{ type: "text", text: block.text }]
      const runs = await inlineRuns(inline, ctx)
      if (item.task) runs.unshift(new TextRun({ text: item.checked ? "☑ " : "☐ ", font: FONT, size: 22, color: INK }))
      const paragraphProps = {
        children: runs,
        spacing: { after: 40 },
        ...quoteProps(ctx),
      }
      if (!firstBlockDone && !item.task) {
        paragraphProps.numbering = { reference, level }
      } else {
        paragraphProps.indent = { left: 720 * (level + 1) }
      }
      children.push(new Paragraph(paragraphProps))
      firstBlockDone = true
    }
  }
  return children
}

const CELL_BORDER = { style: BorderStyle.SINGLE, size: 4, color: "BFCBD6", space: 0 }

async function tableChild(token, ctx) {
  const columnCount = token.header.length
  const columnWidth = Math.floor(CONTENT_WIDTH_TWIPS / columnCount)
  const makeCell = async (cell, header) => {
    const runs = await inlineRuns(cell.tokens, ctx, header ? { bold: true } : {})
    return new TableCell({
      width: { size: columnWidth, type: WidthType.DXA },
      borders: { top: CELL_BORDER, bottom: CELL_BORDER, left: CELL_BORDER, right: CELL_BORDER },
      shading: header ? { type: ShadingType.CLEAR, fill: "E8EEF3" } : undefined,
      margins: { top: 40, bottom: 40, left: 100, right: 100 },
      children: [new Paragraph({ children: runs, spacing: { after: 40 } })],
    })
  }
  const rows = [
    new TableRow({ tableHeader: true, children: await Promise.all(token.header.map((cell) => makeCell(cell, true))) }),
  ]
  for (const row of token.rows) {
    rows.push(new TableRow({ children: await Promise.all(row.map((cell) => makeCell(cell, false))) }))
  }
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    columnWidths: Array.from({ length: columnCount }, () => columnWidth),
    borders: {
      top: CELL_BORDER,
      bottom: CELL_BORDER,
      left: CELL_BORDER,
      right: CELL_BORDER,
      insideHorizontal: CELL_BORDER,
      insideVertical: CELL_BORDER,
    },
    rows,
  })
}

export async function tokensToChildren(tokens, ctx) {
  const children = []
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]
    switch (token.type) {
      case "space":
        break
      case "heading": {
        const bookmark = ctx.registry.register(`${ctx.prefix}-${slugify(token.text)}`)
        const runs = await inlineRuns(token.tokens, ctx)
        children.push(new Paragraph({
          heading: HEADING_LEVELS[token.depth] ?? HeadingLevel.HEADING_2,
          keepNext: true,
          // docx v9: Bookmark takes the bookmark name in the `id` option.
          children: [new Bookmark({ id: bookmark.name, children: runs })],
        }))
        break
      }
      case "paragraph": {
        const imageToken = token.tokens?.length === 1 && token.tokens[0].type === "image" ? token.tokens[0] : null
        if (imageToken) {
          const image = await ctx.loadImage(imageToken.href)
          children.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 160, after: 80 },
            ...quoteProps(ctx),
            children: [new ImageRun({ type: image.type, data: image.data, transformation: fitImage(image.width, image.height) })],
          }))
          let next = index + 1
          while (tokens[next]?.type === "space") next += 1
          if (tokens[next] && isCaptionParagraph(tokens[next])) {
            children.push(new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: await inlineRuns(tokens[next].tokens, ctx, { color: MUTED }),
            }))
            index = next
          }
          break
        }
        children.push(new Paragraph({
          spacing: { after: 160 },
          ...quoteProps(ctx),
          children: await inlineRuns(token.tokens, ctx),
        }))
        break
      }
      case "text": {
        const inline = token.tokens?.length ? token.tokens : [{ type: "text", text: token.text }]
        children.push(new Paragraph({
          spacing: { after: 160 },
          ...quoteProps(ctx),
          children: await inlineRuns(inline, ctx),
        }))
        break
      }
      case "list":
        children.push(...(await listChildren(token, ctx, 0)))
        break
      case "table":
        children.push(await tableChild(token, ctx))
        break
      case "blockquote":
        children.push(...(await tokensToChildren(token.tokens, { ...ctx, inQuote: true })))
        break
      case "code": {
        const lines = String(token.text ?? token.code ?? "").split("\n")
        const runs = []
        lines.forEach((line, lineIndex) => {
          if (lineIndex > 0) runs.push(new TextRun({ break: 1 }))
          runs.push(new TextRun({ text: line, font: MONO_FONT, size: 19, color: INK }))
        })
        children.push(new Paragraph({
          spacing: { before: 120, after: 200 },
          shading: { type: ShadingType.CLEAR, fill: "F6F8FA" },
          border: {
            top: { style: BorderStyle.SINGLE, size: 4, color: "D8DEE4", space: 6 },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: "D8DEE4", space: 6 },
            left: { style: BorderStyle.SINGLE, size: 4, color: "D8DEE4", space: 10 },
            right: { style: BorderStyle.SINGLE, size: 4, color: "D8DEE4", space: 10 },
          },
          children: runs,
        }))
        break
      }
      case "hr":
        children.push(new Paragraph({
          spacing: { before: 220, after: 220 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "CFD8DF", space: 1 } },
          children: [new TextRun({ text: "", size: 4 })],
        }))
        break
      case "html": {
        const text = stripTags(token.text).trim()
        if (text) {
          children.push(new Paragraph({
            spacing: { after: 160 },
            ...quoteProps(ctx),
            children: [new TextRun({ text, font: FONT, size: 22, color: INK })],
          }))
        }
        break
      }
      default:
        throw new Error(`Bloque no soportado en DOCX: ${token.type}`)
    }
  }
  return children
}

// --- Document assembly ----------------------------------------------------------

function styledParagraph(runs, options = {}) {
  return new Paragraph({ children: runs, ...options })
}

export function coverChildren(doc) {
  const empty = (size = 22) => new Paragraph({ children: [new TextRun({ text: "", size })] })
  return [
    empty(), empty(), empty(), empty(),
    styledParagraph([new TextRun({ text: "VERAUD", font: FONT, size: 26, bold: true, color: ACCENT })], { spacing: { after: 160 } }),
    styledParagraph([new TextRun({ text: doc.title, font: FONT, size: 72, bold: true, color: HEADING_COLOR })], { spacing: { after: 240 }, keepNext: true }),
    styledParagraph([new TextRun({ text: doc.subtitle, font: FONT, size: 34, color: "34556D" })], { spacing: { after: 320 } }),
    styledParagraph([new TextRun({ text: doc.description, font: FONT, size: 23, color: MUTED })], { spacing: { after: 480 } }),
    styledParagraph([
      new TextRun({ text: "Documento:  ", font: FONT, size: 20, bold: true, color: HEADING_COLOR }),
      new TextRun({ text: doc.title, font: FONT, size: 20, color: INK }),
    ], { spacing: { after: 80 } }),
    styledParagraph([
      new TextRun({ text: "Idioma:  ", font: FONT, size: 20, bold: true, color: HEADING_COLOR }),
      new TextRun({ text: "Español", font: FONT, size: 20, color: INK }),
    ], { spacing: { after: 80 } }),
    styledParagraph([
      new TextRun({ text: "Generado:  ", font: FONT, size: 20, bold: true, color: HEADING_COLOR }),
      new TextRun({ text: new Date().toISOString().slice(0, 10), font: FONT, size: 20, color: INK }),
    ], { spacing: { after: 80 } }),
    new Paragraph({ children: [new PageBreak()] }),
  ]
}

export function tocChildren(entries, registry) {
  const children = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      keepNext: true,
      children: [new TextRun({ text: "Contenido", font: FONT, size: 34, bold: true, color: HEADING_COLOR })],
    }),
  ]
  for (const entry of entries) {
    children.push(new Paragraph({
      spacing: { before: 240, after: 80 },
      children: [new InternalHyperlink({
        anchor: registry.anchorFor(entry.partId),
        children: [new TextRun({ text: entry.title, font: FONT, size: 26, bold: true, color: HEADING_COLOR })],
      })],
    }))
    for (const section of entry.sections) {
      children.push(new Paragraph({
        indent: { left: 360 },
        spacing: { after: 40 },
        children: [new InternalHyperlink({
          anchor: registry.anchorFor(section.id),
          children: [new TextRun({ text: section.title, font: FONT, size: 22, color: LINK_COLOR })],
        })],
      }))
    }
  }
  return children
}

export function partTitleParagraph(title, registry, partId) {
  const bookmark = registry.register(partId)
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore: true,
    keepNext: true,
    children: [
      new Bookmark({
        id: bookmark.name,
        children: [new TextRun({ text: title, font: FONT, size: 40, bold: true, color: HEADING_COLOR })],
      }),
    ],
  })
}

export function noticeParagraph(parts, registry) {
  return new Paragraph({
    spacing: { before: 160, after: 200 },
    shading: { type: ShadingType.CLEAR, fill: "EEF6FB" },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: ACCENT, space: 10 } },
    children: linkRuns(parts, { registry }, {}),
  })
}

const paragraphStyles = [
  {
    id: "Normal", name: "Normal", next: "Normal", quickFormat: true,
    run: { font: FONT, size: 22, color: INK },
    paragraph: { spacing: { after: 160 } },
  },
  {
    id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
    run: { font: FONT, size: 34, bold: true, color: HEADING_COLOR },
    paragraph: { spacing: { before: 440, after: 160 }, keepNext: true },
  },
  {
    id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
    run: { font: FONT, size: 27, bold: true, color: HEADING_COLOR },
    paragraph: { spacing: { before: 320, after: 120 }, keepNext: true },
  },
  {
    id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
    run: { font: FONT, size: 23, bold: true, color: HEADING_COLOR },
    paragraph: { spacing: { before: 240, after: 100 }, keepNext: true },
  },
  {
    id: "Heading4", name: "Heading 4", basedOn: "Normal", next: "Normal", quickFormat: true,
    run: { font: FONT, size: 22, bold: true, color: HEADING_COLOR },
    paragraph: { spacing: { before: 200, after: 80 }, keepNext: true },
  },
  {
    id: "Heading5", name: "Heading 5", basedOn: "Normal", next: "Normal", quickFormat: true,
    run: { font: FONT, size: 22, bold: true, color: HEADING_COLOR },
    paragraph: { spacing: { before: 200, after: 80 }, keepNext: true },
  },
]

export async function buildDocxBuffer({ title, headerText, children, numbering }) {
  const document = new Document({
    creator: "Veraud",
    title,
    styles: { paragraphStyles },
    numbering: { config: numbering },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1020, bottom: 1020, left: 907, right: 907 },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            children: [new TextRun({ text: headerText, font: FONT, size: 16, color: "7A8A96" })],
          })],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Página ", font: FONT, size: 16, color: "7A8A96" }),
              new TextRun({ font: FONT, size: 16, color: "7A8A96", children: [PageNumber.CURRENT] }),
              new TextRun({ text: " de ", font: FONT, size: 16, color: "7A8A96" }),
              new TextRun({ font: FONT, size: 16, color: "7A8A96", children: [PageNumber.TOTAL_PAGES] }),
            ],
          })],
        }),
      },
      children,
    }],
  })
  return Packer.toBuffer(document)
}
