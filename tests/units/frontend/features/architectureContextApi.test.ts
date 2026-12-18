import { afterEach, describe, expect, it, vi } from "vitest"
import { preflightArchitectureContext, startArchitectureContext } from "../../../../frontend/src/features/project-management/architectureContextApi.ts"
import { ProjectPipelineError } from "../../../../frontend/src/features/project-management/projectPipelineErrors.ts"

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original })

describe("architecture context launch", () => {
  it("identifies model/credential configuration rejection without displaying backend/provider details", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "private detail",
      agents: [{ agentType: "architecture_context", reason: "Missing model and credential" }],
    }), { status: 422 }))
    const pending = preflightArchitectureContext({ projectId: 2, branch: "main", commitHash: "a".repeat(40) }, new AbortController().signal)
    await expect(pending).rejects.toBeInstanceOf(ProjectPipelineError)
    await expect(pending).rejects.toMatchObject({ labelKey: "analyze.pipeline.contextConfigurationError" })
  })

  it("does not call other 422 responses a credential problem", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "Already running" }), { status: 422 }))
    await expect(preflightArchitectureContext({ projectId: 2, branch: "main", commitHash: "a".repeat(40) }, new AbortController().signal))
      .rejects.toMatchObject({ status: 422, messageSource: "client" })
  })

  it("keeps the preflight token out of query parameters and sends it with the bound project target", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ token: "x".repeat(43) }), { status: 200 }))
    const context = { projectId: 2, branch: "main", commitHash: "a".repeat(40) }
    const token = await preflightArchitectureContext(context)
    expect(token).toBe("x".repeat(43))
    expect(globalThis.fetch).toHaveBeenCalledWith(expect.stringContaining("/architecture-context/preflight"), expect.objectContaining({
      method: "POST", body: JSON.stringify({ project: context }),
    }))

    const execution = { id: 3 } as never
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(execution), { status: 201 }))
    await startArchitectureContext(context, token)
    expect(globalThis.fetch).toHaveBeenCalledWith(expect.stringContaining("/api/agent-executions/direct"), expect.objectContaining({
      method: "POST", body: JSON.stringify({ agentType: "architecture_context", project: context, preflightToken: token }),
    }))
  })
})
