// Genera docs/data-dictionary.md desde backend/prisma/schema.prisma.
// La fuente de verdad es el esquema Prisma; el xlsx se conserva solo como legado.
import { readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const schemaPath = resolve(root, "backend/prisma/schema.prisma")
const outputPath = resolve(root, "docs/data-dictionary.md")

const SCALARS = new Set(["Int", "BigInt", "String", "Boolean", "DateTime", "Decimal", "Float", "Json", "Bytes"])

function extractParen(text, marker) {
  const start = text.indexOf(marker)
  if (start < 0) return null
  let depth = 0
  for (let index = start + marker.length - 1; index < text.length; index += 1) {
    const char = text[index]
    if (char === "(") depth += 1
    if (char === ")") {
      depth -= 1
      if (depth === 0) return text.slice(start + marker.length, index)
    }
  }
  return null
}

function listFrom(raw) {
  if (!raw) return []
  return raw.replace(/^\[|\]$/g, "").split(",").map((item) => item.trim()).filter(Boolean)
}

function clean(value) {
  return String(value ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim()
}

function yes(value) {
  return value ? "Sí" : ""
}

const source = readFileSync(schemaPath, "utf8")
const models = []
const relations = []

for (const match of source.matchAll(/^model\s+(\w+)\s*\{([\s\S]*?)^\}/gm)) {
  const [, modelName, body] = match
  const model = {
    name: modelName,
    table: modelName,
    fields: [],
    pkComposite: [],
    uniqueComposite: [],
    indexComposite: [],
  }
  let docs = []

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    if (line.startsWith("///")) {
      docs.push(line.slice(3).trim())
      continue
    }
    if (line.startsWith("//")) continue

    if (line.startsWith("@@")) {
      const attribute = line.slice(2).split("(")[0]
      const content = extractParen(line, `@@${attribute}(`) ?? ""
      if (attribute === "map") {
        model.table = content.replace(/^"|"$/g, "")
      } else if (attribute === "id") {
        model.pkComposite = listFrom(content)
      } else if (attribute === "unique") {
        model.uniqueComposite = listFrom(content)
      } else if (attribute === "index") {
        model.indexComposite.push(...listFrom(content))
      }
      docs = []
      continue
    }

    const fieldMatch = line.match(/^(\w+)\s+(\w+)(\[\])?(\?)?\s*(.*)$/)
    if (!fieldMatch) continue
    const [, fieldName, fieldType, arraySuffix, nullable, attributes] = fieldMatch
    const mapMatch = attributes.match(/@map\("([^"]+)"\)/)
    const defaultRaw = extractParen(attributes, "@default(")
    const relationRaw = extractParen(attributes, "@relation(")
    const note = docs.join(" ")

    if (!SCALARS.has(fieldType)) {
      const localRaw = relationRaw?.match(/fields:\s*\[([^\]]*)\]/)?.[1]
      const referencedRaw = relationRaw?.match(/references:\s*\[([^\]]*)\]/)?.[1]
      const relationName = relationRaw?.match(/^\s*"([^"]+)"/)?.[1] ?? ""
      relations.push({
        model: modelName,
        field: fieldName,
        target: fieldType.replace(/\[\]$/, ""),
        localFields: listFrom(localRaw),
        targetFields: listFrom(referencedRaw),
        name: relationName,
        onDelete: relationRaw?.match(/onDelete:\s*(\w+)/)?.[1] ?? "",
        onUpdate: relationRaw?.match(/onUpdate:\s*(\w+)/)?.[1] ?? "",
      })
    }
    else {
      model.fields.push({
        model: modelName,
        name: fieldName,
        db: mapMatch?.[1] ?? fieldName,
        type: `${fieldType}${arraySuffix ?? ""}`,
        nullable: Boolean(nullable),
        default: defaultRaw ?? "",
        id: /@id\b/.test(attributes),
        unique: /@unique\b/.test(attributes),
        index: false,
        fk: "",
        note,
      })
    }
    docs = []
  }

  for (const field of model.fields) {
    if (model.pkComposite.includes(field.name)) field.id = true
    if (model.uniqueComposite.includes(field.name)) field.unique = true
    if (model.indexComposite.includes(field.name)) field.index = true
  }
  models.push(model)
}

for (const relation of relations) {
  relation.localFields.forEach((localField, position) => {
    const field = models
      .flatMap((model) => model.fields)
      .find((candidate) => candidate.model === relation.model && candidate.name === localField)
    if (field) {
      field.fk = `${relation.target}.${relation.targetFields[position] ?? ""}`
    }
  })
}

models.sort((a, b) => a.table.localeCompare(b.table))
relations.sort((a, b) => a.model.localeCompare(b.model) || a.field.localeCompare(b.field))

const lines = [
  "# Diccionario de datos",
  "",
  "> Generado desde `backend/prisma/schema.prisma` por `scripts/export-data-dictionary.mjs`.",
  "> La fuente de verdad es el esquema Prisma. `database/data_dictionary.xlsx` se conserva como legado obsoleto.",
  "",
  "Los tipos son los declarados en Prisma. No se incluyen descripciones de negocio que no estén en el esquema.",
  "",
  "## Índice",
  "",
  ...models.map((model) => `- [${model.table}](#${model.table.toLowerCase()})`),
  "",
]

for (const model of models) {
  lines.push(`## ${model.table}`, "")
  lines.push(`Modelo Prisma: \`${model.name}\`.`, "")
  lines.push("| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |")
  lines.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
  for (const field of model.fields) {
    lines.push(
      `| \`${clean(field.name)}\` | \`${clean(field.db)}\` | ${clean(field.type)} | ${yes(field.nullable)} | ${clean(field.default)} | ${yes(field.id)} | ${field.fk ? `\`${clean(field.fk)}\`` : ""} | ${yes(field.unique)} | ${yes(field.index)} | ${clean(field.note)} |`,
    )
  }
  lines.push("")
}

lines.push("## Relaciones", "")
lines.push("| Origen | Campo local | Destino | Campo destino | Nombre | onDelete | onUpdate |")
lines.push("| --- | --- | --- | --- | --- | --- | --- |")
for (const relation of relations) {
  lines.push(
    `| ${clean(relation.model)} | ${clean(relation.localFields.join(", ") || "—")} | ${clean(relation.target)} | ${clean(relation.targetFields.join(", ") || "—")} | ${clean(relation.name)} | ${clean(relation.onDelete)} | ${clean(relation.onUpdate)} |`,
  )
}
lines.push("")

writeFileSync(outputPath, lines.join("\n"), "utf8")
console.log(`Diccionario generado: ${outputPath}`)
console.log(`${models.length} tablas, ${models.reduce((total, model) => total + model.fields.length, 0)} columnas, ${relations.length} relaciones.`)
