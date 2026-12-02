import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { FastifyInstance } from "fastify"
import type { PrismaClient } from "../../generated/prisma/client.js"
import { errorResponses } from "../../infrastructure/openapi/routeSchemas.js"

const params = {
  type: "object", required: ["id", "auditId"], properties: {
    id: { type: "string", pattern: "^[0-9]+$" },
    auditId: { type: "string", pattern: "^[0-9]+$" },
  },
} as const

const response = { 200: { type: "object", additionalProperties: true }, ...errorResponses([400, 404, 409, 422, 503]) }

export class SecurityScanError extends Error {
  constructor(message: string, readonly status: number) { super(message) }
}

/** Additive HTTP surface for the deterministic SAST runner in agent-server. */
export class SecurityScanService {
  constructor(private db: PrismaClient, private serverUrl: string | undefined, private workspaceDir: string) {}

  private async auditRun(projectId: number, auditId: number) {
    const row = await this.db.agentExecution.findFirst({
      where: { id: auditId, evaluation: { projectVersion: { projectId } } },
      select: { result: true },
    })
    if (!row) throw new SecurityScanError("Audit not found for this project", 404)
    let runId: unknown = null
    try { runId = (JSON.parse(row.result ?? "null") as { run_id?: unknown } | null)?.run_id } catch { /* legacy rows */ }
    if (typeof runId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(runId)) {
      throw new SecurityScanError("Audit has no usable agent-server run id", 409)
    }
    return runId
  }

  private async remote(runId: string, method: "GET" | "POST") {
    let response: Response
    const init: RequestInit = { method, signal: AbortSignal.timeout(120000) }
    if (method === "POST") { init.headers = { "content-type": "application/json" }; init.body = "{}" }
    try {
      response = await fetch(`${(this.serverUrl ?? "http://localhost:7502").replace(/\/$/, "")}/api/audits/${encodeURIComponent(runId)}/security-scan`, init)
    } catch {
      throw new SecurityScanError("Could not reach the agent-server security scanner", 503)
    }
    let body: unknown = null
    try { body = await response.json() } catch { /* non-JSON error */ }
    const detail = body !== null && typeof body === "object" && "detail" in body && typeof (body as { detail?: unknown }).detail === "string"
      ? (body as { detail: string }).detail : undefined
    if (!response.ok) throw new SecurityScanError(detail ?? "Security scan request failed", response.status >= 400 && response.status < 600 ? response.status : 503)
    return body as Record<string, unknown>
  }

  async start(projectId: number, auditId: number) {
    return this.remote(await this.auditRun(projectId, auditId), "POST")
  }

  async status(projectId: number, auditId: number) {
    return this.remote(await this.auditRun(projectId, auditId), "GET")
  }

  async json(projectId: number, auditId: number) {
    const runId = await this.auditRun(projectId, auditId)
    const root = process.env.VERAUD_ARTIFACT_DIR ?? join(this.workspaceDir, ".veraud-artifacts")
    try { return await readFile(join(root, runId, "security-scan.json")) }
    catch { throw new SecurityScanError("Security scan result has not been generated yet", 404) }
  }
}

export function registerSecurityScanRoutes(app: FastifyInstance, service: SecurityScanService) {
  app.post("/api/projects/:id/audits/:auditId/security-scan", { schema: {
    tags: ["Projects"], summary: "Run a deterministic SAST scan over the audited commit",
    description: "Runs the existing SAST rules against the immutable Git revision recorded by the audit. No model, credential or audit rerun is used. Poll the GET route for the result.",
    params, response: { 200: { type: "object", additionalProperties: true }, ...errorResponses([400, 404, 409, 422, 503]) },
  } }, async (request, reply) => {
    const { id, auditId } = request.params as { id: string, auditId: string }
    try { return await service.start(Number(id), Number(auditId)) }
    catch (error) {
      if (error instanceof SecurityScanError) return reply.code(error.status as 404).send({ message: error.message })
      throw error
    }
  })

  app.get("/api/projects/:id/audits/:auditId/security-scan", { schema: {
    tags: ["Projects"], summary: "Read the deterministic SAST scan result",
    description: "Returns the latest deterministic SAST scan status and findings for the audited commit.", params, response,
  } }, async (request, reply) => {
    const { id, auditId } = request.params as { id: string, auditId: string }
    try { return await service.status(Number(id), Number(auditId)) }
    catch (error) {
      if (error instanceof SecurityScanError) return reply.code(error.status as 404).send({ message: error.message })
      throw error
    }
  })

  app.get("/api/projects/:id/audits/:auditId/security-scan.json", { schema: {
    tags: ["Projects"], summary: "Download the deterministic SAST scan result",
    description: "Downloads the complete JSON result from the latest deterministic SAST scan.", params,
    response: { 200: { type: "string", format: "binary" }, ...errorResponses([400, 404, 409, 422, 503]) },
  } }, async (request, reply) => {
    const { id, auditId } = request.params as { id: string, auditId: string }
    try {
      const json = await service.json(Number(id), Number(auditId))
      return reply.type("application/json")
        .header("Content-Disposition", `attachment; filename="security-scan-${auditId}.json"`).send(json)
    } catch (error) {
      if (error instanceof SecurityScanError) return reply.code(error.status as 404).send({ message: error.message })
      throw error
    }
  })
}
