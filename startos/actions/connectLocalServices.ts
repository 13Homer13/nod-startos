import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store'
import { engineAddress, n8nAddress } from '../localAi'
import { isLocalAiEngine, localAiEngines } from '../utils'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  engine: Value.select({
    name: i18n('AI Engine'),
    description: i18n(
      'An AI engine on this server for Nod to use. It appears in Nod under Settings > Models.',
    ),
    default: 'none',
    values: {
      none: i18n('None'),
      ...Object.fromEntries(
        Object.entries(localAiEngines).map(([id, e]) => [id, e.title]),
      ),
    } as Record<string, string>,
  }),
})

export const connectLocalServices = sdk.Action.withInput(
  'connect-local-services',

  async () => ({
    name: i18n('Connect Local Services'),
    description: i18n(
      'Use an AI engine running on this server (Ollama, llama.cpp or Strata) as a model in Nod, and show the address for connecting n8n.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  inputSpec,

  async () => ({
    engine: (await storeJson.read((s) => s.localAi).once()) ?? 'none',
  }),

  async ({ effects, input }) => {
    const engine = isLocalAiEngine(input.engine) ? input.engine : 'none'
    await storeJson.merge(effects, { localAi: engine })

    const engineAddr =
      engine === 'none' ? null : await engineAddress(effects, engine).once()
    const n8n = await n8nAddress(effects).once()

    const message =
      engine === 'none'
        ? i18n(
            'Nod no longer uses an AI engine from this server. Nod restarts to apply the change.',
          )
        : engineAddr
          ? i18n(
              'Nod restarts and connects to the engine. Its models appear in Nod under Settings > Models.',
            )
          : i18n(
              'The engine is not installed. Install it, and StartOS will connect it to Nod once it is running.',
            )

    return {
      version: '1',
      title: i18n('Connect Local Services'),
      message,
      result: n8n
        ? {
            type: 'group',
            value: [
              {
                type: 'single',
                name: i18n('n8n Address'),
                description: i18n(
                  'To connect n8n, open Apps > n8n in Nod and paste this address, with a token from Settings > Instance-level MCP in n8n.',
                ),
                value: `http://${n8n}`,
                masked: false,
                copyable: true,
                qr: false,
                launchable: false,
              },
            ],
          }
        : null,
    }
  },
)
