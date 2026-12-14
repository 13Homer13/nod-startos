import { i18n } from './i18n'
import { sdk } from './sdk'
import { storeJson } from './fileModels/store'
import { localAiEngines, LocalAiEngine } from './utils'

// Each engine is an optional dependency, enabled while it is the one chosen in
// Connect Local Services, so StartOS shows it as needing to be installed and running.
const engine = (id: LocalAiEngine) =>
  sdk.Dependency.optional(id, {
    description: i18n(
      'An AI engine on this server that Nod uses as its model server',
    ),
    metadata: {
      title: localAiEngines[id].title,
      icon: localAiEngines[id].icon,
    },
    versionRange: '*',
    kind: 'running',
    healthChecks: [],
    enabled: async ({ effects }) =>
      (await storeJson.read((s) => s.localAi).const(effects)) === id,
  })

export const dependencies = sdk.Dependencies.of()
  .addDependency(engine('ollama'))
  .addDependency(engine('llama-cpp'))
  .addDependency(engine('strata'))
