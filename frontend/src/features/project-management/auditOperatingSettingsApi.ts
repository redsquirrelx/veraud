import { requestJson } from "../../infrastructure/http-client/httpClient.ts"
import { isExploratoryFunctionalField } from "./functionalAuditUi.ts"

export interface ConfigSchema {
  $ref?: string
  $defs?: Record<string, ConfigSchema>
  anyOf?: ConfigSchema[]
  type?: string
  properties?: Record<string, ConfigSchema>
  default?: unknown
  minimum?: number
  maximum?: number
  exclusiveMinimum?: number
  exclusiveMaximum?: number
  minLength?: number
  description?: string
}

export interface AuditSettingsDescriptor {
  schema: ConfigSchema
  values: Record<string, unknown>
}

async function request(attribute: string, values?: Record<string, unknown>, signal?: AbortSignal) {
  return requestJson<AuditSettingsDescriptor>(`/api/audit-settings/${encodeURIComponent(attribute)}`, "Could not load audit settings", {
    method: values ? "PUT" : "GET", signal,
    ...(values ? { headers: { "content-type": "application/json" }, body: JSON.stringify(values) } : {}),
  })
}

export const getAuditSettings = (attribute: string, signal?: AbortSignal) => request(attribute, undefined, signal)
export const saveAuditSettings = (attribute: string, values: Record<string, unknown>) => request(attribute, values)

export function resolveSchema(schema: ConfigSchema, root: ConfigSchema): ConfigSchema {
  if (schema.$ref) return resolveSchema(root.$defs?.[schema.$ref.split("/").at(-1)!] ?? {}, root)
  if (schema.anyOf) return resolveSchema(schema.anyOf.find((item) => item.type !== "null") ?? {}, root)
  return schema
}

export interface ConfigField { path: string[], schema: ConfigSchema }

interface FieldLimits { minimum?: number, maximum?: number }

// Frontend guardrails for numeric audit settings. The server schema is the
// authority for what exists; these bounds only tighten what the UI accepts
// (input range, save validation and the (?) hint all read the same values).
const DIRECT_FIELD_LIMITS: Record<string, FieldLimits> = {
  "audit_budget.max_total_tokens": { minimum: 1000, maximum: 3_000_000 },
  "agent_defaults.max_context_characters": { minimum: 4000, maximum: 400_000 },
  "agent_defaults.max_output_tokens": { minimum: 256, maximum: 40_000 },
  "agent_defaults.max_total_tokens": { minimum: 1000, maximum: 1_000_000 },
  "agent_defaults.max_model_calls": { minimum: 4, maximum: 100 },
  "agent_defaults.max_tool_calls": { minimum: 0, maximum: 200 },
  "security_config.max_context_characters": { minimum: 4000, maximum: 400_000 },
  "security_config.max_total_tokens": { minimum: 1000, maximum: 1_000_000 },
  "security_config.max_model_calls": { minimum: 4, maximum: 100 },
  "security_config.max_tool_calls": { minimum: 0, maximum: 10_000 },
  "security_config.max_schema_retries": { minimum: 0, maximum: 2 },
  "security_config.max_scan_files": { minimum: 1, maximum: 5000 },
  "security_config.max_source_lines": { minimum: 1, maximum: 10_000 },
  "security_config.max_source_characters": { minimum: 256, maximum: 1_000_000 },
  "security_config.max_retrieved_characters": { minimum: 1000, maximum: 50_000_000 },
  "security_config.timeout_seconds": { minimum: 10, maximum: 7200 },
  "functional_config.timeout_seconds": { minimum: 10, maximum: 7200 },
  "security_config.max_wall_time_seconds": { minimum: 60, maximum: 14_400 },
  "functional_config.max_wall_time_seconds": { minimum: 60, maximum: 14_400 },
  "security_config.cancellation_grace_seconds": { minimum: 0, maximum: 30 },
  "functional_config.cancellation_grace_seconds": { minimum: 0, maximum: 30 },
  "functional_config.retrieval_top_k": { minimum: 1, maximum: 20 },
}

const PROVIDER_FIELD_LIMITS: Record<string, FieldLimits> = {
  provider_request_timeout_seconds: { minimum: 1, maximum: 600 },
  max_provider_retries: { minimum: 0, maximum: 8 },
  provider_request_interval_seconds: { minimum: 0, maximum: 120 },
  provider_retry_backoff_seconds: { minimum: 0, maximum: 120 },
  provider_max_retry_wait_seconds: { minimum: 0, maximum: 3600 },
  provider_recovery_budget_seconds: { minimum: 0, maximum: 600 },
}

function frontendFieldLimits(path: string[]): FieldLimits | undefined {
  const key = path.join(".")
  const direct = DIRECT_FIELD_LIMITS[key]
  if (direct) return direct
  if (path[0] === "call_limits" && path.length === 3) {
    const leaf = path[2]!
    if (leaf === "max_model_calls") return { minimum: 4, maximum: path[1] === "investigator" ? 100 : 1000 }
    if (leaf === "max_tool_calls") return { minimum: 0, maximum: 200 }
  }
  if (path[1] === "provider_rate_limits" && path.length === 3) {
    return path[2] === "requests_per_minute"
      ? { minimum: 1, maximum: 60_000 }
      : { minimum: 1000, maximum: 10_000_000 }
  }
  if (path[0] === "security_config" || path[0] === "functional_config") {
    return PROVIDER_FIELD_LIMITS[path[path.length - 1]!]
  }
  return undefined
}

function applyFrontendLimits(path: string[], schema: ConfigSchema): ConfigSchema {
  const limits = frontendFieldLimits(path)
  if (!limits) return schema
  return {
    ...schema,
    ...(limits.minimum !== undefined ? { minimum: limits.minimum, exclusiveMinimum: undefined } : {}),
    ...(limits.maximum !== undefined ? { maximum: limits.maximum } : {}),
  }
}

export function configFields(root: ConfigSchema, attribute?: string): ConfigField[] {
  const fields: ConfigField[] = []
  function visit(schema: ConfigSchema, path: string[]) {
    const resolved = resolveSchema(schema, root)
    if (resolved.properties) {
      for (const [name, child] of Object.entries(resolved.properties)) {
        // Functional audits consume a retained snapshot, not repository tools.
        // Keep accepting legacy shared patches, but do not offer an inert knob.
        if (attribute === "functional_adequacy" && path[0] === "agent_defaults" && name === "max_tool_calls") continue
        // Legacy security-specific output values are normalized into agent_defaults.
        // Offer exactly one output control in the category drawer.
        if (name === "max_output_tokens" && path[0] === "security_config") continue
        visit(child, [...path, name])
      }
    } else if (["integer", "number", "string"].includes(resolved.type ?? "")
      && (attribute !== "functional_adequacy" || isExploratoryFunctionalField(path))) fields.push({ path, schema: applyFrontendLimits(path, resolved) })
  }
  visit(root, [])
  return fields
}

export function fieldValue(values: Record<string, unknown>, path: string[]): string {
  let current: unknown = values
  for (const key of path) current = current !== null && typeof current === "object" ? (current as Record<string, unknown>)[key] : undefined
  return current === null || current === undefined ? "" : String(current)
}

export function settingsValues(fields: ConfigField[], form: Record<string, string>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const field of fields) {
    const value = form[field.path.join(".")]?.trim()
    if (!value) continue
    const numeric = field.schema.type !== "string"
    const parsed = numeric ? Number(value) : value
    if (numeric && (!Number.isFinite(parsed) || (field.schema.type === "integer" && !Number.isSafeInteger(parsed))
      || (field.schema.minimum !== undefined && Number(parsed) < field.schema.minimum)
      || (field.schema.maximum !== undefined && Number(parsed) > field.schema.maximum)
      || (field.schema.exclusiveMinimum !== undefined && Number(parsed) <= field.schema.exclusiveMinimum)
      || (field.schema.exclusiveMaximum !== undefined && Number(parsed) >= field.schema.exclusiveMaximum))) throw new Error(field.path.join("."))
    let target = result
    for (const key of field.path.slice(0, -1)) target = (target[key] ??= {}) as Record<string, unknown>
    target[field.path.at(-1)!] = parsed
  }
  return result
}

export interface AuditAttributeDraft {
  descriptor?: AuditSettingsDescriptor
  form: Record<string, string>
}

/** Saving the visible exploration controls must not erase the hidden LLM settings. */
export function preserveHiddenSettings(descriptor: AuditSettingsDescriptor, fields: ConfigField[], form: Record<string, string>) {
  const result = structuredClone(descriptor.values)
  for (const { path } of fields) {
    let target: Record<string, unknown> | undefined = result
    for (const key of path.slice(0, -1)) {
      const value: unknown = target?.[key]
      target = value !== null && typeof value === "object" ? value as Record<string, unknown> : undefined
    }
    if (target) delete target[path.at(-1)!]
  }
  function merge(target: Record<string, unknown>, patch: Record<string, unknown>) {
    for (const [key, value] of Object.entries(patch)) {
      if (value !== null && typeof value === "object" && !Array.isArray(value)) {
        const current = target[key]
        target[key] = merge(current !== null && typeof current === "object" ? current as Record<string, unknown> : {}, value as Record<string, unknown>)
      } else target[key] = value
    }
    return target
  }
  return merge(result, settingsValues(fields, form))
}

export function auditDraftValues(attribute: string, draft?: AuditAttributeDraft) {
  if (!draft?.descriptor) return {}
  return settingsValues(configFields(draft.descriptor.schema, attribute).filter((field) =>
    field.path[0] === "agent_defaults" || field.path[0] === (attribute === "security" ? "security_config" : "functional_config")), draft.form)
}
