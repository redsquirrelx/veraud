import { useState } from "react"
import { afterEach, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AgentAccessVerification } from "../../../../frontend/src/pages/settings/AgentAccessVerification.tsx"
import type { AgentSettings } from "../../../../frontend/src/infrastructure/http-client/httpClient.ts"
import { changeLanguage } from "../../../../frontend/src/shared/i18n/index.ts"

const agent: AgentSettings = { agentType: "analyzer", qualityAttributes: [], workflowIds: [], configured: true, configuration: {
  model: { id: 1, name: "model", providerId: 1, providerName: "OpenAI" },
  credential: { id: 2, name: "credential", providerId: 1, providerName: "OpenAI" },
  temperature: null, maxTokens: null,
}, verification: { status: "not_verified", checkedAt: null, message: null } }

function Verification() {
  const [current, setCurrent] = useState(agent)
  return <AgentAccessVerification agent={current} disabled={false} onUpdated={setCurrent} />
}

afterEach(() => vi.unstubAllGlobals())

it.each([
  ["access_denied", "The provider rejected the credential", "El proveedor rechazó la credencial"],
  ["provider_unavailable", "The provider is temporarily unavailable", "El proveedor no está disponible temporalmente"],
  ["timeout", "The verification timed out", "Se agotó el tiempo de la comprobación"],
])("shows the persisted %s category in the current language and clears it after retry", async (reason, english, spanish) => {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ ...agent, verification: {
      status: "failed", checkedAt: "2026-10-21T00:00:00Z", message: "Controlled backend message", reason,
    } })))
    .mockResolvedValueOnce(new Response(JSON.stringify({ ...agent, verification: {
      status: "verified", checkedAt: "2026-10-21T00:00:01Z", message: null,
    } }))))
  const user = userEvent.setup()
  render(<Verification />)
  await user.click(screen.getByRole("button", { name: "Verify access" }))
  expect(await screen.findByRole("alert")).toHaveTextContent(english!)
  await changeLanguage("es")
  expect(screen.getByRole("alert")).toHaveTextContent(spanish!)
  await user.click(screen.getByRole("button", { name: "Verificar acceso" }))
  expect(await screen.findByText("Verificado")).toBeVisible()
  expect(screen.queryByRole("alert")).toBeNull()
  await changeLanguage("en")
})

it("shows failed access and can retry to verified", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ ...agent, verification: { status: "failed", checkedAt: "2026-10-12T00:00:00Z", message: "Model access denied" } }), { status: 200 }))
    .mockResolvedValueOnce(new Response(JSON.stringify({ ...agent, verification: { status: "verified", checkedAt: "2026-10-12T00:00:00Z", message: null } }), { status: 200 }))
  vi.stubGlobal("fetch", fetch)
  const user = userEvent.setup()
  render(<Verification />)
  expect(screen.getByText("Not verified")).toBeDefined()
  await user.click(screen.getByRole("button", { name: "Verify access" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("Model access denied")
  expect(screen.getByText("Needs attention")).toBeDefined()
  await user.click(screen.getByRole("button", { name: "Verify access" }))
  expect(await screen.findByText("Verified")).toBeDefined()
  expect(screen.queryByRole("alert")).toBeNull()
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/agent-settings/analyzer/verify"), { method: "POST" })
})

it("requires saved assignments before verifying", () => {
  render(<AgentAccessVerification agent={agent} disabled onUpdated={() => {}} />)
  expect(screen.getByRole("button", { name: "Verify access" })).toBeDisabled()
  expect(screen.getByText("Save your changes before verifying access.")).toBeDefined()
})

it("translates verification chrome to Spanish", async () => {
  await changeLanguage("es")
  render(<AgentAccessVerification agent={agent} disabled onUpdated={() => {}} />)
  expect(screen.getByRole("button", { name: "Verificar acceso" })).toBeDisabled()
  expect(screen.getByText("Sin verificar")).toBeDefined()
  expect(screen.getByText("Guarda los cambios antes de verificar el acceso.")).toBeDefined()
  await changeLanguage("en")
})

it("translates verification failures to Spanish keeping backend details", async () => {
  const fetch = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ message: "access denied by provider" }), { status: 403 }))
  vi.stubGlobal("fetch", fetch)
  await changeLanguage("es")
  const user = userEvent.setup()
  render(<Verification />)
  await user.click(screen.getByRole("button", { name: "Verificar acceso" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo verificar el acceso del modelo: access denied by provider")
  await changeLanguage("en")
})
