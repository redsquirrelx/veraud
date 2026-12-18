import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AgentSettingsCard } from "../../../../frontend/src/pages/settings/AgentSettingsCard.tsx"
import type { AgentSettings, AiProviderDetail } from "../../../../frontend/src/infrastructure/http-client/httpClient.ts"
import { changeLanguage } from "../../../../frontend/src/shared/i18n/index.ts"

const providers: AiProviderDetail[] = [
  { id: 1, name: "OpenAI", models: [{ id: 10, name: "model-a", inUse: false }, { id: 11, name: "model-b", inUse: false }], credentials: [{ id: 20, name: "openai-key", apiKeyPreview: "****1234", inUse: false }] },
  { id: 2, name: "Google", models: [{ id: 12, name: "model-c", inUse: false }], credentials: [{ id: 21, name: "google-key", apiKeyPreview: "****5678", inUse: false }] },
]
const savedAgent: AgentSettings = {
  agentType: "dummy", qualityAttributes: [], workflowIds: [], configured: true,
  configuration: {
    model: { id: 12, name: "model-c", providerId: 2, providerName: "Google" },
    credential: { id: 21, name: "google-key", providerId: 2, providerName: "Google" },
    temperature: null, maxTokens: null,
  },
}

function EditableCard() {
  const [agent, setAgent] = useState<AgentSettings>({ agentType: "dummy", qualityAttributes: [], workflowIds: [], configured: false, configuration: null })
  return <AgentSettingsCard agent={agent} providers={providers} providersLoading={false} onSaved={setAgent} onVerified={setAgent} onConfigure={() => {}} />
}

afterEach(() => vi.unstubAllGlobals())

describe("AgentSettingsCard", () => {
  it("allows applying unchanged root access to a mixed category through the bulk endpoint", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify([savedAgent]), { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    const onCategorySaved = vi.fn()
    render(<AgentSettingsCard agent={savedAgent} providers={providers} providersLoading={false} qualityAttribute="server_quality"
      categoryMixed onCategorySaved={onCategorySaved} onSaved={() => {}} onVerified={() => {}} onConfigure={() => {}} />)
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }))
    await waitFor(() => expect(onCategorySaved).toHaveBeenCalledWith([savedAgent]))
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/agent-settings/categories/server_quality"), expect.objectContaining({
      method: "PUT", body: JSON.stringify({ modelId: 12, credentialId: 21 }),
    }))
  })

  it("verifies shared access through its effective owner and omits controls for deterministic agents", async () => {
    const shared = { ...savedAgent, requiresModel: true, modelConfigurationAgentType: "security" }
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(shared), { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    const props = { providers, providersLoading: false, onSaved: () => {}, onVerified: () => {}, onConfigure: () => {} }
    const { rerender } = render(<AgentSettingsCard {...props} agent={shared} />)
    expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull()
    expect(screen.getByText(/configured for security/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Verify access" }))
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/dummy/verify"), { method: "POST" })
    rerender(<AgentSettingsCard {...props} agent={{ ...savedAgent, requiresModel: false, modelConfigurationAgentType: null }} />)
    expect(screen.queryByRole("button", { name: "Verify access" })).toBeNull()
    expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull()
  })

  it("filters credentials, clears them on provider changes, retains them for same-provider models and saves", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(savedAgent), { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    const user = userEvent.setup()
    render(<EditableCard />)
    expect(screen.getByRole("button", { name: "Select a model first" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "Select a model..." }))
    await user.click(screen.getByRole("option", { name: /model-a/ }))
    await user.click(screen.getByRole("button", { name: "Select a credential..." }))
    expect(screen.queryByRole("option", { name: /google-key/ })).toBeNull()
    await user.click(screen.getByRole("option", { name: /openai-key/ }))
    await user.click(screen.getByRole("button", { name: "model-a" }))
    await user.click(screen.getByRole("option", { name: /model-b/ }))
    expect(screen.getByRole("button", { name: "openai-key" })).toBeEnabled()
    await user.click(screen.getByRole("button", { name: "model-b" }))
    await user.click(screen.getByRole("option", { name: /model-c/ }))
    expect(screen.getByRole("button", { name: "Select a credential..." })).toBeDefined()
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "Select a credential..." }))
    expect(screen.queryByRole("option", { name: /openai-key/ })).toBeNull()
    await user.click(screen.getByRole("option", { name: /google-key/ }))
    await user.click(screen.getByRole("button", { name: "Save changes" }))
    expect(await screen.findByRole("status")).toHaveTextContent("Configuration saved.")
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/agent-settings/dummy"), expect.objectContaining({
      method: "PUT", body: JSON.stringify({ modelId: 12, credentialId: 21 }),
    }))
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled()
    expect(screen.getByText("Configured")).toBeDefined()
  })

  it("keeps selections on failure and disables controls while saving", async () => {
    let resolve!: (response: Response) => void
    const fetch = vi.fn().mockImplementation(() => new Promise<Response>((done) => { resolve = done }))
    vi.stubGlobal("fetch", fetch)
    const user = userEvent.setup()
    render(<EditableCard />)
    await user.click(screen.getByRole("button", { name: "Select a model..." }))
    await user.click(screen.getByRole("option", { name: /model-c/ }))
    await user.click(screen.getByRole("button", { name: "Select a credential..." }))
    await user.click(screen.getByRole("option", { name: /google-key/ }))
    await user.click(screen.getByRole("button", { name: "Save changes" }))
    expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled()
    expect(screen.getByRole("button", { name: "model-c" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "google-key" })).toBeDisabled()
    resolve(new Response(JSON.stringify({ message: "Credential no longer exists" }), { status: 422 }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Credential no longer exists")
    expect(screen.getByRole("button", { name: "model-c" })).toBeEnabled()
    expect(screen.getByRole("button", { name: "google-key" })).toBeEnabled()
    await waitFor(() => expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled())
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})

describe("AgentSettingsCard Spanish", () => {
  afterEach(async () => {
    await changeLanguage("en")
  })

  it("translates status, selectors and actions to Spanish", async () => {
    await changeLanguage("es")
    render(<AgentSettingsCard agent={{ agentType: "dummy", qualityAttributes: [], workflowIds: [], configured: false, configuration: null }} providers={providers} providersLoading={false} onSaved={() => {}} onVerified={() => {}} onConfigure={() => {}} />)

    expect(screen.getByText("Sin configurar")).toBeDefined()
    expect(screen.getByRole("button", { name: "Selecciona un modelo…" })).toBeDefined()
    expect(screen.getByRole("button", { name: "Selecciona primero un modelo" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Configurar dummy" })).toBeDefined()
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeDisabled()
    expect(screen.getByText(/Presupuesto inicial/)).toBeDefined()
  })
})
