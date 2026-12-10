import { after, before, describe, it } from "node:test"
import assert from "node:assert/strict"
import { execSync } from "node:child_process"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { AddressInfo } from "node:net"
import { buildApp } from "../../../../backend/src/app.js"
import { AiProviderRepository } from "../../../../backend/src/modules/ai-provider/ai-provider.repository.js"
import { SEEDED_AI_MODELS } from "../../../../backend/src/modules/ai-provider/ai-provider.service.js"
import { auditResponseSerialization } from "../../../../backend/src/tests/helpers/responseSerializationAudit.js"

const backendRoot = fileURLToPath(new URL("../../../../backend", import.meta.url))

function freshDatabase(): string {
  const dir = mkdtempSync(join(tmpdir(), "veraud-ai-test-"))
  const url = `file:${join(dir, "test.db")}`
  execSync("pnpm prisma migrate deploy", {
    cwd: backendRoot,
    env: { ...process.env, DATABASE_URL: url },
    stdio: "ignore",
  })
  return url
}

const noopRunner = {
  enqueue: async () => ({ status: "Succeded", exitCode: 0, logTrail: "" }),
}

describe("ai providers API", () => {
  let baseUrl = ""
  let close = async () => {}
  let db: Awaited<ReturnType<typeof buildApp>>["db"]

  before(async () => {
    const built = await buildApp({
      databaseUrl: freshDatabase(),
      workspaceDir: mkdtempSync(join(tmpdir(), "veraud-ai-ws-")),
      silent: true,
      makeRunner: () => noopRunner,
    })
    const { app } = built
    db = built.db

    auditResponseSerialization(app)
    await app.listen({ port: 0, host: "127.0.0.1" })

    const address = app.server.address() as AddressInfo
    baseUrl = `http://127.0.0.1:${address.port}`

    close = async () => {
      await app.close()
      await db.$disconnect()
    }
  })

  after(async () => {
    await close()
  })

  it("seeds OpenAI, Anthropic, Google and Groq", async () => {
    const response = await fetch(`${baseUrl}/api/ai-providers`)
    const providers = await response.json() as Array<{ name: string }>

    assert.equal(response.status, 200)
    assert.deepEqual(providers.map((provider) => provider.name), ["Anthropic", "Google", "Groq", "OpenAI"])
  })

  it("seeds both Gemini Flash Lite models under Google and remains idempotent", async () => {
    const providers = await (await fetch(`${baseUrl}/api/ai-providers`)).json() as Array<{
      id: number
      name: string
      models: Array<{ id: number; name: string }>
    }>
    const google = providers.find((provider) => provider.name === "Google")
    assert.ok(google)
    assert.deepEqual(google.models.map((model) => model.name), ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite"])

    const seededModelIds = google.models.map((model) => model.id)
    await db.aiModel.create({ data: { aiProviderId: google.id, name: "custom-google-model" } })
    await new AiProviderRepository(db).ensureModelsSeeded(SEEDED_AI_MODELS)

    const models = await db.aiModel.findMany({ where: { aiProviderId: google.id }, orderBy: { name: "asc" } })
    assert.deepEqual(models.map((model) => model.name), [
      "custom-google-model",
      "gemini-3.1-flash-lite",
      "gemini-3.5-flash-lite",
    ])
    assert.deepEqual(models.filter((model) => model.name.startsWith("gemini-")).map((model) => model.id), seededModelIds)
  })

  it("allows browser deletes through CORS", async () => {
    const preflight = await fetch(`${baseUrl}/api/ai-providers/1/models/1`, {
      method: "OPTIONS",
      headers: { Origin: "http://localhost:7500", "Access-Control-Request-Method": "DELETE" },
    })

    assert.ok((preflight.headers.get("access-control-allow-methods") ?? "").includes("DELETE"))
  })

  it("manages models scoped by provider", async () => {
    const providers = await (await fetch(`${baseUrl}/api/ai-providers`)).json() as Array<{ id: number, name: string }>
    const openai = providers.find((provider) => provider.name === "OpenAI")
    assert.ok(openai)

    const created = await fetch(`${baseUrl}/api/ai-providers/${openai?.id}/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "gpt-4o" }),
    })
    assert.equal(created.status, 201)

    const duplicate = await fetch(`${baseUrl}/api/ai-providers/${openai?.id}/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "gpt-4o" }),
    })
    assert.equal(duplicate.status, 409)

    const invalid = await fetch(`${baseUrl}/api/ai-providers/${openai?.id}/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "bad name!" }),
    })
    assert.equal(invalid.status, 400)

    const missing = await fetch(`${baseUrl}/api/ai-providers/9999/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "gpt-4o" }),
    })
    assert.equal(missing.status, 404)

    const detail = await (await fetch(`${baseUrl}/api/ai-providers/${openai?.id}`)).json() as { models: Array<{ id: number, name: string, inUse: boolean }> }
    assert.deepEqual(detail.models.map((model) => model.name), ["gpt-4o"])
    assert.deepEqual(detail.models.map((model) => model.inUse), [false])

    const modelId = detail.models[0]?.id
    assert.ok(modelId)

    const updated = await fetch(`${baseUrl}/api/ai-providers/${openai?.id}/models/${modelId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "gpt-4.1" }),
    })
    assert.equal(updated.status, 200)
    assert.deepEqual(await updated.json(), { id: modelId, name: "gpt-4.1", inUse: false })

    const wrongProvider = await fetch(`${baseUrl}/api/ai-providers/9999/models/${modelId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "other" }),
    })
    assert.equal(wrongProvider.status, 404)

    const removed = await fetch(`${baseUrl}/api/ai-providers/${openai?.id}/models/${modelId}`, { method: "DELETE" })
    assert.equal(removed.status, 204)

    const retry = await fetch(`${baseUrl}/api/ai-providers/${openai?.id}/models/${modelId}`, { method: "DELETE" })
    assert.equal(retry.status, 404)
  })

  it("manages credentials without ever exposing the full key", async () => {
    const providers = await (await fetch(`${baseUrl}/api/ai-providers`)).json() as Array<{ id: number, name: string }>
    const google = providers.find((provider) => provider.name === "Google")
    assert.ok(google)

    const createdResponse = await fetch(`${baseUrl}/api/ai-providers/${google?.id}/credentials`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "prod", apiKey: "secret-1234" }),
    })
    const created = await createdResponse.json() as { id: number, name: string, apiKeyPreview: string, inUse: boolean }
    assert.equal(createdResponse.status, 201)
    assert.equal(created.apiKeyPreview, "****1234")
    assert.equal(created.inUse, false)
    assert.ok(!("apiKey" in created))

    const listed = await (await fetch(`${baseUrl}/api/ai-providers/${google?.id}`)).json() as { credentials: Array<{ name: string, apiKeyPreview: string, inUse: boolean, apiKey?: string }> }
    assert.equal(listed.credentials[0]?.apiKeyPreview, "****1234")
    assert.equal(listed.credentials[0]?.inUse, false)
    assert.ok(!("apiKey" in (listed.credentials[0] ?? {})))

    const renamed = await fetch(`${baseUrl}/api/ai-providers/${google?.id}/credentials/${created.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "production" }),
    })
    assert.equal(renamed.status, 200)
    assert.deepEqual(await renamed.json(), { id: created.id, name: "production", apiKeyPreview: "****1234", inUse: false })

    const replaced = await fetch(`${baseUrl}/api/ai-providers/${google?.id}/credentials/${created.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "production", apiKey: "new-5678" }),
    })
    assert.equal(replaced.status, 200)
    assert.deepEqual(await replaced.json(), { id: created.id, name: "production", apiKeyPreview: "****5678", inUse: false })

    const refreshed = await (await fetch(`${baseUrl}/api/ai-providers/${google?.id}`)).json() as { credentials: Array<{ name: string, apiKeyPreview: string, apiKey?: string }> }
    assert.deepEqual(refreshed.credentials, [{ id: created.id, name: "production", apiKeyPreview: "****5678", inUse: false }])

    const duplicate = await fetch(`${baseUrl}/api/ai-providers/${google?.id}/credentials`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "production", apiKey: "other-5678" }),
    })
    assert.equal(duplicate.status, 409)

    const removed = await fetch(`${baseUrl}/api/ai-providers/${google?.id}/credentials/${created.id}`, { method: "DELETE" })
    assert.equal(removed.status, 204)
  })
})
