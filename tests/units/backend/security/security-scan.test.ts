import { afterEach, describe, it } from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import Fastify from "fastify"
import type { PrismaClient } from "../../../../backend/src/generated/prisma/client.js"
import { registerApiSchemas } from "../../../../backend/src/infrastructure/openapi/registerApiSchemas.js"
import { registerSecurityScanRoutes, SecurityScanService } from "../../../../backend/src/modules/security-scan/security-scan.controller.js"

const runId = "a".repeat(32)
const originalFetch = globalThis.fetch
const originalArtifactDir = process.env.VERAUD_ARTIFACT_DIR

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalArtifactDir === undefined) delete process.env.VERAUD_ARTIFACT_DIR
  else process.env.VERAUD_ARTIFACT_DIR = originalArtifactDir
})

async function harness() {
  const root = await mkdtemp(join(tmpdir(), "veraud-security-scan-"))
  await mkdir(join(root, runId), { recursive: true })
  await writeFile(join(root, runId, "security-scan.json"), JSON.stringify({ sha256: "digest", findings: [] }))
  process.env.VERAUD_ARTIFACT_DIR = root
  const db = { agentExecution: { findFirst: async ({ where }: { where: { id: number, evaluation: { projectVersion: { projectId: number } } } }) =>
    where.id === 12 && where.evaluation.projectVersion.projectId === 9
      ? { result: JSON.stringify({ run_id: runId, attributes: ["security"] }) } : null } } as unknown as PrismaClient
  const app = Fastify({ logger: false })
  registerApiSchemas(app)
  registerSecurityScanRoutes(app, new SecurityScanService(db, "http://localhost:7502", root))
  return app
}

describe("security-scan routes", () => {
  it("forwards only the run id to agent-server and returns the deterministic summary", async () => {
    const requested: string[] = []
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      requested.push(String(url))
      assert.equal(init?.method, "POST")
      assert.equal(init?.body, "{}")
      return new Response(JSON.stringify({ run_id: runId, status: "scanned", sha256: "digest", findings: [] }), { status: 200 })
    }) as typeof fetch
    const app = await harness()
    const result = await app.inject({ method: "POST", url: "/api/projects/9/audits/12/security-scan" })
    assert.equal(result.statusCode, 200)
    assert.equal(result.json().sha256, "digest")
    assert.deepEqual(requested, [`http://localhost:7502/api/audits/${runId}/security-scan`])
  })

  it("rejects an audit from another project and downloads the stored JSON", async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ status: "not_run" }), { status: 200 })) as typeof fetch
    const app = await harness()
    const denied = await app.inject({ method: "POST", url: "/api/projects/8/audits/12/security-scan" })
    assert.equal(denied.statusCode, 404)
    const downloaded = await app.inject({ method: "GET", url: "/api/projects/9/audits/12/security-scan.json" })
    assert.equal(downloaded.statusCode, 200)
    assert.equal(downloaded.json().sha256, "digest")
  })
})
