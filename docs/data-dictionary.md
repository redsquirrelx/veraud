# Diccionario de datos

> Generado desde `backend/prisma/schema.prisma` por `scripts/export-data-dictionary.mjs`.
> La fuente de verdad es el esquema Prisma. `database/data_dictionary.xlsx` se conserva como legado obsoleto; `database/diagram.dbml` es otra instantánea del esquema.
> PDF: `docs/data-dictionary.pdf`, generado por `scripts/build-data-dictionary.ps1`.

Motor de base de datos: `sqlite` (declarado en `datasource db`).

Los tipos son los declarados en Prisma. No se incluyen descripciones de negocio que no estén en el esquema.

## Índice

- [agent_execution](#agent_execution)
- [agent_hierarchy](#agent_hierarchy)
- [agent_settings](#agent_settings)
- [ai_credential](#ai_credential)
- [ai_model](#ai_model)
- [ai_provider](#ai_provider)
- [architecture_context_artifact](#architecture_context_artifact)
- [audit_settings](#audit_settings)
- [evaluation](#evaluation)
- [execution_event](#execution_event)
- [execution_event_stream](#execution_event_stream)
- [graph_extraction](#graph_extraction)
- [project](#project)
- [project_version](#project_version)
- [task](#task)

## agent_execution

Modelo Prisma: `AgentExecution`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `evaluationId` | `evaluation_id` | Int | Sí | — | No | `Evaluation.id` | No | No | — |
| `agentType` | `agent_type` | String | No | — | No | `AgentSettings.agentType` | No | No | — |
| `status` | `status` | String | No | — | No | No | No | No | — |
| `createdAt` | `created_at` | DateTime | No | now() | No | No | No | No | — |
| `startedAt` | `started_at` | DateTime | Sí | — | No | No | No | No | — |
| `finishedAt` | `finished_at` | DateTime | Sí | — | No | No | No | No | — |
| `cancellationRequestedAt` | `cancellation_requested_at` | DateTime | Sí | — | No | No | No | No | — |
| `dispatchStartedAt` | `dispatch_started_at` | DateTime | Sí | — | No | No | No | No | — |
| `inputTokens` | `input_tokens` | Int | Sí | — | No | No | No | No | — |
| `outputTokens` | `output_tokens` | Int | Sí | — | No | No | No | No | — |
| `estimatedTokens` | `estimated_tokens` | Int | Sí | — | No | No | No | No | — |
| `interruptionReason` | `interruption_reason` | String | Sí | — | No | No | No | No | — |
| `error` | `error` | String | Sí | — | No | No | No | No | — |
| `errorDetail` | `error_detail` | String | Sí | — | No | No | No | No | — |
| `result` | `result` | String | Sí | — | No | No | No | No | — |
| `configurationSnapshot` | `configuration_snapshot` | String | Sí | — | No | No | No | No | — |
| `invocationReceipts` | `invocation_receipts` | String | No | "[]" | No | No | No | No | — |

## agent_hierarchy

Modelo Prisma: `AgentHierarchy`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `parentAgentType` | `parent_agent_type` | String | No | — | Compuesta | `AgentSettings.agentType` | No | No | — |
| `childAgentType` | `child_agent_type` | String | No | — | Compuesta | `AgentSettings.agentType` | No | Sí | — |

## agent_settings

Modelo Prisma: `AgentSettings`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `agentType` | `agent_type` | String | No | — | Sí | No | No | No | — |
| `catalogDeclared` | `catalog_declared` | Boolean | No | false | No | No | No | No | — |
| `catalogName` | `catalog_name` | String | Sí | — | No | No | No | No | — |
| `catalogRole` | `catalog_role` | String | Sí | — | No | No | No | No | — |
| `requiresModel` | `requires_model` | Boolean | No | false | No | No | No | No | — |
| `modelConfigurationAgentType` | `model_configuration_agent_type` | String | Sí | — | No | No | No | No | — |
| `executionModes` | `execution_modes` | String | No | "[]" | No | No | No | No | — |
| `qualityAttributes` | `quality_attributes` | String | No | "[]" | No | No | No | No | — |
| `workflowIds` | `workflow_ids` | String | No | "[]" | No | No | No | No | — |
| `availability` | `availability` | String | No | "not_executed" | No | No | No | No | — |
| `aiModelId` | `ai_model_id` | Int | Sí | — | No | `AiModel.id` | No | No | — |
| `aiCredentialId` | `ai_credential_id` | Int | Sí | — | No | `AiCredential.id` | No | No | — |
| `temperature` | `temperature` | Decimal | Sí | — | No | No | No | No | — |
| `maxTokens` | `max_tokens` | Int | Sí | — | No | No | No | No | — |
| `tokenBudget` | `token_budget` | Int | Sí | — | No | No | No | No | — |
| `absoluteTokenLimit` | `absolute_token_limit` | Int | Sí | — | No | No | No | No | — |
| `verificationFingerprint` | `verification_fingerprint` | String | Sí | — | No | No | No | No | — |
| `verificationCheckedAt` | `verification_checked_at` | DateTime | Sí | — | No | No | No | No | — |
| `verificationError` | `verification_error` | String | Sí | — | No | No | No | No | — |

## ai_credential

Modelo Prisma: `AiCredential`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `aiProviderId` | `ai_provider_id` | Int | No | — | No | `AiProvider.id` | No | No | — |
| `name` | `name` | String | No | — | No | No | No | No | — |
| `apiKey` | `api_key` | String | No | — | No | No | No | No | Versioned AES-256-GCM envelope. Plaintext legacy rows migrate at startup. |
| `revision` | `revision` | Int | No | 1 | No | No | No | No | — |

## ai_model

Modelo Prisma: `AiModel`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `aiProviderId` | `ai_provider_id` | Int | No | — | No | `AiProvider.id` | No | No | — |
| `name` | `name` | String | No | — | No | No | No | No | — |
| `revision` | `revision` | Int | No | 1 | No | No | No | No | — |

## ai_provider

Modelo Prisma: `AiProvider`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `name` | `name` | String | No | — | No | No | No | No | — |

## architecture_context_artifact

Modelo Prisma: `ArchitectureContextArtifact`.

> Immutable canonical output, including partial/failed documentary outcomes. A new attempt creates a new artifact; old version context is never overwritten.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `executionId` | `execution_id` | Int | No | — | Sí | `AgentExecution.id` | No | Compuesto | — |
| `projectVersionId` | `project_version_id` | Int | No | — | No | `ProjectVersion.id` | No | Compuesto | — |
| `schemaVersion` | `schema_version` | String | No | — | No | No | No | No | — |
| `executionStatus` | `execution_status` | String | No | — | No | No | No | No | — |
| `result` | `result` | String | No | — | No | No | No | No | — |
| `createdAt` | `created_at` | DateTime | No | now() | No | No | No | No | — |

## audit_settings

Modelo Prisma: `AuditSettings`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `attribute` | `attribute` | String | No | — | Sí | No | No | No | — |
| `options` | `options` | String | No | "{}" | No | No | No | No | — |

## evaluation

Modelo Prisma: `Evaluation`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `projectVersionId` | `project_version_id` | Int | No | — | No | `ProjectVersion.id` | No | No | — |
| `type` | `type` | String | No | — | No | No | No | No | — |
| `createdAt` | `created_at` | DateTime | No | now() | No | No | No | No | — |
| `startedAt` | `started_at` | DateTime | Sí | — | No | No | No | No | — |
| `finishedAt` | `finished_at` | DateTime | Sí | — | No | No | No | No | — |

## execution_event

Modelo Prisma: `ExecutionEvent`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `eventId` | `event_id` | String | No | — | No | No | Sí | No | — |
| `streamId` | `stream_id` | String | No | — | No | `ExecutionEventStream.id` | Compuesta | Compuesto | — |
| `sequence` | `sequence` | Int | No | — | No | No | Compuesta | Compuesto | — |
| `occurredAt` | `occurred_at` | DateTime | No | — | No | No | No | Compuesto | — |
| `receivedAt` | `received_at` | DateTime | No | now() | No | No | No | No | — |
| `runId` | `run_id` | String | Sí | — | No | No | No | No | — |
| `invocationId` | `invocation_id` | String | Sí | — | No | No | No | No | — |
| `parentInvocationId` | `parent_invocation_id` | String | Sí | — | No | No | No | No | — |
| `agentId` | `agent_id` | String | Sí | — | No | No | No | No | — |
| `actionId` | `action_id` | String | No | — | No | No | No | No | — |
| `parentActionId` | `parent_action_id` | String | Sí | — | No | No | No | No | — |
| `sourceId` | `source_id` | String | Sí | — | No | No | No | No | — |
| `kind` | `kind` | String | No | — | No | No | No | No | — |
| `name` | `name` | String | Sí | — | No | No | No | No | — |
| `status` | `status` | String | Sí | — | No | No | No | No | — |
| `metadata` | `metadata` | String | No | "{}" | No | No | No | No | — |

## execution_event_stream

Modelo Prisma: `ExecutionEventStream`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | String | No | — | Sí | No | No | No | — |
| `executionId` | `execution_id` | Int | No | — | No | `AgentExecution.id` | No | Sí | — |
| `runId` | `run_id` | String | Sí | — | No | No | No | No | — |
| `createdAt` | `created_at` | DateTime | No | now() | No | No | No | No | — |

## graph_extraction

Modelo Prisma: `GraphExtraction`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `taskId` | `task_id` | Int | No | — | Sí | `Task.id` | No | Compuesto | — |
| `projectId` | `project_id` | Int | No | — | No | No | No | Compuesto | — |
| `branch` | `branch` | String | No | — | No | No | No | No | — |
| `commitHash` | `commit_hash` | String | No | — | No | No | No | Compuesto | — |
| `phase` | `phase` | String | No | "queued" | No | No | No | No | — |
| `error` | `error` | String | Sí | — | No | No | No | No | — |
| `callbackHash` | `callback_hash` | String | Sí | — | No | No | No | No | — |
| `createdAt` | `created_at` | DateTime | No | now() | No | No | No | No | — |

## project

Modelo Prisma: `Project`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `name` | `name` | String | Sí | — | No | No | No | No | — |
| `createdAt` | `created_at` | DateTime | No | now() | No | No | No | No | — |
| `lastSyncedAt` | `last_synced_at` | DateTime | Sí | — | No | No | No | No | — |
| `status` | `status` | String | No | — | No | No | No | No | — |
| `githubRepositoryId` | `github_repository_id` | BigInt | Sí | — | No | No | Sí | No | — |
| `cloneProtocol` | `clone_protocol` | String | No | "https" | No | No | No | No | — |
| `shallowClone` | `shallow_clone` | Boolean | No | false | No | No | No | No | — |
| `repositoryOwner` | `repository_owner` | String | No | — | No | No | Compuesta | No | — |
| `repositoryName` | `repository_name` | String | No | — | No | No | Compuesta | No | — |
| `selectedVersionId` | `selected_version_id` | Int | Sí | — | No | `ProjectVersion.id` | Sí | No | — |

## project_version

Modelo Prisma: `ProjectVersion`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `projectId` | `project_id` | Int | No | — | No | `Project.id` | Compuesta | No | — |
| `branch` | `branch` | String | Sí | — | No | No | No | No | — |
| `commitHash` | `commit_hash` | String | Sí | — | No | No | Compuesta | No | — |
| `analysisStatus` | `analysis_status` | String | No | — | No | No | No | No | — |
| `analyzedAt` | `analyzed_at` | DateTime | Sí | — | No | No | No | No | — |

## task

Modelo Prisma: `Task`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int | No | autoincrement() | Sí | No | No | No | — |
| `projectId` | `project_id` | Int | No | — | No | `Project.id` | No | No | — |
| `description` | `description` | String | Sí | — | No | No | No | No | — |
| `command` | `command` | String | Sí | — | No | No | No | No | — |
| `status` | `status` | String | No | — | No | No | No | No | — |
| `kind` | `kind` | String | No | "unknown" | No | No | No | No | — |
| `exitCode` | `exit_code` | Int | Sí | — | No | No | No | No | — |
| `logTrail` | `log_trail` | String | Sí | — | No | No | No | No | — |

## Restricciones e índices

| Tabla | Tipo | Campos | Nombre |
| --- | --- | --- | --- |
| agent_execution | PK | id | — |
| agent_hierarchy | PK | parentAgentType, childAgentType | — |
| agent_hierarchy | INDEX | childAgentType | — |
| agent_settings | PK | agentType | — |
| ai_credential | PK | id | — |
| ai_model | PK | id | — |
| ai_provider | PK | id | — |
| architecture_context_artifact | PK | executionId | — |
| architecture_context_artifact | INDEX | projectVersionId, executionId | — |
| audit_settings | PK | attribute | — |
| evaluation | PK | id | — |
| execution_event | PK | id | — |
| execution_event | UNIQUE | eventId | — |
| execution_event | UNIQUE | streamId, sequence | — |
| execution_event | INDEX | streamId, occurredAt, sequence | — |
| execution_event_stream | PK | id | — |
| execution_event_stream | INDEX | executionId | — |
| graph_extraction | PK | taskId | — |
| graph_extraction | INDEX | projectId, commitHash, taskId | — |
| project | PK | id | — |
| project | UNIQUE | githubRepositoryId | — |
| project | UNIQUE | selectedVersionId | — |
| project | UNIQUE | repositoryOwner, repositoryName | — |
| project_version | PK | id | — |
| project_version | UNIQUE | projectId, commitHash | — |
| task | PK | id | — |

## Relaciones

Solo se listan las relaciones propietarias, es decir, las que declaran `fields` y `references`.

| Origen | Campo local | Destino | Campo destino | Nombre | onDelete | onUpdate |
| --- | --- | --- | --- | --- | --- | --- |
| AgentExecution | agentType | AgentSettings | agentType | — | sin especificar | sin especificar |
| AgentExecution | evaluationId | Evaluation | id | — | sin especificar | sin especificar |
| AgentHierarchy | childAgentType | AgentSettings | agentType | AgentChild | Cascade | Cascade |
| AgentHierarchy | parentAgentType | AgentSettings | agentType | AgentParent | Cascade | Cascade |
| AgentSettings | aiCredentialId | AiCredential | id | — | Restrict | sin especificar |
| AgentSettings | aiModelId | AiModel | id | — | Restrict | sin especificar |
| AiCredential | aiProviderId | AiProvider | id | — | sin especificar | sin especificar |
| AiModel | aiProviderId | AiProvider | id | — | sin especificar | sin especificar |
| ArchitectureContextArtifact | executionId | AgentExecution | id | — | sin especificar | sin especificar |
| ArchitectureContextArtifact | projectVersionId | ProjectVersion | id | — | sin especificar | sin especificar |
| Evaluation | projectVersionId | ProjectVersion | id | — | sin especificar | sin especificar |
| ExecutionEvent | streamId | ExecutionEventStream | id | — | Cascade | sin especificar |
| ExecutionEventStream | executionId | AgentExecution | id | — | Cascade | sin especificar |
| GraphExtraction | taskId | Task | id | — | Cascade | sin especificar |
| Project | selectedVersionId | ProjectVersion | id | ProjectSelectedVersion | sin especificar | sin especificar |
| ProjectVersion | projectId | Project | id | ProjectVersions | sin especificar | sin especificar |
| Task | projectId | Project | id | — | sin especificar | sin especificar |

## Relaciones inversas

Campos de relación sin `fields`/`references`; Prisma los usa para navegar desde el otro lado.

| Modelo | Campo | Modelo destino | Nombre |
| --- | --- | --- | --- |
| AgentExecution | architectureContext | ArchitectureContextArtifact | — |
| AgentExecution | eventStreams | ExecutionEventStream | — |
| AgentSettings | agentExecutions | AgentExecution | — |
| AgentSettings | childLinks | AgentHierarchy | AgentParent |
| AgentSettings | parentLinks | AgentHierarchy | AgentChild |
| AiCredential | agentSettings | AgentSettings | — |
| AiModel | agentSettings | AgentSettings | — |
| AiProvider | credentials | AiCredential | — |
| AiProvider | models | AiModel | — |
| Evaluation | agentExecutions | AgentExecution | — |
| ExecutionEventStream | events | ExecutionEvent | — |
| Project | tasks | Task | — |
| Project | versions | ProjectVersion | ProjectVersions |
| ProjectVersion | architectureContexts | ArchitectureContextArtifact | — |
| ProjectVersion | evaluations | Evaluation | — |
| ProjectVersion | selectedBy | Project | ProjectSelectedVersion |
| Task | graphExtraction | GraphExtraction | — |
