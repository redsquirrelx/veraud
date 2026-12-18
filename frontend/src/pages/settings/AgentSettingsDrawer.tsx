import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import "../../shared/ui-kit/Field.css"
import type { ParseKeys } from "i18next"
import { ApiError, getAgentOutputDefault, saveAgentSettings, type AgentSettings, type AiProviderDetail } from "../../infrastructure/http-client/httpClient.ts"
import { Badge, Button, Drawer, FieldLimitHint, ItemSelector } from "../../shared/ui-kit/index.ts"
import { AgentAccessVerification } from "./AgentAccessVerification.tsx"
import { DEFAULT_TOKEN_BUDGET, DEFAULT_ABSOLUTE_TOKEN_LIMIT } from "../../shared/agent-monitor/tokenBudgets.ts"
import { formatNumber } from "../../shared/i18n/format.ts"
import { configFields, getAuditSettings } from "./auditSettingsApi.ts"

interface Props {
  agent: AgentSettings
  open: boolean
  providers: AiProviderDetail[]
  providersLoading: boolean
  providersError: string
  onClose: () => void
  onSaved: (agent: AgentSettings) => void
  onVerified: (agent: AgentSettings) => void
}

export function AgentSettingsDrawer({ agent, open, providers, providersLoading, providersError, onClose, onSaved, onVerified }: Props) {
  const { t } = useTranslation("settings")
  const suite = agent.agentType === "verification_suite"
  const [modelId, setModelId] = useState<number | null>(agent.configuration?.model.id ?? null)
  const [credentialId, setCredentialId] = useState<number | null>(agent.configuration?.credential.id ?? null)
  const [temperature, setTemperature] = useState(String(agent.configuration?.temperature ?? ""))
  const [maxTokens, setMaxTokens] = useState(String(agent.configuration?.maxTokens ?? ""))
  const [tokenBudget, setTokenBudget] = useState(String(agent.configuration?.tokenBudget ?? ""))
  const [absoluteTokenLimit, setAbsoluteTokenLimit] = useState(String(agent.configuration?.absoluteTokenLimit ?? ""))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<{ key: ParseKeys<"settings">, detail?: string } | null>(null)
  const categoryKey = (agent.qualityAttributes ?? []).join(",")
  const inheritanceKey = `${agent.agentType}:${categoryKey}`
  const [inheritance, setInheritance] = useState<{ key: string, values: Array<{ attribute: string, value: number, minimum: number }>, error: boolean } | null>(null)
  const [schemaMinimum, setSchemaMinimum] = useState(1)
  const [agentDefaultState, setAgentDefaultState] = useState<{ key: string, value: number | null } | null>(null)
  const agentDefault = agentDefaultState?.key === inheritanceKey ? agentDefaultState.value : null
  const inheritedOutputs = inheritance?.key === inheritanceKey ? inheritance.values : []
  const inheritanceError = inheritance?.key === inheritanceKey && inheritance.error
  const inheritanceLoading = !!categoryKey && inheritance?.key !== inheritanceKey
  useEffect(() => {
    if (!open || !categoryKey) return
    const controller = new AbortController()
    Promise.all(categoryKey.split(",").map(async (attribute) => {
      const descriptor = await getAuditSettings(attribute, controller.signal)
      const fields = configFields(descriptor.schema)
      const output = fields.find((field) => field.path.join(".") === "agent_defaults.max_output_tokens")
      const defaults = descriptor.values["agent_defaults"] as Record<string, unknown> | undefined
      const specific = descriptor.values["security_config"] as Record<string, unknown> | undefined
      // Only a saved category value is an override. The schema default is the
      // generic field default, not the runtime default of this specific agent.
      const value = (attribute === "security" ? specific?.["max_output_tokens"] : undefined)
        ?? defaults?.["max_output_tokens"]
      return { attribute, value: typeof value === "number" ? value : null, minimum: output?.schema.minimum ?? 1 }
    })).then((entries) => {
      if (controller.signal.aborted) return
      setSchemaMinimum(Math.max(1, ...entries.map((entry) => entry.minimum)))
      setInheritance({ key: inheritanceKey, values: entries.flatMap((entry) => entry.value === null ? [] : [{ attribute: entry.attribute, value: entry.value, minimum: entry.minimum }]), error: false })
    }).catch(() => {
      if (!controller.signal.aborted) setInheritance({ key: inheritanceKey, values: [], error: true })
    })
    return () => controller.abort()
  }, [open, categoryKey, inheritanceKey])
  useEffect(() => {
    if (!open || !categoryKey) return
    const controller = new AbortController()
    getAgentOutputDefault(agent.agentType, controller.signal).then((value) => {
      if (!controller.signal.aborted) setAgentDefaultState({ key: inheritanceKey, value })
    }).catch(() => {})
    return () => controller.abort()
  }, [open, categoryKey, inheritanceKey, agent.agentType])

  const [previous, setPrevious] = useState({ open, agent })
  if (previous.open !== open || previous.agent !== agent) {
    setPrevious({ open, agent })
    if (open) {
      setModelId(agent.configuration?.model.id ?? null)
      setCredentialId(agent.configuration?.credential.id ?? null)
      setTemperature(String(agent.configuration?.temperature ?? ""))
      setMaxTokens(String(agent.configuration?.maxTokens ?? ""))
      setTokenBudget(String(agent.configuration?.tokenBudget ?? ""))
      setAbsoluteTokenLimit(String(agent.configuration?.absoluteTokenLimit ?? ""))
      setError(null)
    }
  }

  const models = providers.flatMap((provider) => provider.models.map((model) => ({ ...model, providerId: provider.id, providerName: provider.name })))
  const model = models.find((entry) => entry.id === modelId)
  const credentials = providers.find((provider) => provider.id === model?.providerId)?.credentials ?? []
  const numericTemperature = temperature.trim() === "" ? null : Number(temperature)
  const numericMaxTokens = maxTokens.trim() === "" ? null : Number(maxTokens)
  const numericBudget = tokenBudget.trim() === "" ? null : Number(tokenBudget)
  const numericAbsolute = absoluteTokenLimit.trim() === "" ? null : Number(absoluteTokenLimit)
  const TOKEN_BUDGET_MIN = 1000
  const TOKEN_BUDGET_MAX = 1_000_000
  const ABSOLUTE_TOKEN_LIMIT_MAX = 2_000_000
  const MAX_OUTPUT_TOKENS_MAX = 40_000
  const budgetValid = numericBudget === null || (Number.isInteger(numericBudget) && numericBudget >= TOKEN_BUDGET_MIN && numericBudget <= TOKEN_BUDGET_MAX)
  const effectiveBudget = numericBudget ?? DEFAULT_TOKEN_BUDGET
  const absoluteMaximum = Math.min(ABSOLUTE_TOKEN_LIMIT_MAX, effectiveBudget * 2)
  const absoluteValid = numericAbsolute === null || (Number.isInteger(numericAbsolute) && numericAbsolute >= TOKEN_BUDGET_MIN && numericAbsolute <= absoluteMaximum)
  const effectiveAbsolute = numericAbsolute ?? DEFAULT_ABSOLUTE_TOKEN_LIMIT
  const limitsValid = effectiveAbsolute >= effectiveBudget
  const temperatureValid = numericTemperature === null || (Number.isFinite(numericTemperature) && numericTemperature >= 0 && numericTemperature <= 1)
  const outputMinimum = Math.max(256, schemaMinimum, ...inheritedOutputs.map((entry) => entry.minimum))
  const tokensValid = numericMaxTokens === null || (Number.isInteger(numericMaxTokens) && numericMaxTokens >= outputMinimum && numericMaxTokens <= MAX_OUTPUT_TOKENS_MAX)
  const inheritedValue = inheritedOutputs.length && inheritedOutputs.every((entry) => entry.value === inheritedOutputs[0]?.value)
    ? inheritedOutputs[0]?.value : agentDefault ?? undefined
  const dirty = modelId !== (agent.configuration?.model.id ?? null)
    || credentialId !== (agent.configuration?.credential.id ?? null)
    || numericTemperature !== (agent.configuration?.temperature ?? null)
    || numericMaxTokens !== (agent.configuration?.maxTokens ?? null)
    || numericBudget !== (agent.configuration?.tokenBudget ?? null)
    || numericAbsolute !== (agent.configuration?.absoluteTokenLimit ?? null)
  const canSave = dirty && !!model && credentials.some((credential) => credential.id === credentialId)
    && temperatureValid && tokensValid && budgetValid && absoluteValid && limitsValid && !saving && !providersLoading && !providersError

  async function save() {
    if (!canSave || modelId === null || credentialId === null) return
    setSaving(true)
    setError(null)
    try {
      const updated = await saveAgentSettings(agent.agentType, modelId, credentialId, {
        temperature: numericTemperature, maxTokens: numericMaxTokens,
        ...(!suite ? { tokenBudget: numericBudget, absoluteTokenLimit: numericAbsolute } : {}),
      })
      onSaved(updated)
      onClose()
    } catch (failure) {
      setError(failure instanceof ApiError && failure.messageSource !== "client"
        ? { key: "agents.saveFailedWithDetail", detail: failure.message }
        : { key: "agents.saveFailed" })
    } finally {
      setSaving(false)
    }
  }

  const statusKey = dirty
    ? "agents.status.unsavedChanges"
    : agent.configured
      ? "agents.status.configured"
      : "agents.status.notConfigured"

  return <Drawer
    open={open}
    title={t("agents.drawer.title", { agentType: suite ? t("audit.verificationSuite") : agent.agentType })}
    description={t("agents.drawer.description")}
    onClose={() => { if (!saving) onClose() }}
    footer={<>
      <Button variant="secondary" disabled={saving} onClick={onClose}>{t("agents.drawer.cancel")}</Button>
      <Button disabled={!canSave} loading={saving} loadingText={t("agents.drawer.saving")} onClick={() => void save()}>{t("agents.drawer.saveChanges")}</Button>
    </>}
  >
    <form className="settings-agent-editor" onSubmit={(event) => { event.preventDefault(); void save() }}>
      <div className="settings-agent-drawer-summary">
        <span className="settings-agent-drawer-name">{agent.agentType}</span>
        <Badge tone={dirty ? "info" : agent.configured ? "success" : "info"}>{t(statusKey)}</Badge>
      </div>
      {(error || providersError) && <p className="settings-error" role="alert">{error ? error.detail === undefined ? t(error.key) : t(error.key, { detail: error.detail }) : providersError}</p>}
      <section className="settings-agent-editor-section">
        <h3>{t("agents.drawer.modelAccess")}</h3>
        <p className="settings-hint">{t("agents.drawer.modelAccessHint")}</p>
        <ItemSelector label={t("agents.form.model")} items={models.map((entry) => ({ id: String(entry.id), label: entry.name, detail: entry.providerName }))}
          selectedId={modelId === null ? null : String(modelId)} placeholder={t("agents.form.selectModel")} emptyText={t("agents.form.noModels")}
          onSelect={(id) => {
            const next = models.find((entry) => entry.id === Number(id))
            if (next?.providerId !== model?.providerId) setCredentialId(null)
            setModelId(Number(id)); setError(null)
          }} hasMore={false} onLoadMore={() => {}} loading={providersLoading} disabled={saving || !!providersError} />
        <ItemSelector label={t("agents.form.credential")} items={credentials.map((entry) => ({ id: String(entry.id), label: entry.name, detail: entry.apiKeyPreview }))}
          selectedId={credentialId === null ? null : String(credentialId)} placeholder={model ? t("agents.form.selectCredential") : t("agents.form.selectModelFirst")}
          emptyText={t("agents.form.noCredentialsForProvider")} onSelect={(id) => { setCredentialId(Number(id)); setError(null) }}
          hasMore={false} onLoadMore={() => {}} disabled={!model || providersLoading || saving || !!providersError} />
        <AgentAccessVerification agent={agent} disabled={dirty || saving || providersLoading || !!providersError} onUpdated={onVerified} />
      </section>
      <section className="settings-agent-editor-section">
        <h3>{t("agents.drawer.generation")}</h3>
        <p className="settings-hint">{t("agents.drawer.generationHint")}</p>
        <div className="settings-agent-parameters">
          <div className="settings-agent-parameter">
            <label className="ui-field ui-text-input">
            <span className="ui-field-label">{t("agents.drawer.temperature")}<FieldLimitHint minimum={0} maximum={1} defaultValue={0.2} /></span>
            <input className="ui-input" type="number" min="0" max="1" step="0.1" value={temperature} placeholder={t("agents.drawer.defaultPlaceholder")} disabled={saving}
              aria-invalid={!temperatureValid} onChange={(event) => { setTemperature(event.target.value); setError(null) }} />
            </label>
            <span className="settings-hint">{t("agents.drawer.temperatureHint")}</span>
          </div>
          <div className="settings-agent-parameter">
            <label className="ui-field ui-text-input">
             <span className="ui-field-label">{t("agents.drawer.maxTokens")}<FieldLimitHint minimum={outputMinimum} maximum={MAX_OUTPUT_TOKENS_MAX} defaultValue={inheritedValue} /></span>
             <input className="ui-input" type="number" min={outputMinimum} max={MAX_OUTPUT_TOKENS_MAX} step="1" value={maxTokens}
               placeholder={inheritedValue === undefined ? t("agents.drawer.defaultPlaceholder") : String(inheritedValue)} disabled={saving}
              aria-invalid={!tokensValid} onChange={(event) => { setMaxTokens(event.target.value); setError(null) }} />
            </label>
             <span className="settings-hint">{t("agents.drawer.maxTokensHint")}</span>
             {inheritanceLoading && <span className="settings-hint">{t("agents.drawer.outputInheritanceLoading")}</span>}
             {inheritanceError && <span className="settings-error" role="alert">{t("agents.drawer.outputInheritanceError")}</span>}
             {!inheritanceLoading && !inheritanceError && inheritedOutputs.map(({ attribute, value }) => <span className="settings-hint" key={attribute}>
               {t(numericMaxTokens === null ? "agents.drawer.outputInherited" : "agents.drawer.outputOverridden", {
                 category: attribute === "maintainability" ? t("audit.allAgents") : attribute === "security" ? t("audit.security") : t("audit.functionalAdequacy"),
                 value: formatNumber(numericMaxTokens ?? value), inherited: formatNumber(value),
               })}
             </span>)}
          </div>
        </div>
        {!temperatureValid && <p className="settings-error" role="alert">{t("agents.drawer.temperatureInvalid")}</p>}
        {!tokensValid && <p className="settings-error" role="alert">{t("agents.drawer.maxTokensInvalid")}</p>}
      </section>
      {!suite && <section className="settings-agent-editor-section">
        <h3>{t("agents.drawer.tokenBudget")}</h3>
        <p className="settings-hint">{t("agents.drawer.tokenBudgetHint")}</p>
        <div className="settings-agent-parameters">
          <div className="settings-agent-parameter">
          <label className="ui-field ui-text-input">
            <span className="ui-field-label">{t("agents.drawer.initialBudget")}<FieldLimitHint minimum={TOKEN_BUDGET_MIN} maximum={TOKEN_BUDGET_MAX} defaultValue={DEFAULT_TOKEN_BUDGET} /></span>
             <input className="ui-input" type="number" min={TOKEN_BUDGET_MIN} max={TOKEN_BUDGET_MAX} step="1" value={tokenBudget} placeholder={t("agents.drawer.initialBudgetPlaceholder", { default: formatNumber(DEFAULT_TOKEN_BUDGET) })} disabled={saving}
              aria-invalid={!budgetValid || !limitsValid} onChange={(event) => { setTokenBudget(event.target.value); setError(null) }} />
          </label>
          <span className="settings-hint">{t("agents.drawer.initialBudgetHint", { default: formatNumber(DEFAULT_TOKEN_BUDGET) })}</span>
          </div>
          <div className="settings-agent-parameter">
          <label className="ui-field ui-text-input">
            <span className="ui-field-label">{t("agents.drawer.absoluteLimit")}<FieldLimitHint minimum={effectiveBudget} maximum={absoluteMaximum} defaultValue={DEFAULT_ABSOLUTE_TOKEN_LIMIT} note={t("agents.drawer.absoluteLimitRule")} /></span>
             <input className="ui-input" type="number" min={effectiveBudget} max={absoluteMaximum} step="1" value={absoluteTokenLimit} placeholder={t("agents.drawer.absoluteLimitPlaceholder", { default: formatNumber(DEFAULT_ABSOLUTE_TOKEN_LIMIT) })} disabled={saving}
              aria-invalid={!absoluteValid || !limitsValid} onChange={(event) => { setAbsoluteTokenLimit(event.target.value); setError(null) }} />
          </label>
          <span className="settings-hint">{t("agents.drawer.absoluteLimitHint", { default: formatNumber(DEFAULT_ABSOLUTE_TOKEN_LIMIT) })}</span>
          </div>
        </div>
        {(!budgetValid || !absoluteValid) && <p className="settings-error" role="alert">{t("agents.drawer.tokenLimitsInvalid")}</p>}
        {budgetValid && absoluteValid && !limitsValid && <p className="settings-error" role="alert">{t("agents.drawer.limitsOrderInvalid")}</p>}
        {budgetValid && absoluteValid && limitsValid && <p className="settings-hint">
          {t(effectiveAbsolute === effectiveBudget ? "agents.drawer.toleranceMarginStrict" : "agents.drawer.toleranceMargin", { margin: formatNumber(effectiveAbsolute - effectiveBudget), percent: formatNumber((effectiveAbsolute - effectiveBudget) / effectiveBudget * 100, { maximumFractionDigits: 1 }) })}
        </p>}
      </section>}
      {!suite && <section className="settings-agent-editor-section">
        <div className="settings-agent-options-heading">
          <h3>{t("agents.drawer.agentOptions")}</h3>
          <Badge tone="info">{t("agents.drawer.comingSoon")}</Badge>
        </div>
        <div className="settings-agent-options-placeholder">
          <p>{t("agents.drawer.customSettings", { agentType: agent.agentType })}</p>
          <p className="settings-hint">{t("agents.drawer.agentOptionsHint")}</p>
        </div>
      </section>}
    </form>
  </Drawer>
}
