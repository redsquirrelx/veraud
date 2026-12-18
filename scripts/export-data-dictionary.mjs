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

function constraintFrom(raw) {
  const name = raw.match(/map:\s*"([^"]+)"/)?.[1] ?? ""
  const fields = listFrom(raw.replace(/,?\s*map:\s*"[^"]*"/, ""))
  return { fields, name }
}

function clean(value) {
  return String(value ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim()
}

function flag(value) {
  return value ? "Sí" : "No"
}

function dash(value) {
  return value ? String(value) : "—"
}

function membership(single, groups, fieldName) {
  const composite = groups.filter((group) => group.fields.includes(fieldName))
  if (single && composite.length) return "Sí, compuesta"
  if (single) return "Sí"
  if (composite.length) return "Compuesta"
  return "No"
}

function indexMembership(groups, fieldName) {
  const memberships = groups.filter((group) => group.fields.includes(fieldName))
  if (memberships.length === 0) return "No"
  if (memberships.some((group) => group.fields.length > 1)) return "Compuesto"
  return "Sí"
}

const source = readFileSync(schemaPath, "utf8")
const provider = source.match(/datasource\s+\w+\s*\{[\s\S]*?provider\s*=\s*"([^"]+)"/)?.[1] ?? "desconocido"
const models = []
const relations = []

for (const match of source.matchAll(/((?:\/\/\/?[^\n]*\r?\n)*)model\s+(\w+)\s*\{([\s\S]*?)^\}/gm)) {
  const [, modelDocsRaw, modelName, body] = match
  const model = {
    name: modelName,
    table: modelName,
    note: modelDocsRaw.split(/\r?\n/).map((line) => line.replace(/^\/\/\/?\s?/, "").trim()).filter(Boolean).join(" "),
    fields: [],
    pkGroups: [],
    uniqueGroups: [],
    indexGroups: [],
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
        model.pkGroups.push(constraintFrom(content))
      } else if (attribute === "unique") {
        model.uniqueGroups.push(constraintFrom(content))
      } else if (attribute === "index") {
        model.indexGroups.push(constraintFrom(content))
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
    } else {
      model.fields.push({
        model: modelName,
        name: fieldName,
        db: mapMatch?.[1] ?? fieldName,
        type: `${fieldType}${arraySuffix ?? ""}`,
        nullable: Boolean(nullable),
        default: defaultRaw ?? "",
        pkSingle: /@id\b/.test(attributes),
        uniqueSingle: /@unique\b/.test(attributes),
        fk: "",
        note,
      })
    }
    docs = []
  }

  models.push(model)
}

for (const model of models) {
  for (const field of model.fields) {
    field.pk = field.pkSingle ? "Sí" : membership(false, model.pkGroups, field.name)
    field.unique = membership(field.uniqueSingle, model.uniqueGroups, field.name)
    field.index = indexMembership(model.indexGroups, field.name)
  }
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

const ownedRelations = relations.filter((relation) => relation.localFields.length > 0)
const inverseRelations = relations.filter((relation) => relation.localFields.length === 0)

const constraintRows = []
for (const model of models) {
  for (const field of model.fields) {
    if (field.pkSingle) constraintRows.push([model.table, "PK", field.name, "—"])
    if (field.uniqueSingle) constraintRows.push([model.table, "UNIQUE", field.name, "—"])
  }
  for (const group of model.pkGroups) constraintRows.push([model.table, "PK", group.fields.join(", "), dash(group.name)])
  for (const group of model.uniqueGroups) constraintRows.push([model.table, "UNIQUE", group.fields.join(", "), dash(group.name)])
  for (const group of model.indexGroups) constraintRows.push([model.table, "INDEX", group.fields.join(", "), dash(group.name)])
}

const lines = [
  "# Diccionario de datos",
  "",
  "> Generado desde `backend/prisma/schema.prisma` por `scripts/export-data-dictionary.mjs`.",
  "> La fuente de verdad es el esquema Prisma. `database/data_dictionary.xlsx` se conserva como legado obsoleto; `database/diagram.dbml` es otra instantánea del esquema.",
  "> PDF: `docs/data-dictionary.pdf`, generado por `scripts/build-data-dictionary.ps1`.",
  "",
  `Motor de base de datos: \`${provider}\` (declarado en \`datasource db\`).`,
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
  if (model.note) lines.push(`> ${clean(model.note)}`, "")
  lines.push("| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |")
  lines.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
  for (const field of model.fields) {
    lines.push(
      `| \`${clean(field.name)}\` | \`${clean(field.db)}\` | ${clean(field.type)} | ${field.nullable ? "Sí" : "No"} | ${dash(clean(field.default))} | ${field.pk} | ${field.fk ? `\`${clean(field.fk)}\`` : "No"} | ${field.unique} | ${field.index} | ${clean(field.note) || "—"} |`,
    )
  }
  lines.push("")
}

lines.push("## Restricciones e índices", "")
lines.push("| Tabla | Tipo | Campos | Nombre |")
lines.push("| --- | --- | --- | --- |")
for (const row of constraintRows) {
  lines.push(`| ${row.map(clean).join(" | ")} |`)
}
lines.push("")

lines.push("## Relaciones", "")
lines.push("Solo se listan las relaciones propietarias, es decir, las que declaran `fields` y `references`.")
lines.push("")
lines.push("| Origen | Campo local | Destino | Campo destino | Nombre | onDelete | onUpdate |")
lines.push("| --- | --- | --- | --- | --- | --- | --- |")
for (const relation of ownedRelations) {
  lines.push(
    `| ${clean(relation.model)} | ${clean(relation.localFields.join(", "))} | ${clean(relation.target)} | ${clean(relation.targetFields.join(", ") || "—")} | ${dash(clean(relation.name))} | ${clean(relation.onDelete) || "sin especificar"} | ${clean(relation.onUpdate) || "sin especificar"} |`,
  )
}
lines.push("")

lines.push("## Relaciones inversas", "")
lines.push("Campos de relación sin `fields`/`references`; Prisma los usa para navegar desde el otro lado.")
lines.push("")
lines.push("| Modelo | Campo | Modelo destino | Nombre |")
lines.push("| --- | --- | --- | --- |")
for (const relation of inverseRelations) {
  lines.push(`| ${clean(relation.model)} | ${clean(relation.field)} | ${clean(relation.target)} | ${dash(clean(relation.name))} |`)
}
lines.push("")

writeFileSync(outputPath, lines.join("\n"), "utf8")
console.log(`Diccionario generado: ${outputPath}`)
console.log(`${models.length} tablas, ${models.reduce((total, model) => total + model.fields.length, 0)} columnas, ${ownedRelations.length} relaciones, ${inverseRelations.length} relaciones inversas.`)
