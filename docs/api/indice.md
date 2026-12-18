# Especificaciones de API

Instantánea generada por `scripts/export-api-specs.ps1`. La fuente de verdad siguen siendo los portales en vivo de cada servicio.

## Resumen

| Servicio | OpenAPI | Título | Versión | Rutas | Operaciones |
| --- | --- | --- | --- | ---: | ---: |
| Backend | 3.0.3 | Veraud Backend API | 1.0.0 | 57 | 66 |
| Agent-server | 3.1.0 | Veraud Agent Server API | 0.0.0 | 29 | 31 |

Los parámetros marcados con `*` son obligatorios.

## Backend

Especificación cruda: [backend-openapi.json](backend-openapi.json). WebSocket: [backend-asyncapi.yaml](backend-asyncapi.yaml).

Servidores declarados:

- `/`: Current backend origin

| Método | Ruta | Etiqueta | Resumen | Parámetros | Respuestas |
| --- | --- | --- | --- | --- | --- |
| POST | /api/agent-executions | Agent Executions | Start an agent execution for an evaluation | cuerpo (application/json) | 201, 400, 422 |
| GET | /api/agent-executions/{id} | Agent Executions | Get an agent execution | monitor [query], id [path]* | 200, 400, 404 |
| POST | /api/agent-executions/{id}/completion | Agent Executions | Report an agent execution result | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| GET | /api/agent-executions/{id}/events | Agent Executions | Read execution chronology, ordered by occurrence time | offset [query], limit [query], id [path]* | 200, 400, 404, 422 |
| POST | /api/agent-executions/{id}/events | Agent Executions | Append immutable execution events (idempotent batch) | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/agent-executions/{id}/invocations | Agent Executions | Report an internal audit invocation | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/agent-executions/{id}/progress | Agent Executions | Report cumulative agent token usage | id [path]*, cuerpo (application/json) | 200, 400, 404 |
| POST | /api/agent-executions/{id}/running | Agent Executions | Report that an agent execution started | id [path]*, cuerpo (application/json) | 200, 400, 404 |
| POST | /api/agent-executions/architecture-context/preflight | Agent Executions | Verify Architecture Context access before project analysis | cuerpo (application/json) | 200, 400, 422 |
| POST | /api/agent-executions/direct | Agent Executions | Start an agent with explicit input | cuerpo (application/json) | 201, 400, 422 |
| GET | /api/agent-executions/recent | Agent Executions | Discover active and recent executions for the monitor |  | 200 |
| GET | /api/agent-settings | Agent Settings | List synchronized agent-server agents and saved configuration |  | 200 |
| PUT | /api/agent-settings/{agentType} | Agent Settings | Assign a model and credential to a declared agent | agentType [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| GET | /api/agent-settings/{agentType}/output-default | Agent Settings | Read an agent's runtime output-token default | agentType [path]* | 200 |
| POST | /api/agent-settings/{agentType}/verify | Agent Settings | Verify saved credential access to the selected model | agentType [path]* | 200, 422 |
| PUT | /api/agent-settings/categories/{attribute} | Agent Settings | Assign model access to every agent in a declared quality category | attribute [path]*, cuerpo (application/json) | 200, 422 |
| POST | /api/agent-settings/sync | Agent Settings | Synchronize agents and hierarchy from agent-server |  | 200, 503 |
| GET | /api/ai-providers | AI Providers | List AI providers |  | 200 |
| GET | /api/ai-providers/{id} | AI Providers | Get an AI provider | id [path]* | 200, 400, 404 |
| POST | /api/ai-providers/{id}/credentials | AI Providers | Create an AI credential | id [path]*, cuerpo (application/json) | 201, 400, 404, 409 |
| DELETE | /api/ai-providers/{id}/credentials/{nestedId} | AI Providers | Delete an AI credential | id [path]*, nestedId [path]* | 204, 400, 404, 409 |
| PATCH | /api/ai-providers/{id}/credentials/{nestedId} | AI Providers | Update an AI credential | id [path]*, nestedId [path]*, cuerpo (application/json) | 200, 400, 404, 409 |
| POST | /api/ai-providers/{id}/models | AI Providers | Create an AI model | id [path]*, cuerpo (application/json) | 201, 400, 404, 409 |
| DELETE | /api/ai-providers/{id}/models/{nestedId} | AI Providers | Delete an AI model | id [path]*, nestedId [path]* | 204, 400, 404, 409 |
| PATCH | /api/ai-providers/{id}/models/{nestedId} | AI Providers | Rename an AI model | id [path]*, nestedId [path]*, cuerpo (application/json) | 200, 400, 404, 409 |
| GET | /api/audit-settings/{attribute} | Agent Settings | Load audit settings and explicit developer-level schema | attribute [path]* | 200, 400, 422, 503 |
| PUT | /api/audit-settings/{attribute} | Agent Settings | Validate and persist audit operating settings for future runs | attribute [path]*, cuerpo (application/json) | 200, 400, 422, 503 |
| GET | /api/projects | Projects | List projects |  | 200 |
| POST | /api/projects | Projects | Register and clone a repository | cuerpo (application/json) | 201, 400, 409, 422 |
| DELETE | /api/projects/{id} | Projects | Delete a project permanently | id [path]* | 200, 202, 404, 422 |
| POST | /api/projects/{id}/architecture | Projects | Start project-architecture analysis of a project version | id [path]*, cuerpo (application/json) | 201, 400, 404, 422 |
| GET | /api/projects/{id}/architecture-context | Projects | Check saved architecture context for a project revision | commitHash [query]*, id [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/architecture-context/content | Projects | Read saved architecture context content for a project revision | commitHash [query]*, id [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/audits | Projects | List persisted quality audits | limit [query], offset [query], id [path]* | 200, 400, 404, 422 |
| POST | /api/projects/{id}/audits | Projects | Start a quality audit for a project revision | id [path]*, cuerpo (application/json) | 202, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId} | Projects | Read one audit without loading report artifacts or the project history | id [path]*, auditId [path]* | 200, 400, 404, 422 |
| POST | /api/projects/{id}/audits/{auditId}/cancel | Projects | Request cancellation of a project audit | id [path]*, auditId [path]* | 202, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/configuration | Projects | Read the immutable audit scope and recorded invocations | id [path]*, auditId [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/evidence | Projects | Read currently published audit evidence without running agents or building reports | id [path]*, auditId [path]* | 200, 400, 404, 422, 503 |
| GET | /api/projects/{id}/audits/{auditId}/execution-issues | Projects | Read compact audit execution incidents without loading evidence | id [path]*, auditId [path]* | 200, 400, 404, 422 |
| POST | /api/projects/{id}/audits/{auditId}/file | Projects | Read a text file at the immutable audited commit without changing the checkout | id [path]*, auditId [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/projects/{id}/audits/{auditId}/finding-resolution | Projects | Revalidate the audit findings against the audited revision | id [path]*, auditId [path]*, cuerpo (application/json) | 202, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/report | Projects | Read the canonical persisted audit report | id [path]*, auditId [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/report.docx | Projects | Download the original persisted Word audit report | id [path]*, auditId [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/report/sections/{section} | Projects | Read one stored audit report section without other sections or artifacts | id [path]*, auditId [path]*, section [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/security-scan | Projects | Read the deterministic SAST scan result | id [path]*, auditId [path]* | 200, 400, 404, 409, 422, 503 |
| POST | /api/projects/{id}/audits/{auditId}/security-scan | Projects | Run a deterministic SAST scan over the audited commit | id [path]*, auditId [path]* | 200, 400, 404, 409, 422, 503 |
| GET | /api/projects/{id}/audits/{auditId}/security-scan.json | Projects | Download the deterministic SAST scan result | id [path]*, auditId [path]* | 200, 400, 404, 409, 422, 503 |
| GET | /api/projects/{id}/audits/{auditId}/verification-commits | Projects | List strict descendants of the audited baseline on its recorded branch | limit [query], offset [query], id [path]*, auditId [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/verification-suite | Projects | Read the verification-suite build state for an audit | id [path]*, auditId [path]* | 200, 400, 404, 422 |
| POST | /api/projects/{id}/audits/{auditId}/verification-suite | Projects | Start a verification-suite build or validation for an audit | id [path]*, auditId [path]* | 202, 400, 404, 422 |
| GET | /api/projects/{id}/audits/{auditId}/verification-suite.zip | Projects | Download the verification-suite ZIP built for an audit | id [path]*, auditId [path]* | 200, 400, 404, 422 |
| POST | /api/projects/{id}/file | Projects | Read a checkout text file | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/projects/{id}/git/branches | Project Git | List local and remote branches | id [path]* | 200, 400, 404, 422 |
| POST | /api/projects/{id}/git/checkout | Project Git | Check out a commit with detached HEAD | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/projects/{id}/git/checkout-branch | Project Git | Check out a branch | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/projects/{id}/git/log | Project Git | List branch commits | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/projects/{id}/git/rev-parse | Project Git | Resolve a branch commit hash | id [path]*, cuerpo (application/json) | 200, 400, 404, 422 |
| POST | /api/projects/{id}/git/tree | Project Git | List tracked files at HEAD | id [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/graph | Projects | Get latest graph extraction state | commitHash [query], id [path]* | 200 |
| POST | /api/projects/{id}/graph | Projects | Start independent Graphify extraction | id [path]*, cuerpo (application/json) | 200 |
| GET | /api/projects/{id}/graph/{taskId}/artifact | Projects | Download completed graph | id [path]*, taskId [path]* | 200 |
| POST | /api/projects/{id}/sync | Projects | Synchronize a project | id [path]* | 200, 400, 404, 422 |
| GET | /api/projects/{id}/versions | Projects | List analyzed project versions | id [path]* | 200, 400, 404 |
| GET | /api/tasks/active | Tasks | List active tasks |  | 200 |
| GET | /status | Status | Get backend and agent-server availability |  | 200 |

## Agent-server

Especificación cruda: [agent-server-openapi.json](agent-server-openapi.json).

| Método | Ruta | Etiqueta | Resumen | Parámetros | Respuestas |
| --- | --- | --- | --- | --- | --- |
| GET | /api/agents | Agents | List registered agents |  | 200 |
| GET | /api/agents/{agent_type}/schema | Agents | Inspect an agent's input and output schemas | agent_type [path]* | 200, 404, 422 |
| GET | /api/agents/catalog | Agents | Discover all agents and workflow participants |  | 200 |
| GET | /api/agents/catalog/{agent_id} | Agents | Inspect a catalog agent and its public configuration | agent_id [path]* | 200, 404, 422 |
| POST | /api/agents/run | Agents | Execute an agent and return its result | cuerpo (application/json) | 200, 404, 422, 504 |
| POST | /api/agents/verify-access | Agents | Verify credential access to a model | cuerpo (application/json) | 200, 403, 404, 422, 429, 502, 503, 504 |
| POST | /api/audits | Audits | Start a quality audit with the selected quality attributes | cuerpo (application/json) | 202, 422 |
| GET | /api/audits/{run_id} | Audits | Get audit execution status | run_id [path]* | 200, 404, 422 |
| GET | /api/audits/{run_id}/artifacts | Audits | Get compact audit artifact manifest | run_id [path]* | 200, 404, 422 |
| POST | /api/audits/{run_id}/cancel | Audits | Request cancellation of one audit | run_id [path]* | 202, 404, 422 |
| GET | /api/audits/{run_id}/report | Audits | Build the software quality audit report from Blackboard records | run_id [path]* | 200, 404, 422 |
| GET | /api/audits/{run_id}/report.docx | Audits | Download the audit report as a Word document | run_id [path]* | 200, 404, 422 |
| GET | /api/audits/{run_id}/report-generations | Audits | List retained report generations for a live or imported audit | run_id [path]* | 200, 422 |
| GET | /api/audits/{run_id}/report-generations/{generation_id} | Audits | Retrieve an original report and its construction trace without regenerating it | run_id [path]*, generation_id [path]* | 200, 422 |
| GET | /api/audits/{run_id}/security-scan | Audits | Read Security Scan | run_id [path]* | 200, 422 |
| POST | /api/audits/{run_id}/security-scan | Audits | Run Security Scan | run_id [path]*, cuerpo (application/json) | 200, 422 |
| GET | /api/audits/{run_id}/security-scan.json | Audits | Download Security Scan | run_id [path]* | 200, 422 |
| GET | /api/audits/{run_id}/summary | Audits | Get compact audit execution status | run_id [path]* | 200, 404, 422 |
| GET | /api/audits/{run_id}/verification-suite | Audits | Read Verification Suite | run_id [path]* | 200, 422 |
| POST | /api/audits/{run_id}/verification-suite | Audits | Build Verification Suite | run_id [path]*, cuerpo (application/json) | 200, 422 |
| GET | /api/audits/{run_id}/verification-suite.zip | Audits | Download Verification Suite | run_id [path]* | 200, 422 |
| GET | /api/audits/configuration/{attribute} | Audits | Audit Configuration Schema | attribute [path]* | 200, 422 |
| POST | /api/audits/configuration/{attribute}/validate | Audits | Validate Audit Configuration | attribute [path]*, cuerpo (application/json) | 200, 422 |
| POST | /api/audits/reports/from-snapshot | Audits | Build report JSON from an exported Blackboard snapshot | cuerpo (application/json) | 200, 422 |
| POST | /api/audits/reports/from-snapshot.docx | Audits | Build a Word report from an exported Blackboard snapshot | cuerpo (application/json) | 200, 422 |
| POST | /api/graphs | Graphs | Start a code-only Graphify task | cuerpo (application/json) | 202, 422 |
| GET | /api/graphs/{project_id}/{commit}/{task_id}/artifact | Graphs | Download a published Graphify artifact | project_id [path]*, commit [path]*, task_id [path]* | 200, 422 |
| DELETE | /api/graphs/{task_id} | Graphs | Stop a graph extraction | task_id [path]*, x-graph-token [header]* | 200, 422 |
| GET | /api/pipelines | Pipelines | List registered pipelines |  | 200 |
| POST | /api/pipelines/{name}/run | Pipelines | Run a registered pipeline | name [path]*, cuerpo (application/json) | 200, 404, 422, 504 |
| GET | /api/status | Status | Get agent-server status |  | 200 |

## WebSocket / AsyncAPI

- Especificación cruda: [backend-asyncapi.yaml](backend-asyncapi.yaml).
- AsyncAPI: `3.1.0`.
- Título: Veraud Backend WebSocket API.
- Versión del documento: `1.0.0`.
- Canales: 1.
- Operaciones: 3.

Canales:

- `realtime`

Operaciones:

- `sendTaskUpdated`
- `sendAgentExecutionOpened`
- `sendAgentExecutionUpdated`

## Resumen por etiqueta

| Servicio | Etiqueta | Operaciones |
| --- | --- | ---: |
| agent-server | Agents | 6 |
| agent-server | Audits | 19 |
| agent-server | Graphs | 3 |
| agent-server | Pipelines | 2 |
| agent-server | Status | 1 |
| backend | Agent Executions | 11 |
| backend | Agent Settings | 8 |
| backend | AI Providers | 8 |
| backend | Project Git | 6 |
| backend | Projects | 31 |
| backend | Status | 1 |
| backend | Tasks | 1 |
