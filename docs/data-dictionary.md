# Diccionario de datos

> Generado desde `backend/prisma/schema.prisma` por `scripts/export-data-dictionary.mjs`.
> La fuente de verdad es el esquema Prisma. `database/data_dictionary.xlsx` se conserva como legado obsoleto.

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
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `evaluationId` | `evaluation_id` | Int | Sí |  |  | `Evaluation.id` |  |  |  |
| `agentType` | `agent_type` | String |  |  |  | `AgentSettings.agentType` |  |  |  |
| `status` | `status` | String |  |  |  |  |  |  |  |
| `createdAt` | `created_at` | DateTime |  | now() |  |  |  |  |  |
| `startedAt` | `started_at` | DateTime | Sí |  |  |  |  |  |  |
| `finishedAt` | `finished_at` | DateTime | Sí |  |  |  |  |  |  |
| `cancellationRequestedAt` | `cancellation_requested_at` | DateTime | Sí |  |  |  |  |  |  |
| `dispatchStartedAt` | `dispatch_started_at` | DateTime | Sí |  |  |  |  |  |  |
| `inputTokens` | `input_tokens` | Int | Sí |  |  |  |  |  |  |
| `outputTokens` | `output_tokens` | Int | Sí |  |  |  |  |  |  |
| `estimatedTokens` | `estimated_tokens` | Int | Sí |  |  |  |  |  |  |
| `interruptionReason` | `interruption_reason` | String | Sí |  |  |  |  |  |  |
| `error` | `error` | String | Sí |  |  |  |  |  |  |
| `errorDetail` | `error_detail` | String | Sí |  |  |  |  |  |  |
| `result` | `result` | String | Sí |  |  |  |  |  |  |
| `configurationSnapshot` | `configuration_snapshot` | String | Sí |  |  |  |  |  |  |
| `invocationReceipts` | `invocation_receipts` | String |  | "[]" |  |  |  |  |  |

## agent_hierarchy

Modelo Prisma: `AgentHierarchy`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `parentAgentType` | `parent_agent_type` | String |  |  | Sí | `AgentSettings.agentType` |  |  |  |
| `childAgentType` | `child_agent_type` | String |  |  | Sí | `AgentSettings.agentType` |  | Sí |  |

## agent_settings

Modelo Prisma: `AgentSettings`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `agentType` | `agent_type` | String |  |  | Sí |  |  |  |  |
| `catalogDeclared` | `catalog_declared` | Boolean |  | false |  |  |  |  |  |
| `catalogName` | `catalog_name` | String | Sí |  |  |  |  |  |  |
| `catalogRole` | `catalog_role` | String | Sí |  |  |  |  |  |  |
| `requiresModel` | `requires_model` | Boolean |  | false |  |  |  |  |  |
| `modelConfigurationAgentType` | `model_configuration_agent_type` | String | Sí |  |  |  |  |  |  |
| `executionModes` | `execution_modes` | String |  | "[]" |  |  |  |  |  |
| `qualityAttributes` | `quality_attributes` | String |  | "[]" |  |  |  |  |  |
| `workflowIds` | `workflow_ids` | String |  | "[]" |  |  |  |  |  |
| `availability` | `availability` | String |  | "not_executed" |  |  |  |  |  |
| `aiModelId` | `ai_model_id` | Int | Sí |  |  | `AiModel.id` |  |  |  |
| `aiCredentialId` | `ai_credential_id` | Int | Sí |  |  | `AiCredential.id` |  |  |  |
| `temperature` | `temperature` | Decimal | Sí |  |  |  |  |  |  |
| `maxTokens` | `max_tokens` | Int | Sí |  |  |  |  |  |  |
| `tokenBudget` | `token_budget` | Int | Sí |  |  |  |  |  |  |
| `absoluteTokenLimit` | `absolute_token_limit` | Int | Sí |  |  |  |  |  |  |
| `verificationFingerprint` | `verification_fingerprint` | String | Sí |  |  |  |  |  |  |
| `verificationCheckedAt` | `verification_checked_at` | DateTime | Sí |  |  |  |  |  |  |
| `verificationError` | `verification_error` | String | Sí |  |  |  |  |  |  |

## ai_credential

Modelo Prisma: `AiCredential`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `aiProviderId` | `ai_provider_id` | Int |  |  |  | `AiProvider.id` |  |  |  |
| `name` | `name` | String |  |  |  |  |  |  |  |
| `apiKey` | `api_key` | String |  |  |  |  |  |  | Versioned AES-256-GCM envelope. Plaintext legacy rows migrate at startup. |
| `revision` | `revision` | Int |  | 1 |  |  |  |  |  |

## ai_model

Modelo Prisma: `AiModel`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `aiProviderId` | `ai_provider_id` | Int |  |  |  | `AiProvider.id` |  |  |  |
| `name` | `name` | String |  |  |  |  |  |  |  |
| `revision` | `revision` | Int |  | 1 |  |  |  |  |  |

## ai_provider

Modelo Prisma: `AiProvider`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `name` | `name` | String |  |  |  |  |  |  |  |

## architecture_context_artifact

Modelo Prisma: `ArchitectureContextArtifact`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `executionId` | `execution_id` | Int |  |  | Sí | `AgentExecution.id` |  | Sí |  |
| `projectVersionId` | `project_version_id` | Int |  |  |  | `ProjectVersion.id` |  | Sí |  |
| `schemaVersion` | `schema_version` | String |  |  |  |  |  |  |  |
| `executionStatus` | `execution_status` | String |  |  |  |  |  |  |  |
| `result` | `result` | String |  |  |  |  |  |  |  |
| `createdAt` | `created_at` | DateTime |  | now() |  |  |  |  |  |

## audit_settings

Modelo Prisma: `AuditSettings`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `attribute` | `attribute` | String |  |  | Sí |  |  |  |  |
| `options` | `options` | String |  | "{}" |  |  |  |  |  |

## evaluation

Modelo Prisma: `Evaluation`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `projectVersionId` | `project_version_id` | Int |  |  |  | `ProjectVersion.id` |  |  |  |
| `type` | `type` | String |  |  |  |  |  |  |  |
| `createdAt` | `created_at` | DateTime |  | now() |  |  |  |  |  |
| `startedAt` | `started_at` | DateTime | Sí |  |  |  |  |  |  |
| `finishedAt` | `finished_at` | DateTime | Sí |  |  |  |  |  |  |

## execution_event

Modelo Prisma: `ExecutionEvent`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `eventId` | `event_id` | String |  |  |  |  | Sí |  |  |
| `streamId` | `stream_id` | String |  |  |  | `ExecutionEventStream.id` | Sí | Sí |  |
| `sequence` | `sequence` | Int |  |  |  |  | Sí | Sí |  |
| `occurredAt` | `occurred_at` | DateTime |  |  |  |  |  | Sí |  |
| `receivedAt` | `received_at` | DateTime |  | now() |  |  |  |  |  |
| `runId` | `run_id` | String | Sí |  |  |  |  |  |  |
| `invocationId` | `invocation_id` | String | Sí |  |  |  |  |  |  |
| `parentInvocationId` | `parent_invocation_id` | String | Sí |  |  |  |  |  |  |
| `agentId` | `agent_id` | String | Sí |  |  |  |  |  |  |
| `actionId` | `action_id` | String |  |  |  |  |  |  |  |
| `parentActionId` | `parent_action_id` | String | Sí |  |  |  |  |  |  |
| `sourceId` | `source_id` | String | Sí |  |  |  |  |  |  |
| `kind` | `kind` | String |  |  |  |  |  |  |  |
| `name` | `name` | String | Sí |  |  |  |  |  |  |
| `status` | `status` | String | Sí |  |  |  |  |  |  |
| `metadata` | `metadata` | String |  | "{}" |  |  |  |  |  |

## execution_event_stream

Modelo Prisma: `ExecutionEventStream`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | String |  |  | Sí |  |  |  |  |
| `executionId` | `execution_id` | Int |  |  |  | `AgentExecution.id` |  | Sí |  |
| `runId` | `run_id` | String | Sí |  |  |  |  |  |  |
| `createdAt` | `created_at` | DateTime |  | now() |  |  |  |  |  |

## graph_extraction

Modelo Prisma: `GraphExtraction`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `taskId` | `task_id` | Int |  |  | Sí | `Task.id` |  | Sí |  |
| `projectId` | `project_id` | Int |  |  |  |  |  | Sí |  |
| `branch` | `branch` | String |  |  |  |  |  |  |  |
| `commitHash` | `commit_hash` | String |  |  |  |  |  | Sí |  |
| `phase` | `phase` | String |  | "queued" |  |  |  |  |  |
| `error` | `error` | String | Sí |  |  |  |  |  |  |
| `callbackHash` | `callback_hash` | String | Sí |  |  |  |  |  |  |
| `createdAt` | `created_at` | DateTime |  | now() |  |  |  |  |  |

## project

Modelo Prisma: `Project`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `name` | `name` | String | Sí |  |  |  |  |  |  |
| `createdAt` | `created_at` | DateTime |  | now() |  |  |  |  |  |
| `lastSyncedAt` | `last_synced_at` | DateTime | Sí |  |  |  |  |  |  |
| `status` | `status` | String |  |  |  |  |  |  |  |
| `githubRepositoryId` | `github_repository_id` | BigInt | Sí |  |  |  | Sí |  |  |
| `cloneProtocol` | `clone_protocol` | String |  | "https" |  |  |  |  |  |
| `shallowClone` | `shallow_clone` | Boolean |  | false |  |  |  |  |  |
| `repositoryOwner` | `repository_owner` | String |  |  |  |  | Sí |  |  |
| `repositoryName` | `repository_name` | String |  |  |  |  | Sí |  |  |
| `selectedVersionId` | `selected_version_id` | Int | Sí |  |  | `ProjectVersion.id` | Sí |  |  |

## project_version

Modelo Prisma: `ProjectVersion`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `projectId` | `project_id` | Int |  |  |  | `Project.id` | Sí |  |  |
| `branch` | `branch` | String | Sí |  |  |  |  |  |  |
| `commitHash` | `commit_hash` | String | Sí |  |  |  | Sí |  |  |
| `analysisStatus` | `analysis_status` | String |  |  |  |  |  |  |  |
| `analyzedAt` | `analyzed_at` | DateTime | Sí |  |  |  |  |  |  |

## task

Modelo Prisma: `Task`.

| Campo | BD | Tipo | Nulo | Default | PK | FK | Único | Índice | Nota |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | `id` | Int |  | autoincrement() | Sí |  |  |  |  |
| `projectId` | `project_id` | Int |  |  |  | `Project.id` |  |  |  |
| `description` | `description` | String | Sí |  |  |  |  |  |  |
| `command` | `command` | String | Sí |  |  |  |  |  |  |
| `status` | `status` | String |  |  |  |  |  |  |  |
| `kind` | `kind` | String |  | "unknown" |  |  |  |  |  |
| `exitCode` | `exit_code` | Int | Sí |  |  |  |  |  |  |
| `logTrail` | `log_trail` | String | Sí |  |  |  |  |  |  |

## Relaciones

| Origen | Campo local | Destino | Campo destino | Nombre | onDelete | onUpdate |
| --- | --- | --- | --- | --- | --- | --- |
| AgentExecution | agentType | AgentSettings | agentType |  |  |  |
| AgentExecution | — | ArchitectureContextArtifact | — |  |  |  |
| AgentExecution | evaluationId | Evaluation | id |  |  |  |
| AgentExecution | — | ExecutionEventStream | — |  |  |  |
| AgentHierarchy | childAgentType | AgentSettings | agentType | AgentChild | Cascade | Cascade |
| AgentHierarchy | parentAgentType | AgentSettings | agentType | AgentParent | Cascade | Cascade |
| AgentSettings | — | AgentExecution | — |  |  |  |
| AgentSettings | aiCredentialId | AiCredential | id |  | Restrict |  |
| AgentSettings | aiModelId | AiModel | id |  | Restrict |  |
| AgentSettings | — | AgentHierarchy | — | AgentParent |  |  |
| AgentSettings | — | AgentHierarchy | — | AgentChild |  |  |
| AiCredential | — | AgentSettings | — |  |  |  |
| AiCredential | aiProviderId | AiProvider | id |  |  |  |
| AiModel | — | AgentSettings | — |  |  |  |
| AiModel | aiProviderId | AiProvider | id |  |  |  |
| AiProvider | — | AiCredential | — |  |  |  |
| AiProvider | — | AiModel | — |  |  |  |
| ArchitectureContextArtifact | executionId | AgentExecution | id |  |  |  |
| ArchitectureContextArtifact | projectVersionId | ProjectVersion | id |  |  |  |
| Evaluation | — | AgentExecution | — |  |  |  |
| Evaluation | projectVersionId | ProjectVersion | id |  |  |  |
| ExecutionEvent | streamId | ExecutionEventStream | id |  | Cascade |  |
| ExecutionEventStream | — | ExecutionEvent | — |  |  |  |
| ExecutionEventStream | executionId | AgentExecution | id |  | Cascade |  |
| GraphExtraction | taskId | Task | id |  | Cascade |  |
| Project | selectedVersionId | ProjectVersion | id | ProjectSelectedVersion |  |  |
| Project | — | Task | — |  |  |  |
| Project | — | ProjectVersion | — | ProjectVersions |  |  |
| ProjectVersion | — | ArchitectureContextArtifact | — |  |  |  |
| ProjectVersion | — | Evaluation | — |  |  |  |
| ProjectVersion | projectId | Project | id | ProjectVersions |  |  |
| ProjectVersion | — | Project | — | ProjectSelectedVersion |  |  |
| Task | — | GraphExtraction | — |  |  |  |
| Task | projectId | Project | id |  |  |  |
