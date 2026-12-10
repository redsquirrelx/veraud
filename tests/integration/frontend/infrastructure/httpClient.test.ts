import { afterEach, describe, expect, it } from "vitest"
import { ApiError, createAiCredential, createAiModel, deleteAiCredential, deleteAiModel, getAgentExecution, listAiProviders, listVersions, registerProject, requestProjectArchitecture } from "../../../../frontend/src/infrastructure/http-client/httpClient.ts"

const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
})

function stubFetch(status: number, body?: unknown) {
  globalThis.fetch = (async () => {
    if (body === undefined) {
      return new Response(null, { status })
    }
    return new Response(JSON.stringify(body), { status })
  }) as typeof fetch
}

const providers = [{
  id: 1,
  name: "OpenAI",
  models: [{ id: 10, name: "gpt-4o", inUse: true }],
  credentials: [{ id: 20, name: "prod", apiKeyPreview: "****1234", inUse: false }],
}]

describe("listAiProviders", () => {
  it("returns the provider details", async () => {
    stubFetch(200, providers)

    expect(await listAiProviders()).toEqual(providers)
  })

  it("throws an ApiError when the backend fails", async () => {
    stubFetch(500, { message: "boom" })

    await expect(listAiProviders()).rejects.toMatchObject({ status: 500 } as Partial<ApiError>)
  })

  it("uses the fixed GET error without parsing a failed response body", async () => {
    globalThis.fetch = (async () => new Response("not JSON", { status: 503 })) as typeof fetch

    await expect(listAiProviders()).rejects.toMatchObject({ status: 503, message: "Could not load AI providers", messageSource: "client" })
  })
})

describe("createAiModel", () => {
  it("posts the name and returns the model", async () => {
    const seen: Array<{ url: string, body: unknown }> = []
    globalThis.fetch = (async (url: string, init?: { body?: string }) => {
      seen.push({ url: String(url), body: JSON.parse(init?.body ?? "{}") as unknown })
      return new Response(JSON.stringify({ id: 10, name: "gpt-4o", inUse: false }), { status: 201 })
    }) as typeof fetch

    const model = await createAiModel(1, "gpt-4o")

    expect(model).toEqual({ id: 10, name: "gpt-4o", inUse: false })
    expect(seen[0]?.url).toContain("/api/ai-providers/1/models")
    expect(seen[0]?.body).toEqual({ name: "gpt-4o" })
  })

  it("reports duplicates with the backend message", async () => {
    stubFetch(409, { message: "Model gpt-4o is already registered" })

    await expect(createAiModel(1, "gpt-4o")).rejects.toMatchObject({ status: 409, message: "Model gpt-4o is already registered", messageSource: "server" } as Partial<ApiError>)
  })

  it("uses the endpoint fallback when an error response has no message", async () => {
    stubFetch(400, {})

    await expect(createAiModel(1, "gpt-4o")).rejects.toMatchObject({ status: 400, message: "AI provider request failed", messageSource: "client" })
  })

  it("preserves JSON parsing errors for malformed mutation responses", async () => {
    globalThis.fetch = (async () => new Response("not JSON", { status: 500 })) as typeof fetch

    await expect(createAiModel(1, "gpt-4o")).rejects.toBeInstanceOf(SyntaxError)
  })
})

it("keeps the registration request timeout signal", async () => {
  let signal: AbortSignal | null | undefined
  globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    signal = init?.signal
    return new Response(JSON.stringify({ id: 1, repositoryOwner: "acme", repositoryName: "Demo", status: "QUEUED" }), { status: 201 })
  }) as typeof fetch

  await registerProject("https://github.com/acme/Demo")

  expect(signal).toBeInstanceOf(AbortSignal)
})

describe("deleteAiModel", () => {
  it("resolves on 204 without a body", async () => {
    stubFetch(204)

    await expect(deleteAiModel(1, 10)).resolves.toBeUndefined()
  })

  it("reports missing models", async () => {
    stubFetch(404, { message: "Model 10 does not exist" })

    await expect(deleteAiModel(1, 10)).rejects.toMatchObject({ status: 404 } as Partial<ApiError>)
  })
})

describe("createAiCredential", () => {
  it("posts the name and key returning only the preview", async () => {
    let request: { url: string, method: string, body: Record<string, unknown> } | undefined
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      request = { url: String(url), method: init?.method ?? "GET", body: JSON.parse(String(init?.body)) as Record<string, unknown> }
      return new Response(JSON.stringify({ id: 20, name: "prod", apiKeyPreview: "****1234", inUse: false }), { status: 201 })
    }) as typeof fetch

    const credential = await createAiCredential(3, "prod", "secret-1234")

    expect(request).toMatchObject({ method: "POST", body: { name: "prod" } })
    expect(request?.url).toContain("/api/ai-providers/3/credentials")
    expect(typeof request?.body.apiKey).toBe("string")
    expect(request?.body.apiKey).toBeTruthy()
    expect(credential.apiKeyPreview).toBe("****1234")
    expect(credential).not.toHaveProperty("apiKey")
  })
})

describe("deleteAiCredential", () => {
  it("resolves on 204 without a body", async () => {
    stubFetch(204)

    await expect(deleteAiCredential(3, 20)).resolves.toBeUndefined()
  })

  it("reports in-use credentials", async () => {
    stubFetch(409, { message: "Credential prod is assigned to an agent" })

    await expect(deleteAiCredential(3, 20)).rejects.toMatchObject({ status: 409 } as Partial<ApiError>)
  })
})

const waitingExecution = {
  id: 11,
  evaluationId: 7,
  agentType: "analyzer",
  status: "Waiting",
  result: null,
  error: null,
  inputTokens: null,
  outputTokens: null,
  createdAt: "2026-01-01",
  startedAt: null,
  finishedAt: null,
}

describe("requestProjectArchitecture", () => {
  it("posts the selected version and returns all three runs", async () => {
    const seen: Array<{ url: string, body: unknown }> = []
    const runs = {
      orientation: { ...waitingExecution, id: 21, agentType: "orientation" },
      architecture: { ...waitingExecution, id: 22, agentType: "architecture" },
      semantic_validation: { ...waitingExecution, id: 23, agentType: "semantic_validation" },
    }
    globalThis.fetch = (async (url: string, init?: { body?: string }) => {
      seen.push({ url: String(url), body: JSON.parse(init?.body ?? "{}") as unknown })
      return new Response(JSON.stringify({ versionId: 3, evaluationId: 7, executions: runs }), { status: 201 })
    }) as typeof fetch

    const response = await requestProjectArchitecture(2, "main", "a".repeat(40))

    expect(response).toEqual({ versionId: 3, evaluationId: 7, executions: runs })
    expect(seen[0]?.url).toContain("/api/projects/2/architecture")
    expect(seen[0]?.body).toEqual({ branch: "main", commitHash: "a".repeat(40) })
  })

  it("reports a missing stage configuration with the backend message", async () => {
    stubFetch(422, { message: "Agents require attention: semantic_validation" })

    await expect(requestProjectArchitecture(2, "main", "a".repeat(40))).rejects.toMatchObject({ status: 422 } as Partial<ApiError>)
  })
})

describe("getAgentExecution", () => {
  it("returns the execution by id", async () => {
    stubFetch(200, waitingExecution)

    expect(await getAgentExecution(11)).toEqual(waitingExecution)
  })

  it("throws an ApiError when the execution is unknown", async () => {
    stubFetch(404, { message: "Agent execution 11 not found" })

    await expect(getAgentExecution(11)).rejects.toMatchObject({ status: 404 } as Partial<ApiError>)
  })
})

describe("listVersions", () => {
  it("returns the analyzed versions", async () => {
    const versions = [{ id: 9, branch: "main", commitHash: "b".repeat(40), derivedStatus: "Completed" }]
    stubFetch(200, versions)

    expect(await listVersions(2)).toEqual(versions)
  })

  it("throws an ApiError for unknown projects", async () => {
    stubFetch(404, { message: "Project 4242 does not exist" })

    await expect(listVersions(4242)).rejects.toMatchObject({ status: 404 } as Partial<ApiError>)
  })
})
