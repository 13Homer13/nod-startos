import { T } from '@start9labs/start-sdk'
import { sdk } from './sdk'

export const uiPort = 4310

// AI engines on the same server that Nod can use as its managed
// OpenAI-compatible model server. Host ids and internal ports are the engines'
// own constants (llama-cpp-startos and strata-startos startos/utils.ts; Ollama's
// read from its live binding). `keyed` engines publish their API key at
// public/credentials.json -> apiKey for dependents.
export const localAiEngines = {
  ollama: {
    title: 'Ollama',
    hostId: 'api-multi',
    internalPort: 11434,
    keyed: false,
    icon: 'https://raw.githubusercontent.com/Start9Labs/ollama-startos/master/icon.svg',
  },
  'llama-cpp': {
    title: 'llama.cpp',
    hostId: 'api-key',
    internalPort: 8080,
    keyed: true,
    icon: 'https://raw.githubusercontent.com/Start9Labs/llama-cpp-startos/master/icon.png',
  },
  strata: {
    title: 'Strata',
    hostId: 'api',
    internalPort: 8080,
    keyed: true,
    icon: 'https://raw.githubusercontent.com/Start9-Community/strata-startos/master/icon.svg',
  },
} as const

export type LocalAiEngine = keyof typeof localAiEngines
export const isLocalAiEngine = (id: string): id is LocalAiEngine =>
  Object.hasOwn(localAiEngines, id)

// n8n is not a model server: Nod's built-in n8n app takes the instance address.
export const n8nHost = {
  packageId: 'n8n',
  hostId: 'ui-multi',
  internalPort: 5678,
}

// Where dependencies' public volumes are mounted in the package's JS
// container. Excluded from backups (startos/backups.ts).
export const dependencyMountDir = 'dependencies'

// Shared by main and the install-time database setup (init/onInit.ts).
export const postgresContainer = (effects: T.Effects) =>
  sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes['postgres'],
      subpath: null,
      mountpoint: '/var/lib/postgresql/data',
      readonly: false,
    }),
    'postgres-sub',
  )

export const postgresEnv = (password: string) => ({
  POSTGRES_USER: 'nod',
  POSTGRES_PASSWORD: password,
  POSTGRES_DB: 'nod',
})
