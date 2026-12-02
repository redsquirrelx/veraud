import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify"
import { AgentConfigurationError } from "../agent-settings/agent-configuration.js"
import { configurationIssuesSchema } from "../agent-settings/agent-settings.schemas.js"
import { errorResponses } from "../../infrastructure/openapi/routeSchemas.js"
import type {
  AgentExecutionEvent,
  RealtimeGateway,
} from "../../infrastructure/realtime-gateway/realtime.gateway.js"
import { logger } from "../../config/logger.js"
import { writeTraceEvent, traceFailureDetails, type TraceEnvelope } from "../../infrastructure/trace-writer.js"
import { executionErrorDetailSchema, executionErrorEvent, type ExecutionErrorDetail } from "./execution-error-detail.js"
import { invocationEvents, invocationReceiptSchema, type InvocationReceipt } from "./invocationReceipt.js"
import { InvalidDirectInputError } from "../../infrastructure/agent-target/direct-input.guard.js"
import { InvalidArchitectureContextError } from "./architecture-context.js"
import {
  UnknownExecutionTargetError,
  type StoredAgentExecution,
} from "./agent-execution.repository.js"
import {
  AgentExecutionNotFoundError,
  AgentExecutionService,
  InvalidCompletionError,
} from "./agent-execution.service.js"

const idParams = {
  type: "object",
  required: ["id"],
  properties: {
    id: { type: "string", pattern: "^[0-9]+$" },
  },
} as const

const openBody = {
  type: "object",
  required: ["agentType", "evaluationId"],
  properties: {
    agentType: { type: "string", minLength: 1, description: "Agent type registered in agent settings.", examples: ["analyzer"] },
    evaluationId: { type: "integer", minimum: 1, description: "Existing evaluation used to resolve the agent input.", examples: [1] },
  },
} as const

const openDirectBody = {
  type: "object",
  required: ["agentType"],
  oneOf: [{ required: ["input"], not: { required: ["project"] } }, { required: ["project"], not: { required: ["input"] } }],
  properties: {
    agentType: { type: "string", minLength: 1, examples: ["analyzer"] },
    input: { type: "object", minProperties: 1, additionalProperties: true, description: "Agent-specific input. root_path, if present, must resolve inside the workspace.", examples: [{ root_path: "project-1-owner-repo" }] },
    project: { type: "object", additionalProperties: false, required: ["projectId", "branch", "commitHash"], properties: {
      projectId: { type: "integer", minimum: 1 }, branch: { type: "string", minLength: 1 },
      commitHash: { type: "string", pattern: "^[a-fA-F0-9]{40}$" },
    } },
    preflightToken: { type: "string", minLength: 40, maxLength: 64, description: "Short-lived, one-time authorization from the project-analysis preflight." },
  },
} as const

const architectureContextPreflightBody = {
  type: "object", additionalProperties: false, required: ["project"], properties: {
    project: { type: "object", additionalProperties: false, required: ["projectId", "branch", "commitHash"], properties: {
      projectId: { type: "integer", minimum: 1 }, branch: { type: "string", minLength: 1 },
      commitHash: { type: "string", pattern: "^[a-fA-F0-9]{40}$" },
    } },
  },
} as const

const closeBody = {
  type: "object",
  required: ["status"],
  properties: {
    status: { type: "string", enum: ["Completed", "Failed"], examples: ["Completed"] },
    result: { type: ["string", "null"], description: "Opaque serialized agent output. Omitted means null.", examples: ['{"summary":"Analysis completed"}'] },
    error: { type: ["string", "null"], description: "Required to be truthy when failing an open execution. Omitted means null." },
    errorDetail: executionErrorDetailSchema,
    inputTokens: { type: ["integer", "null"], minimum: 0, examples: [1200] },
    outputTokens: { type: ["integer", "null"], minimum: 0, examples: [180] },
    estimatedTokens: { type: ["integer", "null"], minimum: 0, maximum: 2147483647 },
    interruptionReason: { type: ["string", "null"], minLength: 1 },
  },
} as const

const progressBody = {
  type: "object", required: ["inputTokens", "outputTokens"], additionalProperties: false,
  properties: {
    inputTokens: { type: ["integer", "null"], minimum: 0, maximum: 2147483647 },
    outputTokens: { type: ["integer", "null"], minimum: 0, maximum: 2147483647 },
    estimatedTokens: { type: "integer", minimum: 0, maximum: 2147483647, default: 0 },
  },
} as const

export function registerAgentExecutionRoutes(
  app: FastifyInstance,
  service: AgentExecutionService,
  gateway: RealtimeGateway,
): void {
  app.post("/api/agent-executions/architecture-context/preflight", { schema: { body: architectureContextPreflightBody,
    tags: ["Agent Executions"], summary: "Verify Architecture Context access before project analysis",
    description: "Checks the saved model and credential with the provider before the structural graph starts. Returns a short-lived, one-time token bound to the project version; no credentials are returned.",
    response: { 200: { type: "object", required: ["token"], properties: { token: { type: "string" } } },
      ...errorResponses([400], "ExecutionError", false),
      422: { type: "object", required: ["error", "agents"], properties: { error: { type: "string" }, agents: configurationIssuesSchema } } },
  } }, async (request, reply) => {
    const body = request.body as { project: import("./agent-execution.service.js").DirectProjectTarget }
    try {
      const token = await service.preflightArchitectureContext({
        ...body.project, commitHash: body.project.commitHash.toLowerCase(),
      })
      reply.header("Cache-Control", "no-store")
      return reply.code(200).send({ token })
    } catch (error) {
      if (error instanceof AgentConfigurationError) return reply.code(422).send({ error: error.message, agents: error.agents })
      throw error
    }
  })

  /**
   * Registers an agent invocation and returns its id.
   *
   * The backend calls this when it invokes an agent. The row comes back Waiting
   * and the run continues in the background, so the response does not wait for
   * the agent. The endpoints below stay available for an agent that reports its
   * own progress, and are safe to call after the fact: a finished run is never
   * overwritten.
   */
  app.post("/api/agent-executions", { schema: { body: openBody,
    tags: ["Agent Executions"], summary: "Start an agent execution for an evaluation",
    description: "Checks saved model/credential provider consistency and live model access before creating an execution; failures return 422 with affected agents. Captures an immutable configuration without API keys, then returns Waiting and dispatches with that configuration. Input is resolved from the evaluation. Later dispatch failures update the execution; they do not change this initial HTTP response.",
    response: { 201: { $ref: "AgentExecution#" }, ...errorResponses([400], "ExecutionError", false), 422: { type: "object", required: ["error"], properties: { error: { type: "string" }, agents: configurationIssuesSchema } } },
  } }, async (request, reply) => {
    const body = request.body as { agentType: string; evaluationId: number }

    try {
      const execution = await service.open(body.agentType, body.evaluationId)

      logger
        .withTag("agent-execution")
        .info(`Registered agent execution ${execution.id} agentType=${execution.agentType}`)

      return reply.code(201).send(toResponse(execution))
    } catch (error) {
      if (error instanceof AgentConfigurationError) return reply.code(422).send({ error: error.message, agents: error.agents })
      if (error instanceof UnknownExecutionTargetError) {
        return reply.code(422).send({ error: error.message })
      }

      throw error
    }
  })

  /**
   * Registers a direct invocation with an explicit agent input.
   *
   * Without a project target no evaluation or project version is created: the row stores
   * evaluationId null and the input goes to the agent as given, except
   * `root_path` which must resolve inside the workspace. Registered before
   * `/:id` for clarity (`:id` only matches digits, so there is no conflict).
   */
  app.post("/api/agent-executions/direct", { schema: { body: openDirectBody,
    tags: ["Agent Executions"], summary: "Start an agent with explicit input",
    description: "Starts an independent agent with either explicit input (no evaluation/version) or an architecture_context project target (projectId, branch, commitHash). The backend resolves the repository path for project targets and persists the canonical output with that version. Configuration is validated before execution; workspace traversal is rejected.",
    response: { 201: { $ref: "AgentExecution#" }, ...errorResponses([400], "ExecutionError", false), 422: { type: "object", required: ["error"], properties: { error: { type: "string" }, agents: configurationIssuesSchema } } },
  } }, async (request, reply) => {
    const body = request.body as { agentType: string; input?: Record<string, unknown>; project?: import("./agent-execution.service.js").DirectProjectTarget; preflightToken?: string }

    try {
      const execution = await service.openDirect(body.agentType, body.input ?? {}, body.project ? {
        ...body.project, commitHash: body.project.commitHash.toLowerCase(),
      } : undefined, body.preflightToken)

      logger
        .withTag("agent-execution")
        .info(`Registered direct agent execution ${execution.id} agentType=${execution.agentType}`)

      return reply.code(201).send(toResponse(execution))
    } catch (error) {
      if (error instanceof AgentConfigurationError) return reply.code(422).send({ error: error.message, agents: error.agents })
      if (error instanceof UnknownExecutionTargetError || error instanceof InvalidDirectInputError) {
        return reply.code(422).send({ error: error.message })
      }

      throw error
    }
  })

  app.get("/api/agent-executions/recent", { schema: {
    tags: ["Agent Executions"], summary: "Discover active and recent executions for the monitor",
    description: "Returns identifiers for active and recently updated executions so the monitor can refresh them.",
    response: { 200: { type: "object", required: ["ids"], properties: {
      ids: { type: "array", maxItems: 50, items: { type: "integer" } },
    } } },
  } }, async (_request, reply) => {
    reply.header("Cache-Control", "no-store")
    return { ids: await service.recentIds() }
  })

  app.get("/api/agent-executions/:id", { schema: { params: idParams,
    querystring: { type: "object", properties: { monitor: { type: "boolean" } } },
    tags: ["Agent Executions"], summary: "Get an agent execution",
    description: "Returns execution state, usage, lifecycle dates and HTTP monitor context. With monitor=true, quality-audit result is a compact state/receipt projection excluding evidence, snapshots and Word bytes. The default returns the original result.",
    response: { 200: { $ref: "AgentExecution#" }, ...errorResponses([400, 404], "ExecutionError", false) },
  } }, async (request, reply) => {
    const { id } = request.params as { id: string }

    try {
      const monitor = (request.query as { monitor?: boolean }).monitor === true
      const execution = monitor ? await service.findMonitorExecution(Number(id)) : await service.findById(Number(id))
      return toResponse(execution)
    } catch (error) {
      return notFoundOrRethrow(error, reply)
    }
  })

  app.post<{ Params: { id: string }, Body: InvocationReceipt }>("/api/agent-executions/:id/invocations", { schema: {
    params: idParams, body: invocationReceiptSchema, tags: ["Agent Executions"],
    summary: "Report an internal audit invocation",
    description: "Persists an invocation lifecycle receipt under its root audit and publishes a compact update. Invocation identity is immutable; repeated or late callbacks cannot reopen terminal invocations.",
    response: { 200: { $ref: "AgentExecution#" }, ...errorResponses([400, 404, 422], "ExecutionError", false) },
  } }, async (request, reply) => {
    try {
      const execution = await service.recordInvocation(Number(request.params.id), request.body)
      const compact = { ...execution, result: null }
      const trace = callbackTrace(request, Number(request.params.id))
      if (trace) writeTraceEvent(trace, { event: "callback.backend.invocation", status: "ok", message: "Invocation receipt persisted", details: { invocationId: request.body.invocation_id, agentType: request.body.agent_id, invocationStatus: request.body.status, phase: request.body.phase ?? null } })
      broadcast(gateway, "agent-execution.updated", compact)
      return toResponse(compact)
    } catch (error) {
      const trace = callbackTrace(request, Number(request.params.id))
      if (trace) writeTraceEvent(trace, { event: "callback.backend.invocation_failed", status: "error", errorCode: error instanceof UnknownExecutionTargetError ? "unknown_execution" : typeof (error as { code?: unknown }).code === "string" ? String((error as { code: string }).code) : "callback_failed", message: error instanceof Error ? error.message : "Invalid invocation callback", details: traceFailureDetails(error) })
      if (error instanceof UnknownExecutionTargetError) return reply.code(422).send({ error: error.message })
      return notFoundOrRethrow(error, reply)
    }
  })

  /** Called by the agent-server once the run actually starts. Optional. */
  app.post("/api/agent-executions/:id/running", { schema: { params: idParams,
    body: { type: ["object", "null"], properties: { runId: { type: "string", pattern: "^[a-f0-9]{32}$" } }, additionalProperties: false },
    tags: ["Agent Executions"], summary: "Report that an agent execution started",
    description: "Optional agent-server callback. Marks an open execution Running and publishes an update. Finished executions are not overwritten. No body is required.",
    response: { 200: { $ref: "AgentExecution#" }, ...errorResponses([400, 404], "ExecutionError", false) },
  } }, async (request, reply) => {
    const { id } = request.params as { id: string }

    try {
      const execution = await service.markRunning(Number(id), (request.body as { runId?: string } | undefined)?.runId)
      const trace = callbackTrace(request, Number(id))
      if (trace) writeTraceEvent(trace, { event: "callback.backend.running", status: "ok", message: "Execution marked running", details: { runId: (request.body as { runId?: string } | undefined)?.runId ?? null } })

      broadcast(gateway, "agent-execution.updated", execution)

      return toResponse(execution)
    } catch (error) {
      const trace = callbackTrace(request, Number(id))
      if (trace) writeTraceEvent(trace, { event: "callback.backend.running_failed", status: "error", message: error instanceof Error ? error.message : "Running callback failed", details: traceFailureDetails(error) })
      return notFoundOrRethrow(error, reply)
    }
  })

  app.post("/api/agent-executions/:id/progress", { schema: {
    params: idParams, body: progressBody,
    tags: ["Agent Executions"], summary: "Report cumulative agent token usage",
    description: "Stores provider-reported input/output counts and separate estimates while Running. Counts are cumulative, not deltas. Duplicate, stale and post-completion progress cannot reduce usage or reopen an execution.",
    response: { 200: { $ref: "AgentExecution#" }, ...errorResponses([400, 404], "ExecutionError", false) },
  } }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const body = request.body as { inputTokens: number | null, outputTokens: number | null, estimatedTokens?: number }
    try {
      const execution = await service.updateUsage(Number(id), { ...body, estimatedTokens: body.estimatedTokens ?? 0 })
      const trace = callbackTrace(request, Number(id))
      if (trace) writeTraceEvent(trace, { event: "callback.backend.progress", status: "ok", message: "Usage persisted", details: { inputTokens: body.inputTokens, outputTokens: body.outputTokens, estimatedTokens: body.estimatedTokens ?? 0 } })
      broadcast(gateway, "agent-execution.updated", execution)
      return toResponse(execution)
    } catch (error) {
      const trace = callbackTrace(request, Number(id))
      if (trace) writeTraceEvent(trace, { event: "callback.backend.progress_failed", status: "error", message: error instanceof Error ? error.message : "Progress callback failed", details: traceFailureDetails(error) })
      return notFoundOrRethrow(error, reply)
    }
  })

  /** Called by the agent-server when the run finishes, successfully or not. */
  app.post(
    "/api/agent-executions/:id/completion",
    { schema: { params: idParams, body: closeBody,
      tags: ["Agent Executions"], summary: "Report an agent execution result",
      description: "Agent-server callback. Missing optional fields become null. Failed requires an error for open executions; callbacks on already-finished executions return the stored row unchanged.",
      response: { 200: { $ref: "AgentExecution#" }, ...errorResponses([400, 404, 422], "ExecutionError", false) },
    } },
    async (request, reply) => {
      const { id } = request.params as { id: string }
      const body = request.body as {
        status: "Completed" | "Failed"
        result?: string | null
        error?: string | null
        errorDetail?: ExecutionErrorDetail | null
        inputTokens?: number | null
        outputTokens?: number | null
        estimatedTokens?: number | null
        interruptionReason?: string | null
      }

      try {
        const execution = await service.complete(Number(id), {
          status: body.status,
          result: body.result ?? null,
          error: body.error ?? null,
          errorDetail: body.errorDetail ?? null,
          inputTokens: body.inputTokens ?? null,
          outputTokens: body.outputTokens ?? null,
          ...(body.estimatedTokens === undefined ? {} : { estimatedTokens: body.estimatedTokens }),
          ...(body.interruptionReason === undefined ? {} : { interruptionReason: body.interruptionReason }),
        })

        logger
          .withTag("agent-execution")
          .info(`Closed agent execution ${execution.id} status=${execution.status}`)

        const trace = callbackTrace(request, Number(id))
        if (trace) writeTraceEvent(trace, { event: "callback.backend.completion", status: body.status === "Failed" ? "error" : "ok", errorCode: body.status === "Failed" ? body.interruptionReason ?? "agent_failed" : undefined, message: `Execution closed as ${execution.status}`, details: { status: execution.status, resultBytes: body.result?.length ?? 0, interruptionReason: execution.interruptionReason, error: execution.error } })
        broadcast(gateway, "agent-execution.updated", execution)

        return toResponse(execution)
      } catch (error) {
        const trace = callbackTrace(request, Number(id))
        if (trace) writeTraceEvent(trace, { event: "callback.backend.completion_failed", status: "error", errorCode: error instanceof InvalidCompletionError ? "invalid_completion" : typeof (error as { code?: unknown }).code === "string" ? String((error as { code: string }).code) : "callback_failed", message: error instanceof Error ? error.message : "Completion callback failed", details: traceFailureDetails(error) })
        return notFoundOrRethrow(error, reply)
      }
    },
  )
}

/** Best-effort trace context sent back by the agent-server callback. */
function callbackTrace(request: FastifyRequest, executionId: number): TraceEnvelope | undefined {
  const traceId = request.headers["x-veraud-trace-id"]
  if (typeof traceId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(traceId)) return undefined
  const agentType = request.headers["x-veraud-agent-type"]
  return {
    traceId,
    executionId,
    agentType: typeof agentType === "string" ? agentType : "architecture_context",
    spanId: traceId,
  }
}

function toResponse(execution: StoredAgentExecution, includeContext = true) {
  return {
    invocations: execution.invocations,
    id: execution.id,
    evaluationId: execution.evaluationId,
    agentType: execution.agentType,
    status: execution.status,
    result: execution.result,
    error: execution.error,
    errorDetail: execution.errorDetail ?? null,
    inputTokens: execution.inputTokens,
    outputTokens: execution.outputTokens,
    estimatedTokens: execution.estimatedTokens,
    interruptionReason: execution.interruptionReason,
    createdAt: execution.createdAt,
    startedAt: execution.startedAt,
    finishedAt: execution.finishedAt,
    cancellationRequestedAt: execution.cancellationRequestedAt ?? null,
    configuration: execution.configuration ?? null,
    ...(!includeContext || execution.monitorContext === undefined ? {} : { monitorContext: execution.monitorContext }),
  }
}

function notFoundOrRethrow(error: unknown, reply: FastifyReply) {
  if (error instanceof AgentExecutionNotFoundError) {
    return reply.code(404).send({ error: error.message })
  }

  if (error instanceof InvalidCompletionError || error instanceof InvalidArchitectureContextError) {
    return reply.code(422).send({ error: error.message })
  }

  throw error
}

function broadcast(
  gateway: RealtimeGateway,
  type: AgentExecutionEvent["type"],
  execution: StoredAgentExecution,
): void {
  gateway.broadcast({ type, execution: { ...toResponse(execution, false), errorDetail: executionErrorEvent(execution.errorDetail),
    invocations: invocationEvents(execution.invocations) } })
}
