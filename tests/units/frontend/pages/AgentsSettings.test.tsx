import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AgentsSettings } from "../../../../frontend/src/pages/settings/AgentsSettings.tsx"
import { changeLanguage } from "../../../../frontend/src/shared/i18n/index.ts"

afterEach(() => vi.unstubAllGlobals())

describe("AgentsSettings", () => {
  it("configures shared verification-suite generation from the audit tab without fake budget controls", async () => {
    const agent = { agentType: "verification_suite", name: "Verification Suite", role: "verification_suite",
      requiresModel: true, modelConfigurationAgentType: "verification_suite", availability: "available",
      executionModes: ["internal"], qualityAttributes: [], workflowIds: ["verification-suite"],
      configured: true, configuration: {
        model: { id: 1, name: "suite-model", providerId: 1, providerName: "OpenAI" },
        credential: { id: 2, name: "suite-key", providerId: 1, providerName: "OpenAI" },
        temperature: 0, maxTokens: 4000,
      } }
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([agent]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...agent, configuration: { ...agent.configuration, maxTokens: 24000 } }), { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    render(<AgentsSettings qualityCategories modelAccessOnly providers={[{ id: 1, name: "OpenAI",
      models: [{ id: 1, name: "suite-model", inUse: true }], credentials: [{ id: 2, name: "suite-key", apiKeyPreview: "****1234", inUse: true }] }]} />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole("button", { name: "Configure Verification Suite" }))
    const drawer = within(screen.getByRole("dialog", { name: "Configure Verification Suite" }))
    expect(drawer.getAllByRole("spinbutton")).toHaveLength(2)
    const output = drawer.getByRole("spinbutton", { name: /Maximum output tokens per call/ })
    await user.clear(output)
    await user.type(output, "24000")
    await user.click(drawer.getByRole("button", { name: "Save changes" }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(fetch.mock.calls[1]?.[0]).toContain("/api/agent-settings/verification_suite")
    expect(JSON.parse(String(fetch.mock.calls[1]?.[1]?.body))).toEqual({ modelId: 1, credentialId: 2, temperature: 0, maxTokens: 24000 })
  })

  it("renders discovered types including unconfigured agents and shows saved configuration", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify([
      { agentType: "analyzer", configured: true, configuration: {
        model: { id: 1, name: "example", providerId: 1, providerName: "OpenAI" },
        credential: { id: 2, name: "production", providerId: 1, providerName: "OpenAI" },
        temperature: 0, maxTokens: 1024,
      } },
      { agentType: "new-agent", configured: false, configuration: null },
    ]), { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    const user = userEvent.setup()
    render(<AgentsSettings providers={[{ id: 1, name: "OpenAI", models: [{ id: 1, name: "example", inUse: true }], credentials: [{ id: 2, name: "production", apiKeyPreview: "****1234", inUse: true }] }]} />)
    expect(await screen.findByRole("heading", { name: "new-agent" })).toBeDefined()
    expect(screen.getByText("Not configured")).toBeDefined()
    expect(screen.getByText("Configured")).toBeDefined()
    expect(fetch.mock.calls[0]?.[0]).toContain("/api/agent-settings")
    await user.click(screen.getByRole("button", { name: "Configure analyzer" }))
    const drawer = screen.getByRole("dialog", { name: "Configure analyzer" })
    expect(within(drawer).getByRole("button", { name: "example" })).toBeEnabled()
    expect(within(drawer).getByRole("button", { name: "production" })).toBeEnabled()
    expect(within(drawer).getByRole("spinbutton", { name: /Temperature/ })).toHaveValue(0)
    expect(within(drawer).getByRole("spinbutton", { name: /Maximum output tokens per call/ })).toHaveValue(1024)
    expect(within(drawer).getByRole("button", { name: "Save changes" })).toBeDisabled()
  })

  it("shows catalog failures and reloads on retry", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "Could not load agent settings" }), { status: 500 }))
      .mockResolvedValueOnce(new Response("[]", { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    render(<AgentsSettings />)
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load agent settings")
    await userEvent.click(screen.getByRole("button", { name: "Retry" }))
    expect(await screen.findByText("No agent types are declared in the backend.")).toBeDefined()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("edits and saves drawer selections and generation parameters, retaining values on failure", async () => {
    const configuration = {
      model: { id: 1, name: "example", providerId: 1, providerName: "OpenAI" },
      credential: { id: 2, name: "production", providerId: 1, providerName: "OpenAI" },
      temperature: 0.5, maxTokens: 1024,
    }
    const updated = { agentType: "analyzer", configured: true, configuration: {
      ...configuration, model: { ...configuration.model, id: 3, name: "new-model" }, temperature: 0, maxTokens: null,
    } }
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([{ agentType: "analyzer", configured: true, configuration }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "Save failed" }), { status: 500 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(updated), { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    const onSaved = vi.fn()
    const user = userEvent.setup()
    render(<AgentsSettings providers={[{ id: 1, name: "OpenAI", models: [{ id: 1, name: "example", inUse: true }, { id: 3, name: "new-model", inUse: false }], credentials: [{ id: 2, name: "production", apiKeyPreview: "****1234", inUse: true }] }]} onAssignmentsSaved={onSaved} />)
    await user.click(await screen.findByRole("button", { name: "Configure analyzer" }))
    const drawer = within(screen.getByRole("dialog", { name: "Configure analyzer" }))
    await user.click(drawer.getByRole("button", { name: "example" }))
    await user.click(screen.getByRole("option", { name: /new-model/ }))
    const temperature = drawer.getByRole("spinbutton", { name: /Temperature/ })
    await user.clear(temperature)
    await user.type(temperature, "3")
    expect(drawer.getByRole("button", { name: "Save changes" })).toBeDisabled()
    await user.clear(temperature)
    await user.type(temperature, "0")
    await user.clear(drawer.getByRole("spinbutton", { name: /Maximum output tokens per call/ }))
    await user.click(drawer.getByRole("button", { name: "Save changes" }))
    expect(await drawer.findByRole("alert")).toHaveTextContent("Save failed")
    expect(temperature).toHaveValue(0)
    expect(onSaved).not.toHaveBeenCalled()
    await user.click(drawer.getByRole("button", { name: "Save changes" }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(updated))
    expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining("/api/agent-settings/analyzer"), expect.objectContaining({
      method: "PUT", body: JSON.stringify({ modelId: 3, credentialId: 2, temperature: 0, maxTokens: null, tokenBudget: null, absoluteTokenLimit: null }),
    }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(screen.getByRole("button", { name: "new-model" })).toBeDefined()
    await user.click(screen.getByRole("button", { name: "Configure analyzer" }))
    expect(within(screen.getByRole("dialog")).getByRole("spinbutton", { name: /Temperature/ })).toHaveValue(0)
    expect(within(screen.getByRole("dialog")).getByRole("spinbutton", { name: /Maximum output tokens per call/ })).toHaveValue(null)
  })

  it("cancels requests when leaving the agents section", async () => {
    const fetch = vi.fn().mockImplementation(() => new Promise(() => {}))
    vi.stubGlobal("fetch", fetch)
    const { unmount } = render(<AgentsSettings />)
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce())
    const signal = fetch.mock.calls[0]?.[1].signal as AbortSignal
    expect(signal.aborted).toBe(false)
    unmount()
    expect(signal.aborted).toBe(true)
  })
})

describe("AgentsSettings Spanish", () => {
  afterEach(async () => {
    await changeLanguage("en")
  })

  it("translates headings, statuses and the drawer to Spanish", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify([
      { agentType: "analyzer", configured: false, configuration: null },
    ]), { status: 200 }))
    vi.stubGlobal("fetch", fetch)
    await changeLanguage("es")
    const user = userEvent.setup()
    render(<AgentsSettings providers={[{ id: 1, name: "OpenAI", models: [{ id: 1, name: "example", inUse: true }], credentials: [{ id: 2, name: "production", apiKeyPreview: "****1234", inUse: true }] }]} />)

    expect(await screen.findByRole("heading", { name: "Configuración de agentes" })).toBeDefined()
    expect(screen.getByText("Sin configurar")).toBeDefined()
    await user.click(screen.getByRole("button", { name: "Configurar analyzer" }))
    const drawer = screen.getByRole("dialog", { name: "Configurar analyzer" })
    expect(within(drawer).getByText("Modelo y acceso")).toBeDefined()
    expect(within(drawer).getByText("Parámetros de generación")).toBeDefined()
    expect(within(drawer).getByRole("spinbutton", { name: "Temperatura" })).toBeDefined()
    expect(within(drawer).getByRole("button", { name: "Guardar cambios" })).toBeDisabled()
  })

  it("translates catalog failures to Spanish keeping backend details", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ message: "backend exploded" }), { status: 500 }))
    vi.stubGlobal("fetch", fetch)
    await changeLanguage("es")
    render(<AgentsSettings />)

    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo cargar la configuración de agentes: backend exploded")
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeDefined()
  })
})
