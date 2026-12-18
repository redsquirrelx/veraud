import { it } from "node:test"
import { once } from "node:events"
import assert from "node:assert/strict"
import { execSync } from "node:child_process"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { buildApp } from "../../../../backend/src/app.js"
import { AuditSettingsService } from "../../../../backend/src/modules/quality-audit/audit-settings.service.js"
import { makeQualityAuditCatalogSource, TEST_MAINTAINABILITY_AGENTS } from "../../../../backend/src/tests/helpers/agentCatalog.js"
import { auditResponseSerialization } from "../../../../backend/src/tests/helpers/responseSerializationAudit.js"
import type { AgentInput, PipelineInput } from "../../../../backend/src/infrastructure/agent-server-client/agent-server.client.js"
import type { AuditRunConfiguration } from "../../../../backend/src/modules/quality-audit/audit-run-configuration.js"
import { AgentTransportError } from "../../../../backend/src/infrastructure/agent-server-client/agent-server.client.js"
import { seedArchitectureContext } from "../../../../backend/src/tests/helpers/architectureContext.js"

const selections = [["maintainability"], ["security"], ["maintainability", "security"], ["security", "maintainability"],
  ["functional_adequacy"], ["maintainability", "functional_adequacy"], ["security", "functional_adequacy"],
  ["maintainability", "security", "functional_adequacy"]]

for (const withSecurity of [false, true]) {
  it(`runs exploratory functional adequacy through the unchanged audit endpoint without functional credentials (security: ${withSecurity})`, async () => {
    const dir = mkdtempSync(join(tmpdir(), "veraud-functional-exploration-"))
    const databaseUrl = `file:${join(dir, "test.db")}`
    execSync("pnpm prisma migrate deploy", {
      cwd: fileURLToPath(new URL("../../../../backend", import.meta.url)), env: { ...process.env, DATABASE_URL: databaseUrl }, stdio: "ignore",
    })
    const workspaceDir = join(dir, "workspace")
    mkdirSync(join(workspaceDir, "555-acme-shop"), { recursive: true })
    writeFileSync(join(workspaceDir, "555-acme-shop", "main.ts"), "export const value = 1")
    const attributes = [...(withSecurity ? ["security"] : []), "functional_adequacy"]
    let dispatched!: () => void
    const dispatch = new Promise<void>((resolve) => { dispatched = resolve })
    let finish!: (value: Record<string, AgentInput>) => void
    const pending = new Promise<Record<string, AgentInput>>((resolve) => { finish = resolve })
    let verifications = 0
    let dispatches = 0
    const { app, db } = await buildApp({ databaseUrl, workspaceDir, silent: true,
      makeAgentCatalogSource: makeQualityAuditCatalogSource,
      makeModelAccessVerifier: () => ({ verify: async () => { verifications++ } }),
      makeAgentInvoker: () => ({ run: async () => ({}), runPipelineByName: async (pipeline, input, ids, configs) => {
        dispatches++
        assert.equal(pipeline, "quality-audit")
        assert.deepEqual(input.attributes, attributes)
        assert.deepEqual(Object.keys(configs), withSecurity ? ["security"] : [])
        assert.deepEqual(Object.keys(ids), [withSecurity ? "security" : "functional_adequacy"])
        assert.equal(input.commit_hash, "a".repeat(40))
        assert.deepEqual(input.functional_requirements, withSecurity ? [] : undefined)
        dispatched()
        return pending
      } }),
    })
    try {
      const project = await db.project.create({ data: { githubRepositoryId: 555n, repositoryOwner: "acme", repositoryName: "shop", status: "READY" } })
      if (withSecurity) {
        const provider = await db.aiProvider.create({ data: { name: "test" } })
        const model = await db.aiModel.create({ data: { name: "offline", aiProviderId: provider.id } })
        const credential = await db.aiCredential.create({ data: { name: "test-key", apiKey: "secret-test-key", aiProviderId: provider.id } })
        await db.agentSettings.update({ where: { agentType: "security" }, data: { aiModelId: model.id, aiCredentialId: credential.id } })
      }
      const url = `/api/projects/${project.id}/audits`
      const body = { branch: "main", commitHash: "a".repeat(40), attributes, ...(withSecurity ? { functional_requirements: [] } : {}) }
      if (!withSecurity) {
        await db.agentSettings.update({ where: { agentType: "functional_adequacy" }, data: { availability: "not_executed" } })
        assert.equal((await app.inject({ method: "POST", url, payload: body })).statusCode, 422)
        assert.equal(await db.evaluation.count(), 0, "Unavailable agents must not open deterministic audit rows")
        await db.agentSettings.update({ where: { agentType: "functional_adequacy" }, data: { availability: "available" } })
      }
      const opened = await app.inject({ method: "POST", url, payload: body })
      assert.equal(opened.statusCode, 202, opened.body)
      assert.deepEqual(Object.keys(opened.json()).sort(), ["evaluationId", "executionId", "versionId"])
      await dispatch
      assert.equal(verifications, withSecurity ? 1 : 0)
      const id = opened.json().executionId
      assert.equal((await db.evaluation.findUniqueOrThrow({ where: { id: opened.json().evaluationId } })).type, "QualityAudit")
      const row = await db.agentExecution.findUniqueOrThrow({ where: { id } })
      if (!withSecurity) assert.equal(row.configurationSnapshot, null, "Never fabricate a model snapshot for deterministic execution")
      assert.equal((await app.inject({ method: "POST", url, payload: body })).statusCode, 422)
      assert.equal((await app.inject({ method: "POST", url: `/api/projects/${project.id}/functional-adequacy`, payload: body })).statusCode, 404)
      const history = await app.inject({ url })
      assert.equal(history.json().length, 1)
      assert.deepEqual(history.json()[0].attributes, attributes)
      finish({ audit: { attributes, status: "completed", run_id: "exploratory-run", report: { identification: { audit_id: "exploratory-run" } },
        docx_base64: Buffer.from("PK-exploratory-report").toString("base64") } })
      for (let attempt = 0; attempt < 100; attempt++) {
        if ((await db.agentExecution.findUniqueOrThrow({ where: { id } })).status === "Completed") break
        await new Promise((resolve) => setTimeout(resolve, 10))
      }
      assert.equal((await db.agentExecution.findUniqueOrThrow({ where: { id } })).status, "Completed")
      assert.equal((await app.inject({ url: `${url}/${id}/report.docx` })).statusCode, 200)
      assert.equal(dispatches, 1)
      assert.equal((await app.inject({ method: "POST", url, payload: { ...body,
        functional_requirements: [{ requirement_id: "REQ-001", description: "List items." }] } })).statusCode, 422,
      "Requirements mode still needs its configured functional model")
    } finally {
      finish({})
      await app.close()
      await db.$disconnect()
    }
  })
}

for (const { attributes, disconnect } of [...selections.map((attributes) => ({ attributes, disconnect: false })),
  { attributes: ["maintainability"], disconnect: true }]) {
it(`runs a ${attributes.join("+")} audit${disconnect ? " after losing its HTTP connection" : ""} and persists one partial report and Word artifact independently of architecture`, async () => {
  const agentType = attributes.includes("maintainability") ? "maintainability_manager" : attributes.includes("security") ? "security" : "functional_adequacy"
   const agents = [...(attributes.includes("maintainability") ? TEST_MAINTAINABILITY_AGENTS : []),
     ...(attributes.includes("security") ? ["security"] : []),
     ...(attributes.includes("functional_adequacy") ? ["functional_adequacy"] : [])]
  const dir = mkdtempSync(join(tmpdir(), "veraud-quality-"))
  const databaseUrl = `file:${join(dir, "test.db")}`
  execSync("pnpm prisma migrate deploy", {
    cwd: fileURLToPath(new URL("../../../../backend", import.meta.url)), env: { ...process.env, DATABASE_URL: databaseUrl }, stdio: "ignore",
  })
  const workspaceDir = join(dir, "workspace")
  mkdirSync(join(workspaceDir, "555-acme-shop"), { recursive: true })
  writeFileSync(join(workspaceDir, "555-acme-shop", "main.ts"), "export const value = 1")
  let finish!: (result: Record<string, AgentInput>) => void
  const pending = new Promise<Record<string, AgentInput>>((resolve) => { finish = resolve })
  let loseConnection!: () => void
  const connectionLost = new Promise<void>((resolve) => { loseConnection = resolve })
  let reconciled!: () => void
  const recovering = new Promise<void>((resolve) => { reconciled = resolve })
  let dispatches = 0
  let seen: PipelineInput | undefined
  const options = { databaseUrl, workspaceDir, silent: true, makeAgentCatalogSource: makeQualityAuditCatalogSource, makeModelAccessVerifier: () => ({ verify: async () => {} }) }
  const { app, db } = await buildApp({ ...options, makeAgentInvoker: () => ({
     run: async () => ({}), runPipelineByName: async (name, input, ids, configs) => {
      dispatches++
      assert.equal(name, "quality-audit")
       assert.ok(ids[agentType])
        assert.equal(Object.keys(ids).length, 1)
       assert.deepEqual(Object.keys(configs).sort(), agents.sort())
       for (const participant of agents) {
          assert.equal(configs[participant]?.api_key, participant === "security" ? "security-test-key" : "secret-test-key")
          assert.equal(configs[participant]?.model.max_tokens, null, "unset agent output inherits instead of imposing a hidden cap")
      }
       seen = input
       if (disconnect) {
         await connectionLost
         throw new AgentTransportError("ECONNRESET", true)
       }
       return pending
     },
      getAuditResult: async (runId, selected) => {
       assert.equal(runId, "b".repeat(32))
       assert.deepEqual(selected, attributes)
       reconciled()
        return (await pending)["audit"] ?? null
      },
      getAuditSnapshot: async (runId) => ({ run_id: runId, status: "running", evidence: [{
        id: "published-before-completion", run_id: runId, agent_id: agentType, invocation_id: "manager-live",
        kind: "source", source: "main.ts", content: "export const value = 1", details: { private: "not-for-the-client" },
      }] }),
  }) })
  auditResponseSerialization(app)
  const hash = "a".repeat(40)
   const report = { schema_version: "1.0", identification: { status: "partial", audit_id: "audit-123" }, executive_summary: { conclusion: "Cobertura pendiente" },
     recommendations_and_improvement_plan: [{ id: "REC-1", description: "Follow up" }] }
  const word = Buffer.from("PK-original-word-artifact")
  let executionId: number
  let projectId: number
  let savedConfiguration: AuditRunConfiguration
  try {
    if (attributes.length === 1 && attributes[0] === "functional_adequacy") {
      const originalFetch = globalThis.fetch
      const saved = { audit_budget: { max_total_tokens: 300000000000 },
        agent_defaults: { max_context_characters: 240000, max_output_tokens: 12000 }, functional_config: {
          retrieval_top_k: 3, timeout_seconds: 45, max_wall_time_seconds: 90, provider_request_timeout_seconds: 8,
          max_provider_retries: 2, provider_rate_limits: { requests_per_minute: 30, tokens_per_minute: 600000 },
        } }
      globalThis.fetch = async (_url, init) => new Response(JSON.stringify(init?.method === "POST"
        ? { values: JSON.parse(String(init.body)) } : { schema: { type: "object" }, level: "developer" }))
      try {
        const service = new AuditSettingsService(db, "http://configuration.test")
        await service.save("functional_adequacy", saved)
        assert.deepEqual((await new AuditSettingsService(db, "http://configuration.test").get("functional_adequacy")).values, saved,
          "saved settings survive service recreation")
        assert.deepEqual((await service.get("security")).values, { audit_budget: saved.audit_budget },
          "shared budget is global while category operating overrides stay scoped")
          assert.deepEqual(await service.executionOptions(["functional_adequacy"], {}), {
          audit_budget: saved.audit_budget,
          attribute_options: { functional_adequacy: { agent_defaults: saved.agent_defaults, functional_config: saved.functional_config } },
          })
          const patched = await service.executionOptions(["functional_adequacy"], { functional_config: {
            timeout_seconds: 20, provider_rate_limits: { requests_per_minute: null },
          } })
          assert.deepEqual(patched.attribute_options?.functional_adequacy?.functional_config, {
            ...saved.functional_config, timeout_seconds: 20,
            provider_rate_limits: { requests_per_minute: null, tokens_per_minute: 600000 },
          }, "per-run functional limits override saved values without resetting another quota")
         await db.auditSettings.create({ data: { attribute: "security", options: JSON.stringify({
           security_config: { max_scan_files: 30, max_output_tokens: 6000 },
         }) } })
         const legacy = await service.get("security")
         assert.deepEqual(legacy.values, { audit_budget: saved.audit_budget,
           security_config: { max_scan_files: 30 }, agent_defaults: { max_output_tokens: 6000 } })
         await service.save("security", { ...legacy.values, agent_defaults: { max_output_tokens: 16000 } })
         const effective = await service.executionOptions(["security"], {})
         assert.deepEqual(effective.attribute_options?.security, {
           security_config: { max_scan_files: 30 }, agent_defaults: { max_output_tokens: 16000 },
         }, "editing the canonical output control must replace the legacy security value")
        await db.auditSettings.deleteMany()
      } finally { globalThis.fetch = originalFetch }
    }
    const project = await db.project.create({ data: { githubRepositoryId: 555n, repositoryOwner: "acme", repositoryName: "shop", status: "READY" } })
    projectId = project.id
    const version = await db.projectVersion.create({ data: { projectId, branch: "main", commitHash: hash, analysisStatus: "Completed" } })
    const architecture = await db.evaluation.create({ data: { projectVersionId: version.id, type: "Analysis" } })
    const url = `/api/projects/${projectId}/audits`
    const options = {
      ...(attributes.length === 1 && attributes[0] === "maintainability" && !disconnect
        ? { maintainability_selection: { modularity: ["responsibility"] } } : {}),
      agent_defaults: { max_context_characters: 20000000, max_output_tokens: 16000, max_total_tokens: 80000000, max_model_calls: 20, max_tool_calls: 30 },
      audit_budget: { max_total_tokens: 3000000000 },
      ...(attributes.includes("security") ? { security_config: { max_scan_files: 30, max_source_lines: 200 } } : {}),
      ...(attributes.includes("functional_adequacy") ? { functional_requirements: [{ requirement_id: "REQ-001", description: "Export a value." }] } : {}),
    }
    const body = { branch: "main", commitHash: hash, attributes, ...options }
    await db.auditSettings.createMany({ data: [
      { attribute: "global", options: JSON.stringify({ audit_budget: { max_total_tokens: 300000000000 } }) },
      ...attributes.map((attribute, index) => ({ attribute, options: JSON.stringify({
        agent_defaults: { max_context_characters: 220000 + index, max_output_tokens: 12000, max_total_tokens: 90000000 },
        ...(attribute === "functional_adequacy" ? { functional_config: { retrieval_top_k: 3 } } : {}),
      }) })),
    ] })
    assert.equal((await app.inject({ method: "POST", url, payload: { ...body, attributes: ["unsupported"] } })).statusCode, 400)
    if (attributes.includes("maintainability")) {
      for (const selection of [{ modularity: ["abstraction"] }, { maintainability_manager: [] }, { unknown: [] }]) {
        const invalid = await app.inject({ method: "POST", url, payload: { ...body, maintainability_selection: selection } })
        assert.equal(invalid.statusCode, 422, invalid.body)
      }
    } else {
      assert.equal((await app.inject({ method: "POST", url, payload: { ...body,
        maintainability_selection: { modularity: ["responsibility"] } } })).statusCode, 400)
    }
    assert.equal((await app.inject({ method: "POST", url, payload: body })).statusCode, 422)
    assert.equal(await db.evaluation.count(), 1, "invalid configurations create no audit rows")
    const provider = await db.aiProvider.create({ data: { name: "test" } })
    const model = await db.aiModel.create({ data: { name: "test-model", aiProviderId: provider.id } })
    const credential = await db.aiCredential.create({ data: { name: "test-key", apiKey: "secret-test-key", aiProviderId: provider.id } })
    const securityCredential = await db.aiCredential.create({ data: { name: "security-key", apiKey: "security-test-key", aiProviderId: provider.id } })
    for (const selected of attributes) {
      await db.agentSettings.update({ where: { agentType: selected === "maintainability" ? "maintainability_manager" : selected },
        data: { aiModelId: model.id, aiCredentialId: selected === "security" ? securityCredential.id : credential.id } })
    }
    if (attributes.includes("maintainability")) await seedArchitectureContext(db, projectId, hash)
    const opened = await app.inject({ method: "POST", url, payload: body })
    assert.equal(opened.statusCode, 202, opened.body)
    executionId = opened.json().executionId
    const configurationResponse = await app.inject({ url: `${url}/${executionId}/configuration` })
    assert.equal(configurationResponse.statusCode, 200)
    savedConfiguration = configurationResponse.json().configuration
    assert.equal(savedConfiguration.branch, "main")
    assert.equal(savedConfiguration.commitHash, hash)
    assert.deepEqual(savedConfiguration.attributes, attributes)
    assert.doesNotMatch(configurationResponse.body, /secret-test-key|security-test-key|api_key|credential|temperature/)
    const initialSummary = await app.inject({ url: `${url}/${executionId}` })
    assert.equal(initialSummary.statusCode, 200, initialSummary.body)
    assert.equal(initialSummary.json().reportAvailable, false)
    assert.doesNotMatch(initialSummary.body, /docx_base64|blackboard|configurationSnapshot/)
    assert.equal((await app.inject({ url: `${url}/${executionId}/report/sections/executive_summary` })).statusCode, 422)
    if (options.maintainability_selection) {
      const scope = savedConfiguration.scopes.find((scope) => scope.id === "maintainability")!
      assert.deepEqual(scope.subcharacteristics.map((child) => child.id), ["modularity"])
      assert.deepEqual(scope.subcharacteristics[0]!.investigators.map((agent) => agent.id), ["responsibility"])
      assert.deepEqual(scope.requiredAgents.map((agent) => agent.id), ["maintainability_manager", "modularity"])
    }
    const monitored = await app.inject({ url: `/api/agent-executions/${executionId}` })
    assert.equal(monitored.statusCode, 200)
    assert.deepEqual(monitored.json().monitorContext.project, { id: projectId, repositoryOwner: "acme", repositoryName: "shop" })
    assert.equal(monitored.json().monitorContext.branch, "main")
    assert.equal(monitored.json().monitorContext.commitHash, hash)
    assert.equal(monitored.json().monitorContext.evaluationType, "QualityAudit")
    assert.equal((await app.inject({ method: "POST", url, payload: body })).statusCode, 422)
    for (let i = 0; !seen && i < 100; i++) await new Promise((resolve) => setTimeout(resolve, 10))
    assert.deepEqual(seen?.attributes, attributes)
    assert.deepEqual(seen?.agent_defaults, options.agent_defaults)
    const savedMaintainability = savedConfiguration.scopes.find((scope) => scope.id === "maintainability")
    assert.deepEqual(seen?.maintainability_selection, savedMaintainability
      ? Object.fromEntries(savedMaintainability.subcharacteristics.map((child) => [child.id, child.investigators.map((agent) => agent.id)])) : undefined,
      "dispatch uses the exact frozen investigator selection, including default scopes")
    assert.deepEqual(seen?.audit_budget, options.audit_budget)
    for (const attribute of attributes) {
      assert.deepEqual(seen?.attribute_options?.[attribute]?.agent_defaults, options.agent_defaults,
        "explicit run overrides take precedence over persisted category defaults")
    }
    if (attributes.includes("functional_adequacy")) assert.deepEqual(seen?.attribute_options?.functional_adequacy?.functional_config,
      { retrieval_top_k: 3 }, "saved exclusive operating settings are forwarded without being repeated by the execution form")
    assert.deepEqual(seen?.security_config, options.security_config)
    assert.equal(seen?.commit_hash, hash)
    if (attributes.includes("functional_adequacy")) {
      assert.deepEqual(seen?.functional_requirements, options.functional_requirements)
      const missing = await app.inject({ method: "POST", url, payload: { ...body, functional_requirements: undefined } })
      assert.equal(missing.statusCode, 422, "exploration is valid but this revision already has a running audit")
      const duplicate = await app.inject({ method: "POST", url, payload: { ...body,
        functional_requirements: [options.functional_requirements![0], options.functional_requirements![0]] } })
      assert.equal(duplicate.statusCode, 400)
    }
    const waiting = await app.inject({ url })
    assert.equal(waiting.json()[0].reportAvailable, false)
    assert.equal(waiting.json()[0].runId, null)
    assert.equal(waiting.json().length, 1)
    assert.deepEqual(waiting.json()[0].attributes, attributes)
    assert.equal((await app.inject({ url: `${url}/${executionId}/report.docx` })).statusCode, 422)
    // The agent-server reports the audit id as soon as it creates it, while the audit still runs.
    const started = await app.inject({ method: "POST", url: `/api/agent-executions/${executionId}/running`,
      payload: { runId: "b".repeat(32) } })
    assert.equal(started.statusCode, 200)
     assert.equal((await app.inject({ url })).json()[0].runId, "b".repeat(32))
     if (disconnect) {
       loseConnection()
       await recovering
       const stillRunning = await app.inject({ url: `/api/agent-executions/${executionId}?monitor=true` })
       assert.equal(stillRunning.json().status, "Running", "socket loss is not a confirmed audit failure")
       assert.equal(stillRunning.json().error, null)
       assert.equal(stillRunning.json().finishedAt, null)
       assert.equal(dispatches, 1, "recovery must not start a duplicate audit")
     }
    const receipt = { invocation_id: "manager-live", parent_invocation_id: null, agent_id: agentType,
      run_id: "b".repeat(32), status: "running", started_at: "2026-10-20T10:00:00Z", finished_at: null,
      input_tokens: null, output_tokens: null, error: null }
    const callbackUrl = `/api/agent-executions/${executionId}/invocations`
    const send = (payload: object) => app.inject({ method: "POST", url: callbackUrl, payload })
    assert.equal((await send(receipt)).statusCode, 200)
    const published = await app.inject({ url: `${url}/${executionId}/evidence` })
    assert.equal(published.statusCode, 200, published.body)
    assert.equal(published.json().partial, true)
    assert.equal(published.json().available, true)
    assert.equal(published.json().data.evidence_inventory[0].id, "published-before-completion")
    assert.equal(published.json().data.executions[0].invocation_id, receipt.invocation_id)
    assert.doesNotMatch(published.body, /not-for-the-client|api_key|docx_base64|details/)
    assert.equal(dispatches, 1, "reading published records must not start a second audit")
    const child = { ...receipt, invocation_id: "child-live", parent_invocation_id: receipt.invocation_id, agent_id: "modularity",
      phase: "plan_assessment", phase_sequence: 1 }
    const socket = await app.injectWS("/ws")
    try {
      const nextEvent = once(socket, "message", { signal: AbortSignal.timeout(5000) })
      assert.equal((await send(child)).statusCode, 200)
      const [message] = await nextEvent
      const event = JSON.parse(String(message))
      assert.equal(event.type, "agent-execution.updated")
      assert.equal(event.execution.result, null)
      assert.equal(event.execution.invocations[1].invocation_id, "child-live")
      assert.equal(event.execution.invocations[1].parent_invocation_id, "manager-live")
      assert.equal(event.execution.invocations[1].phase, "plan_assessment")
    } finally { socket.terminate() }
    const live = (await app.inject({ url: `/api/agent-executions/${executionId}?monitor=true` })).json()
    assert.equal(live.status, "Running")
    assert.equal(live.invocations.length, 2, "children arrive before the final report")
    assert.equal(live.invocations[1].parent_invocation_id, "manager-live")
    assert.equal((await send({ ...child, phase: "synthesize_findings", phase_sequence: 3 })).statusCode, 200)
    const stalePhase = await send({ ...child, phase: "collect_findings", phase_sequence: 2 })
    assert.equal(stalePhase.json().invocations[1].phase, "synthesize_findings")
    assert.equal((await send({ ...child, run_id: "wrong-run" })).statusCode, 422)
    assert.equal((await send({ ...receipt, parent_invocation_id: "child-live" })).statusCode, 422)
    assert.equal((await send({ ...child, status: "completed", finished_at: "2026-10-20T10:01:00Z", input_tokens: 32 })).statusCode, 200)
    const late = await send(child)
    assert.equal(late.statusCode, 200)
    assert.equal(late.json().invocations[1].status, "completed")
    assert.equal(late.json().invocations[1].input_tokens, 32)
    assert.equal(late.json().invocations[1].phase, null)
    assert.deepEqual((await app.inject({ url })).json()[0].attributes, attributes)
    assert.equal((await app.inject({ method: "POST", url: `/api/agent-executions/${executionId}/running`,
      payload: { runId: "not-a-run-id" } })).statusCode, 400)
    finish({ audit: { attributes, status: "partial", run_id: "audit-123", report,
      blackboard: { evidence: [{ id: "source-1", commit: hash }] }, docx_base64: word.toString("base64") } })
    for (let i = 0; i < 100; i++) {
      if ((await db.agentExecution.findUniqueOrThrow({ where: { id: executionId } })).status === "Completed") break
      await new Promise((resolve) => setTimeout(resolve, 10))
    }
    const rows = (await app.inject({ url })).json()
    assert.equal(rows[0].auditStatus, "partial")
    assert.equal(rows[0].reportAvailable, true)
    assert.equal(rows[0].configurationAvailable, true)
    assert.equal(typeof rows[0].startedAt, "string", "history and result metadata retain the actual execution start date")
    const detail = await app.inject({ url: `${url}/${executionId}` })
    assert.equal(detail.statusCode, 200, detail.body)
    assert.deepEqual(detail.json(), rows[0])
    assert.doesNotMatch(detail.body, /docx_base64|blackboard|executive_summary/)
    const section = await app.inject({ url: `${url}/${executionId}/report/sections/executive_summary` })
    assert.equal(section.statusCode, 200, section.body)
    assert.deepEqual(section.json(), { section: "executive_summary", data: report.executive_summary })
    assert.doesNotMatch(section.body, /docx_base64|blackboard|identification|audit-123/)
    const recommendations = await app.inject({ url: `${url}/${executionId}/report/sections/recommendations_and_improvement_plan` })
    assert.deepEqual(recommendations.json(), { section: "recommendations_and_improvement_plan", data: report.recommendations_and_improvement_plan })
    const missingSection = await app.inject({ url: `${url}/${executionId}/report/sections/software_description` })
    assert.deepEqual(missingSection.json(), { section: "software_description", data: null })
    assert.equal((await app.inject({ url: `${url}/${executionId}/report/sections/docx_base64` })).statusCode, 400)
    assert.equal((await app.inject({ url: `/api/projects/999/audits/${executionId}` })).statusCode, 404)
    assert.equal((await app.inject({ url: `/api/projects/999/audits/${executionId}/report/sections/executive_summary` })).statusCode, 404)
    assert.equal(rows[0].runId, "audit-123", "the delivered envelope remains the stored run id")
    const compact = await app.inject({ url: `/api/agent-executions/${executionId}?monitor=true` })
    assert.equal(compact.statusCode, 200)
    assert.deepEqual(JSON.parse(compact.json().result).attributes, attributes)
    assert.equal(JSON.parse(compact.json().result).status, "partial")
    assert.doesNotMatch(compact.body, /docx_base64|source-1|blackboard/)
    assert.equal(JSON.stringify(rows).includes("secret-test-key"), false)
    const versions = (await app.inject({ url: `/api/projects/${projectId}/versions` })).json()
    assert.equal(versions[0].evaluationId, architecture.id, "audits do not replace architecture history")
    await db.projectVersion.update({ where: { id: version.id }, data: { branch: "later-branch" } })
    const frozen = await app.inject({ url: `${url}/${executionId}/configuration` })
    assert.deepEqual(frozen.json().configuration, savedConfiguration, "completing an audit must not overwrite its saved scope")
    assert.ok(frozen.json().invocations.some((item: { agentId: string }) => item.agentId === agentType))
    assert.equal((await app.inject({ url })).json()[0].branch, "main", "the audit branch must not follow mutable version metadata")
    if (options.maintainability_selection) {
      const legacy = await db.agentExecution.create({ data: { evaluationId: architecture.id, agentType, status: "Failed" } })
      // A non-audit execution, even in the same project, is not an audit configuration.
      assert.equal((await app.inject({ url: `${url}/${legacy.id}/configuration` })).statusCode, 404)
      const auditEvaluation = await db.evaluation.create({ data: { projectVersionId: version.id, type: "QualityAudit" } })
      const historical = await db.agentExecution.create({ data: { evaluationId: auditEvaluation.id, agentType, status: "Failed" } })
      const missing = await app.inject({ url: `${url}/${historical.id}/configuration` })
      assert.deepEqual(missing.json(), { configuration: null, invocations: [] })
    }
  } finally { await app.close(); await db.$disconnect() }

  // Restart without any agent-server connection: both artifacts remain available.
  const restarted = await buildApp(options)
  try {
    const url = `/api/projects/${projectId}/audits/${executionId}`
    const restored = await restarted.app.inject({ url: `${url}/report` })
    assert.equal(restored.statusCode, 200)
    assert.deepEqual(restored.json(), report)
    const configuration = await restarted.app.inject({ url: `${url}/configuration` })
    assert.deepEqual(configuration.json().configuration, savedConfiguration!)
    assert.equal((await restarted.app.inject({ url: `/api/projects/999/audits/${executionId}/configuration` })).statusCode, 404)
    const download = await restarted.app.inject({ url: `${url}/report.docx` })
    assert.equal(download.statusCode, 200)
    assert.deepEqual(download.rawPayload, word)
    assert.match(download.headers["content-disposition"] as string, /attachment/)
    assert.equal((await restarted.app.inject({ url: `/api/projects/999/audits/${executionId}/report` })).statusCode, 404)
  } finally { await restarted.app.close(); await restarted.db.$disconnect() }
})
}
