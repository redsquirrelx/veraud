import type { PrismaClient } from "../../generated/prisma/client.js"
import { credentialCipherFor } from "../../infrastructure/security/credential-cipher.js"

export interface StoredAiProvider {
  id: number
  name: string
}

export interface StoredAiModel {
  id: number
  aiProviderId: number
  name: string
}

export interface StoredAiCredential {
  id: number
  aiProviderId: number
  name: string
  apiKey: string
}

export interface AiProviderStore {
  listProviders(): Promise<StoredAiProvider[]>
  findProviderById(id: number): Promise<StoredAiProvider | null>
  listModels(aiProviderId: number): Promise<StoredAiModel[]>
  findModelById(id: number): Promise<StoredAiModel | null>
  findModelByName(aiProviderId: number, name: string): Promise<StoredAiModel | null>
  createModel(aiProviderId: number, name: string): Promise<StoredAiModel>
  updateModel(id: number, name: string): Promise<StoredAiModel>
  deleteModel(id: number): Promise<void>
  listCredentials(aiProviderId: number): Promise<StoredAiCredential[]>
  findCredentialById(id: number): Promise<StoredAiCredential | null>
  findCredentialByName(aiProviderId: number, name: string): Promise<StoredAiCredential | null>
  createCredential(aiProviderId: number, name: string, apiKey: string): Promise<StoredAiCredential>
  updateCredential(id: number, name: string, apiKey?: string): Promise<StoredAiCredential>
  deleteCredential(id: number): Promise<void>
  countSettingsForModel(modelId: number): Promise<number>
  countSettingsForCredential(credentialId: number): Promise<number>
  ensureSeeded(names: Array<string>): Promise<void>
  ensureModelsSeeded(modelsByProvider: Readonly<Record<string, readonly string[]>>): Promise<void>
}

export class AiProviderRepository implements AiProviderStore {
  constructor(private db: PrismaClient) {}

  async listProviders(): Promise<StoredAiProvider[]> {
    const providers = await this.db.aiProvider.findMany({ orderBy: { name: "asc" } })
    return providers.map((provider) => ({ id: provider.id, name: provider.name }))
  }

  async findProviderById(id: number): Promise<StoredAiProvider | null> {
    const provider = await this.db.aiProvider.findUnique({ where: { id } })

    if (provider === null) {
      return null
    }

    return { id: provider.id, name: provider.name }
  }

  async findModelById(id: number): Promise<StoredAiModel | null> {
    const model = await this.db.aiModel.findUnique({ where: { id } })

    if (model === null) {
      return null
    }

    return { id: model.id, aiProviderId: model.aiProviderId, name: model.name }
  }

  async findModelByName(aiProviderId: number, name: string): Promise<StoredAiModel | null> {
    const model = await this.db.aiModel.findFirst({ where: { aiProviderId, name } })

    if (model === null) {
      return null
    }

    return { id: model.id, aiProviderId: model.aiProviderId, name: model.name }
  }

  async createModel(aiProviderId: number, name: string): Promise<StoredAiModel> {
    const model = await this.db.aiModel.create({ data: { aiProviderId, name } })
    return { id: model.id, aiProviderId: model.aiProviderId, name: model.name }
  }

  async updateModel(id: number, name: string): Promise<StoredAiModel> {
    const model = await this.db.aiModel.update({ where: { id }, data: { name, revision: { increment: 1 } } })
    return { id: model.id, aiProviderId: model.aiProviderId, name: model.name }
  }

  async deleteModel(id: number): Promise<void> {
    await this.db.aiModel.delete({ where: { id } })
  }

  async findCredentialById(id: number): Promise<StoredAiCredential | null> {
    const credential = await this.db.aiCredential.findUnique({ where: { id } })

    if (credential === null) {
      return null
    }

    return { id: credential.id, aiProviderId: credential.aiProviderId, name: credential.name, apiKey: credential.apiKey }
  }

  async findCredentialByName(aiProviderId: number, name: string): Promise<StoredAiCredential | null> {
    const credential = await this.db.aiCredential.findFirst({ where: { aiProviderId, name } })

    if (credential === null) {
      return null
    }

    return { id: credential.id, aiProviderId: credential.aiProviderId, name: credential.name, apiKey: credential.apiKey }
  }

  async createCredential(aiProviderId: number, name: string, apiKey: string): Promise<StoredAiCredential> {
    const credential = await this.db.$transaction(async (tx) => {
      // Allocate the identity before sealing; plaintext is never sent to SQLite.
      const row = await tx.aiCredential.create({ data: { aiProviderId, name, apiKey: "" } })
      return tx.aiCredential.update({ where: { id: row.id }, data: { apiKey: credentialCipherFor(this.db).encrypt(apiKey, row) } })
    })
    return { id: credential.id, aiProviderId: credential.aiProviderId, name: credential.name, apiKey: credential.apiKey }
  }

  async updateCredential(id: number, name: string, apiKey?: string): Promise<StoredAiCredential> {
    const credential = await this.db.$transaction(async (tx) => {
      const row = await tx.aiCredential.findUniqueOrThrow({ where: { id } })
      return tx.aiCredential.update({ where: { id }, data: { name, ...(apiKey === undefined ? {} : {
        apiKey: credentialCipherFor(this.db).encrypt(apiKey, row), revision: { increment: 1 },
      }) } })
    })
    return { id: credential.id, aiProviderId: credential.aiProviderId, name: credential.name, apiKey: credential.apiKey }
  }

  async deleteCredential(id: number): Promise<void> {
    await this.db.aiCredential.delete({ where: { id } })
  }

  async countSettingsForModel(modelId: number): Promise<number> {
    return this.db.agentSettings.count({ where: { aiModelId: modelId } })
  }

  async countSettingsForCredential(credentialId: number): Promise<number> {
    return this.db.agentSettings.count({ where: { aiCredentialId: credentialId } })
  }

  async listModels(aiProviderId: number): Promise<StoredAiModel[]> {
    const models = await this.db.aiModel.findMany({ where: { aiProviderId }, orderBy: { name: "asc" } })
    return models.map((model) => ({ id: model.id, aiProviderId: model.aiProviderId, name: model.name }))
  }

  async listCredentials(aiProviderId: number): Promise<StoredAiCredential[]> {
    const credentials = await this.db.aiCredential.findMany({ where: { aiProviderId }, orderBy: { name: "asc" } })
    return credentials.map((credential) => ({ id: credential.id, aiProviderId: credential.aiProviderId, name: credential.name, apiKey: credential.apiKey }))
  }

  async ensureSeeded(names: Array<string>): Promise<void> {
    for (const name of names) {
      const existing = await this.db.aiProvider.findFirst({ where: { name } })

      if (existing !== null) {
        continue
      }

      await this.db.aiProvider.create({ data: { name } })
    }
  }

  async ensureModelsSeeded(modelsByProvider: Readonly<Record<string, readonly string[]>>): Promise<void> {
    for (const [providerName, modelNames] of Object.entries(modelsByProvider)) {
      const provider = await this.db.aiProvider.findFirst({ where: { name: providerName } })
      if (provider === null) {
        throw new Error(`Cannot seed models: AI provider '${providerName}' does not exist`)
      }

      for (const name of modelNames) {
        const existing = await this.db.aiModel.findFirst({ where: { aiProviderId: provider.id, name } })
        if (existing === null) {
          await this.db.aiModel.create({ data: { aiProviderId: provider.id, name } })
        }
      }
    }
  }
}
