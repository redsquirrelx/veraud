import { logger } from "../../config/logger.js"
import { randomBytes } from "node:crypto"
import { auditRunConfiguration } from "../quality-audit/audit-run-configuration.js"
import type { AgentExecutionEvent } from "../../infrastructure/realtime-gateway/realtime.gateway.js"
import { createTraceEnvelope, writeTraceEvent, traceFailureDetails, type TraceEnvelope } from "../../infrastructure/trace-writer.js"
import type { AgentInput, AgentInvoker, AuditOperatingOptions } from "../../infrastructure/agent-server-client/agent-server.client.js"
import { AgentTransportError, AuditArtifactsUnavailableError, AuditRunUnavailableError, QUALITY_AUDIT_INVOKE_TIMEOUT_MS } from "../../infrastructure/agent-server-client/agent-server.client.js"
import { parseArtifactManifest } from "../quality-audit/audit-artifacts.js"
import { setTimeout as delay } from "node:timers/promises"
import type { AgentTargetResolver } from "../../infrastructure/agent-target/agent-target.resolver.js"
import { assertDirectCheckout, sanitizeDirectInput, InvalidDirectInputError } from "../../infrastructure/agent-target/direct-input.guard.js"
import type { AgentSettingsService } from "../agent-settings/agent-settings.service.js"
import { AgentConfigurationError, type AgentRunConfig, type PreparedAgentConfiguration } from "../agent-settings/agent-configuration.js"
import type { ProjectArchitectureAnalysisRequest } from "../project/project.service.js"
import { MAINTAINABILITY_AGENT_TYPE, SECURITY_AGENT_TYPE, FUNCTIONAL_ADEQUACY_AGENT_TYPE, FINDING_RESOLUTION_AGENT_TYPE, PROJECT_ARCHITECTURE_PIPELINE_NAME, PROJECT_ARCHITECTURE_PIPELINE_STAGES } from "../agent-settings/agent-types.js"
import { invocationEvents } from "./invocationReceipt.js"
import { readExecutionErrorDetail, executionErrorEvent } from "./execution-error-detail.js"
import { publicErrorCode, publicErrorMessages } from "../../infrastructure/security/public-errors.js"
import { monitorExecution } from "./agent-execution.monitor.js"
import {
  INITIAL_STATUS,
  type AgentExecutionCompletion,
  type AgentExecutionUsage,
  type AgentExecutionStatus,
  type AgentExecutionStore,
  type NewAgentExecution,
  type StoredAgentExecution,
} from "./agent-execution.repository.js"

export class AgentExecutionNotFoundError extends Error {
  constructor(id: number) {
    super(`Agent execution ${id} not found`)
    this.name = "AgentExecutionNotFoundError"
  }
}

export interface DirectProjectTarget {
  projectId: number
  branch: string
  commitHash: string
}

interface ArchitectureContextPreflight {
  projectId: number
  branch: string
  commitHash: string
  prepared: PreparedAgentConfiguration
  expiresAt: number
}

const ARCHITECTURE_CONTEXT_PREFLIGHT_TTL_MS = 10 * 60 * 1000
const ARCHITECTURE_CONTEXT_PREFLIGHT_LIMIT = 256

/** The rows one project-architecture pipeline drives, keyed by stage name. */
export interface ProjectArchitectureExecutions {
  orientation: StoredAgentExecution
  architecture: StoredAgentExecution
  semantic_validation: StoredAgentExecution
}

/** Wall-clock budget for a cancellation request before it is recorded as
 *  unavailable; network trouble is never proof of agent failure, so the row
 *  is marked with a dedicated code. */
const DEFAULT_CANCELLATION_TIMEOUT_MS = 10 * 60 * 1000
const CANCELLATION_ATTEMPT_LIMIT = 30

function cancellationTimeoutMs(): number {
  const raw = process.env.AGENT_CANCELLATION_TIMEOUT_MS
  const parsed = raw ? Number(raw) : Number.NaN
  return Number.isFinite(parsed) && parsed >= 1_000 ? parsed : DEFAULT_CANCELLATION_TIMEOUT_MS
}

export class InvalidCompletionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "InvalidCompletionError"
  }
}

/** Broadcasts lifecycle changes so the UI follows a run without polling. */
export interface AgentExecutionEvents {
  broadcast(event: AgentExecutionEvent): void
}

export class AgentExecutionService {
  private log = logger.withTag("agent-execution")
  private traceEnvelopes = new Map<number, TraceEnvelope>()
  private cancellationWorkers = new Map<number, Promise<void>>()
  private cancellationTimers = new Map<number, ReturnType<typeof setTimeout>>()
  private forwardedCancellations = new Set<number>()
  private cancellationShutdown = false
  /** Compact monitor projections of executions, keyed by a cheap fingerprint
   *  read from the row (never the whole payload). Terminal audits are
   *  immutable, so without this every monitor poll re-parses multi-megabyte
   *  report JSON on the event loop. */
  private monitorProjections = new Map<number, { fingerprint: string, value: StoredAgentExecution }>()
  private architectureContextPreflights = new Map<string, ArchitectureContextPreflight>()
  /** Wall-clock deadline and attempt budget for each in-flight cancellation. */
  private cancellationStartedAt = new Map<number, number>()
  private cancellationAttempts = new Map<number, number>()

  constructor(
    private executions: AgentExecutionStore,
    private agents: AgentInvoker,
    private targets: AgentTargetResolver,
    private events: AgentExecutionEvents,
    private workspaceDir: string,
    private settings: AgentSettingsService,
  ) {}

  /** Persist first: callbacks and restart recovery can deliver the request later. */
  async cancelQualityAudit(id: number): Promise<StoredAgentExecution> {
    await this.require(id)
    const execution = await this.executions.requestAuditCancellation(id)
    this.invalidateMonitorProjection(id)
    if (execution.cancellationRequestedAt && !this.isTerminal(execution)) {
      this.events.broadcast({ type: "agent-execution.updated", execution: toEvent(execution) })
      this.queueAuditCancellation(id)
    }
    return execution
  }

  async resumeAuditCancellations(): Promise<void> {
    for (const id of await this.executions.pendingAuditCancellations()) this.queueAuditCancellation(id)
  }

  async stopAuditCancellations(): Promise<void> {
    this.cancellationShutdown = true
    for (const timer of this.cancellationTimers.values()) clearTimeout(timer)
    this.cancellationTimers.clear()
    await Promise.all(this.cancellationWorkers.values())
  }

  private traceEnvelope(execution: StoredAgentExecution, options?: { projectId?: number, branch?: string | null, commitHash?: string }): TraceEnvelope | undefined {
    const existing = this.traceEnvelopes.get(execution.id)
    if (existing !== undefined) return existing
    const trace = createTraceEnvelope(execution, options)
    this.traceEnvelopes.set(execution.id, trace)
    return trace
  }

  async preflightArchitectureContext(project: DirectProjectTarget): Promise<string> {
    const [prepared] = await this.settings.prepareExecution(["architecture_context"])
    const now = Date.now()
    for (const [token, value] of this.architectureContextPreflights) {
      if (value.expiresAt <= now) this.architectureContextPreflights.delete(token)
    }
    while (this.architectureContextPreflights.size >= ARCHITECTURE_CONTEXT_PREFLIGHT_LIMIT) {
      const oldest = this.architectureContextPreflights.keys().next().value
      if (oldest === undefined) break
      this.architectureContextPreflights.delete(oldest)
    }
    const token = randomBytes(32).toString("base64url")
    this.architectureContextPreflights.set(token, {
      projectId: project.projectId,
      branch: project.branch,
      commitHash: project.commitHash.toLowerCase(),
      prepared: prepared!,
      expiresAt: now + ARCHITECTURE_CONTEXT_PREFLIGHT_TTL_MS,
    })
    return token
  }

  private async takeArchitectureContextPreflight(
    token: string,
    project: DirectProjectTarget,
  ): Promise<PreparedAgentConfiguration> {
    const grant = this.architectureContextPreflights.get(token)
    this.architectureContextPreflights.delete(token)
    const matches = grant !== undefined && grant.expiresAt > Date.now()
      && grant.projectId === project.projectId && grant.branch === project.branch
      && grant.commitHash === project.commitHash.toLowerCase()
    if (!matches) {
      throw new AgentConfigurationError([{ agentType: "architecture_context", reason: "Analysis preflight expired or does not match this project version; retry Analyze" }])
    }
    const current = await this.settings.prepareConfiguration("architecture_context")
    if (current.fingerprint !== grant.prepared.fingerprint) {
      throw new AgentConfigurationError([{ agentType: "architecture_context", reason: "Model or credential changed during analysis; retry Analyze" }])
    }
    return grant.prepared
  }

  private isTerminal(execution: StoredAgentExecution): boolean {
    return execution.status === "Completed" || execution.status === "Failed"
  }

  private auditRunId(execution: StoredAgentExecution): string | undefined {
    let result: { run_id?: unknown } = {}
    try { result = JSON.parse(execution.result ?? "{}") as typeof result } catch { /* Receipts retain the identity too. */ }
    return typeof result.run_id === "string" && result.run_id ? result.run_id : execution.invocations?.[0]?.run_id
  }

  private resetCancellationState(id: number): void {
    this.cancellationAttempts.delete(id)
    this.cancellationStartedAt.delete(id)
    this.forwardedCancellations.delete(id)
  }

  private startCancellationWindow(id: number): void {
    if (!this.cancellationStartedAt.has(id)) {
      this.cancellationStartedAt.set(id, Date.now())
      this.cancellationAttempts.set(id, 0)
    }
  }

  private queueAuditCancellation(id: number): void {
    if (this.cancellationShutdown || this.cancellationWorkers.has(id) || this.cancellationTimers.has(id)) return
    void this.require(id).then((execution) => {
      const queuedTrace = this.traceEnvelope(execution)
      if (queuedTrace) writeTraceEvent(queuedTrace, { event: "quality_audit.cancellation.queued", status: "running", message: "Audit cancellation queued", details: {} })
    }).catch(() => { /* telemetry only */ })
    this.startCancellationWindow(id)
    const failExpired = () => {
      this.log.error(`Execution ${id}: cancellation unavailable after ${this.cancellationAttempts.get(id) ?? 0} attempts; closing as failed`)
      this.resetCancellationState(id)
      void this.fail(id, "Cancellation could not be delivered to the agent server.", "cancellation_unavailable")
    }
    const retry = () => {
      if (this.cancellationShutdown) return
      const attempts = (this.cancellationAttempts.get(id) ?? 0) + 1
      const startedAt = this.cancellationStartedAt.get(id) ?? Date.now()
      if (Date.now() - startedAt >= cancellationTimeoutMs() || attempts > CANCELLATION_ATTEMPT_LIMIT) {
        failExpired()
        return
      }
      this.cancellationAttempts.set(id, attempts)
      const delay = Math.min(30_000, 1_000 * 2 ** (attempts - 1))
      const timer = setTimeout(() => {
        this.cancellationTimers.delete(id)
        this.queueAuditCancellation(id)
      }, delay)
      timer.unref()
      this.cancellationTimers.set(id, timer)
    }
    const worker = this.processAuditCancellation(id).then((pending) => {
      if (pending) retry()
      else this.resetCancellationState(id)
    }).catch(() => {
      const attempts = (this.cancellationAttempts.get(id) ?? 0) + 1
      const startedAt = this.cancellationStartedAt.get(id) ?? Date.now()
      if (Date.now() - startedAt >= cancellationTimeoutMs() || attempts > CANCELLATION_ATTEMPT_LIMIT) {
        // Network failure is not proof of cancellation or of agent failure, but a
        // permanently unreachable auditor marks the request unavailable instead of
        // retrying forever.
        this.log.error(`Execution ${id}: cancellation unavailable after ${attempts} attempts; closing as failed`)
        this.resetCancellationState(id)
        void this.fail(id, "Cancellation could not be delivered to the agent server.", "cancellation_unavailable")
        return
      }
      this.log.info(`Execution ${id}: cancellation pending; retrying agent-server communication`)
      retry()
    }).finally(() => { this.cancellationWorkers.delete(id) })
    this.cancellationWorkers.set(id, worker)
  }

  private async processAuditCancellation(id: number): Promise<boolean> {
    const execution = await this.require(id)
    if (this.cancellationShutdown || this.isTerminal(execution) || !execution.cancellationRequestedAt) return false
    const runId = this.auditRunId(execution)
    if (!execution.dispatchStartedAt && !runId && !execution.startedAt) {
      // The persisted dispatch claim cannot succeed after this request. No
      // remote work exists, so local cancellation is already confirmed.
      await this.closeCancelledAudit(execution)
      return false
    }
    if (!runId || !this.agents.cancelAudit || !this.agents.getAuditSnapshot) return true
    if (!this.forwardedCancellations.has(id)) {
      try {
        await this.agents.cancelAudit(runId)
      } catch (error) {
        if (error instanceof AuditRunUnavailableError) {
          // The audit server no longer retains this run; there is nothing left to
          // stop, so the cancellation is considered delivered.
          this.log.info(`Execution ${id}: audit no longer reachable; closing cancellation as confirmed`)
          this.resetCancellationState(id)
          await this.closeCancelledAudit(execution)
          return false
        }
        throw error
      }
      this.forwardedCancellations.add(id)
    }
    if (this.cancellationShutdown) return false
    let snapshot: AgentInput
    try {
      snapshot = await this.agents.getAuditSnapshot(runId)
    } catch (error) {
      if (error instanceof AuditRunUnavailableError) {
        // The audit server no longer retains this run; there is nothing left to
        // stop, so the cancellation is considered delivered.
        this.log.info(`Execution ${id}: audit no longer reachable; closing cancellation as confirmed`)
        this.resetCancellationState(id)
        await this.closeCancelledAudit(execution)
        return false
      }
      throw error
    }
    if (this.cancellationShutdown) return false
    if (snapshot.run_id !== runId) throw new Error("Cancellation snapshot belongs to another audit")
    if (snapshot.status === "cancelled") {
      await this.closeCancelledAudit(execution, snapshot)
      return false
    }
    if (["completed", "partial", "failed"].includes(String(snapshot.status)) && this.agents.getAuditResult) {
      let attributes: string[] = []
      try { attributes = (JSON.parse(execution.result ?? "{}") as { attributes?: string[] }).attributes ?? [] } catch { /* Original result remains opaque. */ }
      const audit = await this.agents.getAuditResult(runId, attributes)
      if (this.cancellationShutdown) return false
      if (audit) { await this.closeAudit(id, audit); return false }
    }
    return true
  }

  private async closeCancelledAudit(execution: StoredAgentExecution, snapshot?: AgentInput): Promise<void> {
    const cancelledTrace = this.traceEnvelope(execution)
    if (cancelledTrace) writeTraceEvent(cancelledTrace, { event: "quality_audit.execution.closed_cancelled", status: "ok", message: "Audit closed as cancelled", details: { interruptionReason: "cancelled", runId: typeof snapshot?.["run_id"] === "string" ? String(snapshot["run_id"]) : null } })
    let retained: AgentInput = {}
    try { retained = JSON.parse(execution.result ?? "{}") as AgentInput } catch { /* Preserve valid metadata when available. */ }
    await this.close(execution.id, {
      // Completed denotes delivery, not successful audit coverage, as elsewhere.
      status: "Completed", result: JSON.stringify({ ...retained, status: "cancelled",
        ...(snapshot ? { run_id: snapshot.run_id, blackboard: snapshot } : {}) }),
      error: null, inputTokens: null, outputTokens: null, interruptionReason: "cancelled",
    })
  }

  /**
   * Registers an invocation on behalf of an agent and starts it.
   *
   * The row is created Waiting and returned straight away, then the run happens
   * in the background: an agent takes minutes and the caller must not hold a
   * request open for it.
   *
   * Everything after this line is fire-and-forget. The row is closed by the agent
   * reporting back over HTTP, not from the response to this call, because the
   * agent is the only side that knows how the run actually went. The one thing
   * that stays here is closing the row when the agent-server could not be reached
   * at all, since nothing else would ever report that.
   */
  async open(agentType: string, evaluationId: number): Promise<StoredAgentExecution> {
    const [configuration] = await this.settings.prepareExecution([agentType])
    const execution = await this.executions.create({
      agentType,
      evaluationId,
      configuration: configuration!,
    } satisfies NewAgentExecution)

    const trace = this.traceEnvelope(execution)
    if (trace) writeTraceEvent(trace, { event: "agent.execution.opened", status: "running", message: `Opened execution ${execution.id}`, details: { agentType: execution.agentType, evaluationId: execution.evaluationId } })
    this.log.info(`Opened execution ${execution.id} agentType=${agentType}`)

    this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })

    void this.dispatch(execution, configuration!.transport)

    return execution
  }

  /**
   * Registers a verification-suite generation under the audit's project
   * version. The build itself is dispatched separately by the caller (the
   * suite is created over HTTP, not by the standard agent dispatch path).
   */
  async openVerificationSuiteGeneration(versionId: number): Promise<StoredAgentExecution> {
    const [configuration] = await this.settings.prepareExecution(["verification_suite"])
    const evaluationId = await this.executions.createEvaluation(versionId, "VerificationSuite")
    const execution = await this.executions.create({ agentType: "verification_suite", evaluationId, configuration: configuration! })
    const trace = this.traceEnvelope(execution)
    if (trace) writeTraceEvent(trace, { event: "agent.execution.opened", status: "running", message: `Opened verification-suite generation ${execution.id}`, details: { agentType: execution.agentType, evaluationId } })
    this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })
    return execution
  }

  /**
   * Closes a verification-suite generation row as failed when the dispatch
   * itself could not reach the agent-server or the worker aborted. Best
   * effort; the row is the only trace of the attempt.
   */
  async closeVerificationSuiteGenerationAsFailed(executionId: number): Promise<void> {
    try {
      await this.close(executionId, {
        status: "Failed",
        result: null,
        error: "Verification suite could not be delivered to the agent server.",
        interruptionReason: "dispatch_failed",
        inputTokens: null,
        outputTokens: null,
      })
    } catch {
      // A row already completed or vanished; nothing else to close.
    }
  }

  /**
   * Registers a direct invocation with an explicit agent input.
   *
   * Unlike open(), no evaluation or project version is involved: the row is
   * created with evaluationId null and the input travels untouched (except a
   * workspace guard on `root_path`). Traversal outside the workspace throws
   * synchronously; a missing checkout fails the row in the background.
   */
  async openDirect(agentType: string, input: AgentInput, project?: DirectProjectTarget, preflightToken?: string): Promise<StoredAgentExecution> {
    if (preflightToken && (!project || agentType !== "architecture_context")) {
      throw new InvalidDirectInputError("Analysis preflight is valid only for project-targeted architecture_context execution")
    }
    if (project) {
      if (agentType !== "architecture_context" || Object.keys(input).length !== 0) {
        throw new InvalidDirectInputError("Project-targeted direct execution requires architecture_context and no explicit input")
      }
      const [configuration] = preflightToken
        ? [await this.takeArchitectureContextPreflight(preflightToken, project)]
        : await this.settings.prepareExecution([agentType])
      const created = await this.executions.createExecutionsForProject(
        project.projectId, project.branch, project.commitHash, [configuration!], "ArchitectureContext",
      )
      const execution = created.executions[agentType]!
      const trace = this.traceEnvelope(execution, project)
      if (trace !== undefined) writeTraceEvent(trace, { event: created.reused ? "agent.execution.reused" : "agent.execution.opened", status: "running", message: created.reused ? "Reused project architecture context execution" : "Opened architecture context execution", details: { reused: created.reused } })
      if (!created.reused) {
        this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })
        void this.dispatchProjectContext(execution, project.commitHash, configuration!.transport)
      }
      return execution
    }
    const sanitized = sanitizeDirectInput(input, this.workspaceDir)
    const [configuration] = await this.settings.prepareExecution([agentType])

    const execution = await this.executions.create({
      agentType,
      evaluationId: null,
      configuration: configuration!,
    } satisfies NewAgentExecution)

    this.log.info(`Opened direct execution ${execution.id} agentType=${agentType}`)

    this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })

    void this.dispatchDirect(execution, sanitized, configuration!.transport)

    return execution
  }

  /** Standalone revalidation of persisted findings under the project version.
   *  It is independent of the quality-audit pipeline and its callback contract. */
  async openFindingResolution(projectId: number, branch: string | null, commitHash: string, findings: AgentInput[], sourceAuditId: number): Promise<StoredAgentExecution> {
    const [configuration] = await this.settings.prepareExecution([FINDING_RESOLUTION_AGENT_TYPE])
    const created = await this.executions.createExecutionsForProject(
      projectId, branch, commitHash, [configuration!], "FindingResolution",
    )
    const execution = created.executions[FINDING_RESOLUTION_AGENT_TYPE]!
    this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })
    void this.dispatchFindingResolution(execution, commitHash, findings, sourceAuditId, configuration!.transport)
    return execution
  }

  private async dispatchFindingResolution(execution: StoredAgentExecution, commitHash: string, findings: AgentInput[], sourceAuditId: number, config: AgentRunConfig): Promise<void> {
    try {
      if (execution.evaluationId === null) throw new Error("Finding resolution requires a project version")
      const target = await this.targets.resolve(execution.evaluationId)
      const input = sanitizeDirectInput({ root_path: String(target.root_path) }, this.workspaceDir)
      assertDirectCheckout(input)
      await this.agents.run(FINDING_RESOLUTION_AGENT_TYPE, {
        repository_path: String(input.root_path),
        findings,
        commit_hash: commitHash,
        source_audit_id: sourceAuditId,
      }, execution.id, config)
    } catch (error) {
      await this.fail(execution.id, error instanceof Error ? error.message : String(error), undefined, error)
    }
  }

  private async dispatchProjectContext(execution: StoredAgentExecution, commitHash: string, config: AgentRunConfig): Promise<void> {
    const trace = this.traceEnvelope(execution, { commitHash })
    try {
      if (trace) writeTraceEvent(trace, { event: "agent.project_context.dispatch_started", spanId: trace.spanId, parentSpanId: trace.traceId, status: "running", message: "Resolving repository target and queued checkout" })
      const input = await this.targets.resolve(execution.evaluationId!)
      const sanitized = sanitizeDirectInput({ root_path: input.root_path, commit_hash: commitHash }, this.workspaceDir)
      assertDirectCheckout(sanitized)
      if (trace) writeTraceEvent(trace, { event: "agent.project_context.dispatch_ready", spanId: trace.spanId, parentSpanId: trace.traceId, status: "running", message: "Repository target resolved and checkout asserted", details: { repositoryPath: sanitized.root_path, commitHash } })
      await this.agents.run(execution.agentType, sanitized, execution.id, config, trace)
    } catch (error) {
      if (trace) writeTraceEvent(trace, { event: "agent.project_context.dispatch_failed", spanId: trace.spanId, status: "error", message: error instanceof Error ? error.message : "Architecture context dispatch failed", details: traceFailureDetails(error) })
      await this.fail(execution.id, "Architecture context dispatch failed", undefined, error)
    }
  }

  async openProjectArchitecturePipelineForProject(projectId: number, branch: string, commitHash: string): Promise<ProjectArchitectureAnalysisRequest> {
    const configurations = await this.settings.prepareExecution([...PROJECT_ARCHITECTURE_PIPELINE_STAGES])
    const result = await this.executions.createExecutionsForProject(projectId, branch, commitHash, configurations)
    const executions = {
      orientation: result.executions[PROJECT_ARCHITECTURE_PIPELINE_STAGES[0]]!,
      architecture: result.executions[PROJECT_ARCHITECTURE_PIPELINE_STAGES[1]]!,
      semantic_validation: result.executions[PROJECT_ARCHITECTURE_PIPELINE_STAGES[2]]!,
    }
    for (const execution of Object.values(executions)) {
      this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })
    }
    const configs: Record<string, AgentRunConfig> = {}
    for (const configuration of configurations) configs[configuration.agentType] = configuration.transport
    void this.dispatchPipelineByName(PROJECT_ARCHITECTURE_PIPELINE_NAME, executions, configs)
    return { versionId: result.versionId, evaluationId: result.evaluationId, executions }
  }

  async openQualityAudit(projectId: number, branch: string, commitHash: string, attributes: string[], options: AuditOperatingOptions = {},
    contextSource?: import("../quality-audit/audit-run-configuration.js").AuditRunConfiguration["architectureContext"]) {
    if (options.maintainability_selection !== undefined) {
      await this.settings.validateMaintainabilitySelection(options.maintainability_selection)
    }
    const agentType = attributes.includes("maintainability") ? MAINTAINABILITY_AGENT_TYPE
      : attributes.includes("security") ? SECURITY_AGENT_TYPE : FUNCTIONAL_ADEQUACY_AGENT_TYPE
    const configurations = await this.settings.prepareExecution([
      ...(attributes.includes("maintainability") ? [MAINTAINABILITY_AGENT_TYPE] : []),
      ...(attributes.includes("security") ? [SECURITY_AGENT_TYPE] : []),
      ...(attributes.includes("functional_adequacy") && options.functional_requirements?.length ? [FUNCTIONAL_ADEQUACY_AGENT_TYPE] : []),
    ])
    const rootConfiguration = configurations.find((item) => item.agentType === agentType)!
    const configs: Record<string, AgentRunConfig> = {}
    for (const configuration of configurations) {
      const participants = await this.settings.modelParticipants(configuration.agentType)
      for (const participant of participants) configs[participant] = configuration.transport
    }
    const scope = auditRunConfiguration(await this.settings.list(), branch, commitHash, attributes, options.maintainability_selection)
    if (contextSource) scope.architectureContext = { ...contextSource }
    const maintainability = scope.scopes.find((attribute) => attribute.id === "maintainability")
    const effectiveOptions = maintainability ? { ...options, maintainability_selection: Object.fromEntries(
      maintainability.subcharacteristics.map((child) => [child.id, child.investigators.map((agent) => agent.id)])) } : options
    if (effectiveOptions.maintainability_selection !== undefined) {
      await this.settings.validateMaintainabilitySelection(effectiveOptions.maintainability_selection)
    }
    const snapshot = { ...rootConfiguration.snapshot, auditConfiguration: scope }
    const result = await this.executions.createExecutionsForProject(projectId, branch, commitHash, [{ ...rootConfiguration, snapshot }], "QualityAudit")
    const execution = result.executions[agentType]!
    const trace = this.traceEnvelope(execution, { projectId, branch, commitHash })
    if (trace) writeTraceEvent(trace, { event: "quality_audit.execution.opened", status: "running", message: "Opened quality audit execution", details: { projectId, branch, commitHash, attributes } })
    await this.executions.patchResult(execution.id, JSON.stringify({ attributes }))
    this.invalidateMonitorProjection(execution.id)
    this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })
    void this.dispatchQualityAudit(execution, configs, commitHash, attributes, effectiveOptions)
    return { versionId: result.versionId, evaluationId: result.evaluationId, executionId: execution.id }
  }

  /** Domain adapter entry: the existing lifecycle owns dispatch, recovery and cancellation. */
  async dispatchExploratoryFunctionalAudit(id: number, commitHash: string, options: AuditOperatingOptions) {
    const execution = await this.require(id)
    this.events.broadcast({ type: "agent-execution.opened", execution: toEvent(execution) })
    void this.dispatchQualityAudit(execution, {}, commitHash, [FUNCTIONAL_ADEQUACY_AGENT_TYPE], options)
  }

  private async dispatchQualityAudit(execution: StoredAgentExecution, configs: Record<string, AgentRunConfig>, commitHash: string, attributes: string[], options: AuditOperatingOptions) {
    const recoveryDeadline = Date.now() + QUALITY_AUDIT_INVOKE_TIMEOUT_MS
    const trace = this.traceEnvelope(execution, { commitHash })
    let posted = false
    try {
      if (execution.evaluationId === null || !this.agents.runPipelineByName) throw new Error("Quality-audit pipeline is unavailable")
      if (!await this.executions.claimAuditDispatch(execution.id)) {
        if (trace) writeTraceEvent(trace, { event: "quality_audit.dispatch.claim", status: "error", errorCode: "claim_contended", message: "Quality audit dispatch claim was contended", details: { claimed: false } })
        this.queueAuditCancellation(execution.id)
        return
      }
      if (trace) writeTraceEvent(trace, { event: "quality_audit.dispatch.claim", status: "ok", message: "Quality audit dispatch claimed", details: { claimed: true } })
      const input = await this.targets.resolve(execution.evaluationId)
      await this.markRunning(execution.id)
      const current = await this.require(execution.id)
      if (this.isTerminal(current) || current.cancellationRequestedAt) {
        if (!this.isTerminal(current) && !this.auditRunId(current)) await this.closeCancelledAudit(current)
        else this.queueAuditCancellation(execution.id)
        return
      }
      posted = true
      if (trace) writeTraceEvent(trace, { event: "quality_audit.dispatch.sent", spanId: trace.spanId, parentSpanId: trace.traceId, status: "running", message: "Quality audit pipeline dispatched", details: { attributes } })
      const payload = await this.agents.runPipelineByName("quality-audit", {
        ...options,
        root_path: String(input.root_path), commit_hash: commitHash, attributes,
      }, { [execution.agentType]: execution.id }, configs, undefined, trace)
      if (trace) writeTraceEvent(trace, { event: "quality_audit.dispatch.response", spanId: trace.spanId, status: "ok", message: "Quality audit pipeline returned", details: { stageKeys: Object.keys(payload ?? {}) } })
      await this.closeAudit(execution.id, payload["audit"])
    } catch (error) {
      const current = await this.require(execution.id)
      if (current.cancellationRequestedAt && !this.isTerminal(current)) {
        if (!posted && !this.auditRunId(current)) await this.closeCancelledAudit(current)
        else this.queueAuditCancellation(execution.id)
        return
      }
      if (trace) writeTraceEvent(trace, { event: "quality_audit.dispatch.failed", spanId: trace.spanId, status: "error", errorCode: error instanceof AgentTransportError ? error.code : error instanceof Error ? error.name : "quality_audit_dispatch_failed", message: error instanceof Error ? error.message : "Quality audit dispatch failed", details: traceFailureDetails(error) })
      if (error instanceof AgentTransportError && error.outcomeUncertain) {
        try {
          await this.reconcileAudit(execution.id, attributes, recoveryDeadline)
        } catch (recoveryError) {
          await this.fail(execution.id, recoveryError instanceof Error ? recoveryError.message : "Audit outcome could not be confirmed", "audit_outcome_unconfirmed", recoveryError)
        }
        return
      }
      await this.fail(execution.id, error instanceof Error ? error.message : String(error), undefined, error)
    }
  }

  private async closeAudit(id: number, audit: AgentInput | undefined) {
    const manifest = audit?.["artifacts"] === undefined ? null : parseArtifactManifest(audit["artifacts"])
    const hasLegacyArtifacts = typeof audit?.["report"] === "object" && typeof audit?.["docx_base64"] === "string"
    if (!audit || typeof audit["run_id"] !== "string" || (!manifest && !hasLegacyArtifacts)) {
      throw new Error("Quality-audit pipeline returned no report artifacts")
    }
    const current = await this.require(id)
    const inputs = (current.invocations ?? []).flatMap((receipt) => typeof receipt.input_tokens === "number" ? [receipt.input_tokens] : [])
    const outputs = (current.invocations ?? []).flatMap((receipt) => typeof receipt.output_tokens === "number" ? [receipt.output_tokens] : [])
    const inputTokens = inputs.length ? inputs.reduce((total, value) => total + value, 0) : null
    const outputTokens = outputs.length ? outputs.reduce((total, value) => total + value, 0) : null
    // Completion describes delivery, independently of the report's quality status.
    const storedAudit = manifest
      ? { attributes: audit["attributes"], status: audit["status"], run_id: audit["run_id"], error_detail: audit["error_detail"], artifacts: manifest }
      : { attributes: audit["attributes"], status: audit["status"], run_id: audit["run_id"], error_detail: audit["error_detail"], report: audit["report"], docx_base64: audit["docx_base64"] }
    const auditTrace = this.traceEnvelope(current)
    if (auditTrace) writeTraceEvent(auditTrace, { event: "quality_audit.audit.closed", status: "ok", message: "Quality audit closed", details: { auditStatus: String(storedAudit.status), interruptionReason: storedAudit.status === "completed" ? null : String(storedAudit.status), runId: String(storedAudit.run_id), inputUnits: inputTokens, outputUnits: outputTokens, artifactFormat: manifest ? "manifest" : "legacy" } })
    await this.close(id, {
      status: "Completed", result: JSON.stringify(storedAudit), error: null,
      errorDetail: readExecutionErrorDetail(audit["error_detail"]),
      inputTokens, outputTokens, estimatedTokens: current.estimatedTokens ?? 0,
      interruptionReason: audit["status"] === "completed" ? null : String(audit["status"]),
    })
  }

  private async reconcileAudit(id: number, attributes: string[], deadline: number) {
    this.log.info(`Execution ${id}: connection interrupted; confirming the existing audit without restarting it`)
    const trace = this.traceEnvelope(await this.require(id))
    if (trace) writeTraceEvent(trace, { event: "quality_audit.reconcile.started", message: "Audit reconciliation started", details: { attributes } })
    let attempts = 0
    // At least one status lookup even if the HTTP deadline itself just expired.
    do {
      const current = await this.require(id)
      if (current.status === "Completed" || current.status === "Failed") {
        if (trace) writeTraceEvent(trace, { event: "quality_audit.reconcile.confirmed", status: "ok", message: "Audit already closed before reconciliation", details: { attempts } })
        return
      }
      let runId = current.invocations?.[0]?.run_id
      try { runId = (JSON.parse(current.result ?? "{}") as { run_id?: string }).run_id ?? runId } catch { /* Retained receipts are the fallback. */ }
      if (runId && (this.agents.getAuditArtifacts || this.agents.getAuditResult)) {
        try {
          const audit = this.agents.getAuditArtifacts
            ? await this.agents.getAuditArtifacts(runId, attributes)
            : await this.agents.getAuditResult?.(runId, attributes) ?? null
          if (audit) {
            if (trace) writeTraceEvent(trace, { event: "quality_audit.reconcile.confirmed", status: "ok", message: "Audit confirmed during reconciliation", details: { attempts } })
            await this.closeAudit(id, audit)
            return
          }
        } catch (error) {
          attempts += 1
          if (error instanceof AuditRunUnavailableError) {
            if (trace) writeTraceEvent(trace, { event: "quality_audit.reconcile.unavailable", status: "error", errorCode: "audit_run_unavailable", message: "Audit outcome unrecoverable: the agent-server no longer retains the run", details: { attempts } })
            throw new Error("Audit outcome could not be recovered: the agent-server no longer retains the run; this does not confirm agent failure", { cause: error })
          }
          if (error instanceof AuditArtifactsUnavailableError) {
            if (trace) writeTraceEvent(trace, { event: "quality_audit.reconcile.unavailable", status: "error", errorCode: "audit_artifacts_unavailable", message: "Audit persisted but its report artifacts are unavailable", details: { attempts } })
            throw new Error("Audit persisted to memory but its report artifacts are unavailable", { cause: error })
          }
          // A transient status/report retrieval failure must not close a live run.
          this.log.info(`Execution ${id}: audit reconciliation temporarily unavailable`)
        }
      }
      if (Date.now() >= deadline) break
      await delay(Math.min(5000, deadline - Date.now()), undefined, { ref: false })
    } while (Date.now() <= deadline)
    if (trace) writeTraceEvent(trace, { event: "quality_audit.reconcile.failed", status: "error", errorCode: "audit_outcome_unconfirmed", message: "Audit outcome could not be confirmed before the recovery deadline", details: { attempts } })
    throw new Error("Audit outcome could not be confirmed before the recovery deadline; communication was interrupted, not a confirmed agent failure")
  }

  /** Starts the agent and then gets out of the way. Never throws: a failure here
   *  is written to the row instead, because a run that failed silently is worse
   *  than one that failed loudly. */
  private async dispatch(execution: StoredAgentExecution, config: AgentRunConfig): Promise<void> {
    const trace = this.traceEnvelope(execution)
    try {
      if (execution.evaluationId === null) {
        throw new Error(`Execution ${execution.id} has no evaluation to resolve`)
      }

      const input = await this.targets.resolve(execution.evaluationId)

      await this.agents.run(execution.agentType, input, execution.id, config, trace)
    } catch (error) {
      if (trace) writeTraceEvent(trace, { event: "agent.dispatch.failed", status: "error", message: error instanceof Error ? error.message : "Agent dispatch failed", details: traceFailureDetails(error) })
      // The agent never got far enough to report for itself.
      await this.fail(execution.id, error instanceof Error ? error.message : String(error), undefined, error)
    }
  }

  /** Direct twin of dispatch: the input is already known, only the checkout is
   *  verified before handing it to the agent. Never throws. */
  private async dispatchDirect(execution: StoredAgentExecution, input: AgentInput, config: AgentRunConfig): Promise<void> {
    const trace = this.traceEnvelope(execution)
    try {
      assertDirectCheckout(input)

      await this.agents.run(execution.agentType, input, execution.id, config, trace)
    } catch (error) {
      if (trace) writeTraceEvent(trace, { event: "agent.dispatch.failed", status: "error", message: error instanceof Error ? error.message : "Agent dispatch failed", details: traceFailureDetails(error) })
      await this.fail(execution.id, error instanceof Error ? error.message : String(error), undefined, error)
    }
  }

  /** Starts any registered pipeline by name and then gets out of the way.
   *  Never throws: a failure here fails every row, because no stage got far
   *  enough to report for itself.
   *
   *  The pipeline-level diagram (mermaid) is not a stage row: once the run
   *  returns it is merged into the finished architecture row, so the frontend
   *  can render it from the same result it already parses. */
  private async dispatchPipelineByName(pipeline: string, executions: Record<string, StoredAgentExecution>, configs: Record<string, AgentRunConfig>): Promise<void> {
    const ids = Object.keys(executions)
    try {
      const first = executions[ids[0]!]!
      if (first.evaluationId === null) {
        throw new Error(`Execution ${first.id} has no evaluation to resolve`)
      }

      if (this.agents.runPipelineByName === undefined) {
        throw new Error("The agent invoker does not support pipelines")
      }

      const input = await this.targets.resolve(first.evaluationId)
      const executionIds: Record<string, number> = {}
      for (const [stage, execution] of Object.entries(executions)) executionIds[stage] = execution.id

      const payload = await this.agents.runPipelineByName(pipeline, { root_path: String(input.root_path) }, executionIds, configs)
      await this.attachDiagram(executions["architecture"], payload)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      for (const execution of Object.values(executions)) await this.fail(execution.id, message, undefined, error)
    }
  }

  /** Merges the pipeline-level rendered diagram into the finished
   *  architecture row. Never throws: a missing diagram only means the
   *  frontend falls back to the structured counts. */
  private async attachDiagram(architecture: StoredAgentExecution | undefined, payload: unknown): Promise<void> {
    try {
      if (architecture === undefined) return
      const diagram = (payload as { diagram?: unknown } | null)?.diagram
      if (typeof diagram !== "object" || diagram === null) return
      const diagramRecord = diagram as Record<string, unknown>
      const { mermaid, report_origin, report_hash } = diagramRecord
      if (typeof mermaid !== "string" || mermaid.trim() === "") return

      const current = await this.executions.findById(architecture.id)
      if (current === null || current.status !== "Completed" || current.result === null) return
      let record: Record<string, unknown>
      try {
        const parsed: unknown = JSON.parse(current.result)
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return
        record = parsed as Record<string, unknown>
      } catch {
        return
      }
      if (typeof record["architecture_diagram"] === "object" && record["architecture_diagram"] !== null) return

      const patched = await this.executions.patchResult(
        architecture.id,
        JSON.stringify({
          ...record,
          architecture_diagram: {
            mermaid,
            structure: diagramRecord["structure"],
            views: Array.isArray(diagramRecord["views"]) ? diagramRecord["views"] : [],
            legend: Array.isArray(diagramRecord["legend"]) ? diagramRecord["legend"] : [],
            deviation_notes: Array.isArray(diagramRecord["deviation_notes"]) ? diagramRecord["deviation_notes"] : [],
            limitations: Array.isArray(diagramRecord["limitations"]) ? diagramRecord["limitations"] : [],
            report_origin: typeof report_origin === "string" ? report_origin : "original",
            ...(typeof report_hash === "string" ? { report_hash } : {}),
          },
        }),
      )
      this.invalidateMonitorProjection(architecture.id)
      this.events.broadcast({ type: "agent-execution.updated", execution: toEvent(patched) })
    } catch {
      this.log.error(`Could not attach the diagram to execution ${architecture?.id}`)
    }
  }

  /** Marks an invocation as in flight. Optional: the agent-server may skip it. */
  async markRunning(id: number, runId?: string): Promise<StoredAgentExecution> {
    const existing = await this.require(id)
    if (existing.status === "Completed" || existing.status === "Failed") return existing

    const execution = await this.executions.markRunning(id, runId)
    this.invalidateMonitorProjection(id)
    if (execution.cancellationRequestedAt) this.queueAuditCancellation(id)
    return execution
  }

  async updateUsage(id: number, usage: AgentExecutionUsage): Promise<StoredAgentExecution> {
    await this.require(id)
    const execution = await this.executions.updateUsage(id, usage)
    this.invalidateMonitorProjection(id)
    return execution
  }

  /**
   * Closes an invocation with the agent's outcome.
   *
   * `result` is the serialized agent output and stays opaque here: each agent
   * defines its own shape, so the backend has no reason to know its fields.
   */
  async complete(id: number, completion: AgentExecutionCompletion): Promise<StoredAgentExecution> {
    const existing = await this.require(id)

    if (existing.status === "Completed" || existing.status === "Failed") {
      // A late or duplicated callback must not overwrite a finished run.
      return existing
    }

    if (existing.cancellationRequestedAt && completion.status === "Failed") {
      this.queueAuditCancellation(id)
      return existing
    }

    if (completion.status === "Failed" && !completion.error) {
      throw new InvalidCompletionError("status Failed requires an error message")
    }

    if (completion.errorDetail != null && !readExecutionErrorDetail(completion.errorDetail)) {
      throw new InvalidCompletionError("Invalid structured execution error")
    }

    this.invalidateMonitorProjection(id)
    return this.executions.complete(id, completion)
  }

  async recordInvocation(id: number, receipt: import("./invocationReceipt.js").InvocationReceipt): Promise<StoredAgentExecution> {
    const current = await this.require(id)
    this.invalidateMonitorProjection(id)
    const recordedTrace = this.traceEnvelope(current)
    const startedAt = Date.now()
    try {
      const execution = await this.executions.recordInvocation(id, receipt, recordedTrace
        ? (attempt, code) => writeTraceEvent(recordedTrace, { event: "quality_audit.invocation.retry", status: "running", message: `Invocation receipt write retried (attempt ${attempt})`, details: { attempt, code, invocationId: receipt.invocation_id, agentType: receipt.agent_id } })
        : undefined)
      if (recordedTrace) writeTraceEvent(recordedTrace, { event: "quality_audit.invocation.recorded", status: "ok", message: "Invocation receipt persisted", durationMs: Date.now() - startedAt, details: { invocationId: receipt.invocation_id, agentType: receipt.agent_id, status: receipt.status } })
      if (execution.cancellationRequestedAt) this.queueAuditCancellation(id)
      return execution
    } catch (error) {
      if (recordedTrace) writeTraceEvent(recordedTrace, { event: "quality_audit.invocation.failed", status: "error", errorCode: error instanceof Error ? error.name : "record_invocation_failed", message: "Invocation receipt failed to persist", durationMs: Date.now() - startedAt, details: { invocationId: receipt.invocation_id, agentType: receipt.agent_id, status: receipt.status } })
      throw error
    }
  }

  async findById(id: number): Promise<StoredAgentExecution> {
    return this.require(id)
  }

  /** Serves the compact monitor projection without re-parsing the audit
   *  report on every poll; the fingerprint query never reads the payload. */
  async findMonitorExecution(id: number): Promise<StoredAgentExecution> {
    const fingerprint = await this.executions.findMonitorFingerprint(id)
    if (fingerprint === null) {
      throw new AgentExecutionNotFoundError(id)
    }
    const cached = this.monitorProjections.get(id)
    if (cached && cached.fingerprint === fingerprint) {
      return cached.value
    }
    const value = monitorExecution(await this.require(id))
    this.monitorProjections.delete(id)
    this.monitorProjections.set(id, { fingerprint, value })
    if (this.monitorProjections.size > 256) {
      const oldest = this.monitorProjections.keys().next().value
      if (oldest !== undefined) this.monitorProjections.delete(oldest)
    }
    return value
  }

  /** Executions are mutated on every callback; drop the stale projection. */
  private invalidateMonitorProjection(id: number): void {
    this.monitorProjections.delete(id)
  }

  async recentIds(): Promise<number[]> {
    return this.executions.recentIds(50)
  }

  private async close(id: number, completion: AgentExecutionCompletion): Promise<void> {
    const execution = await this.complete(id, completion)
    this.traceEnvelopes.delete(id)

    this.log.info(`Execution ${id} closed as ${execution.status}`)

    this.events.broadcast({ type: "agent-execution.updated", execution: toEvent(execution) })
  }

  /** Records a failure without letting the recording itself throw: the row is
   *  the only trace of this run, so an error while writing it must not silence
   *  the one that caused it. */
  private async fail(id: number, _message: string, interruptionReason?: string, cause?: unknown): Promise<void> {
    const occurredAt = new Date().toISOString()
    this.log.error(`Execution ${id} failed (${interruptionReason ?? "backend_dispatch_failed"})`)
    const failureTrace = await this.require(id).then((execution) => this.traceEnvelope(execution)).catch(() => undefined)
    if (failureTrace) writeTraceEvent(failureTrace, { event: "quality_audit.execution.failed", status: "error", errorCode: interruptionReason ?? "backend_dispatch_failed", message: `Execution closed as failed (${interruptionReason ?? "backend_dispatch_failed"})`, details: { interruptionReason: interruptionReason ?? "backend_dispatch_failed", exceptionType: cause instanceof Error ? cause.name : undefined } })

    try {
      const retained = interruptionReason === "audit_outcome_unconfirmed" ? await this.require(id) : null
      await this.close(id, {
        status: "Failed",
        result: retained?.result ?? null,
        error: publicErrorMessages[publicErrorCode(interruptionReason ?? "backend_dispatch_failed")],
        errorDetail: { agentId: "backend", invocationId: null, occurredAt,
          code: interruptionReason ?? "backend_dispatch_failed",
          exceptionType: cause instanceof Error ? cause.name.slice(0, 128) : null,
          message: publicErrorMessages[publicErrorCode(interruptionReason ?? "backend_dispatch_failed")] },
        inputTokens: null,
        outputTokens: null,
        ...(interruptionReason ? { interruptionReason } : {}),
      })
    } catch {
      this.log.error(`Could not record the failure of execution ${id}`)
    }
  }

  private async require(id: number): Promise<StoredAgentExecution> {
    const execution = await this.executions.findById(id)

    if (execution === null) {
      throw new AgentExecutionNotFoundError(id)
    }

    return execution
  }
}

function toEvent(execution: StoredAgentExecution): AgentExecutionEvent["execution"] {
  return {
    invocations: invocationEvents(execution.invocations),
    id: execution.id,
    evaluationId: execution.evaluationId,
    agentType: execution.agentType,
    status: execution.status,
    // Audit artifacts are retrieved through project-scoped report endpoints;
    // avoid broadcasting source inventories and binary base64 to every client.
    result: [MAINTAINABILITY_AGENT_TYPE, SECURITY_AGENT_TYPE, FUNCTIONAL_ADEQUACY_AGENT_TYPE].includes(execution.agentType) ? null : execution.result,
    error: execution.error,
    errorDetail: executionErrorEvent(execution.errorDetail),
    inputTokens: execution.inputTokens,
    outputTokens: execution.outputTokens,
    estimatedTokens: execution.estimatedTokens,
    interruptionReason: execution.interruptionReason,
    createdAt: execution.createdAt,
    startedAt: execution.startedAt,
    finishedAt: execution.finishedAt,
    cancellationRequestedAt: execution.cancellationRequestedAt ?? null,
  }
}

export { INITIAL_STATUS }
export type { AgentExecutionStatus, AgentInput, StoredAgentExecution }
