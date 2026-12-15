import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { n8nAddress } from '../localAi'

// n8n is an app in Nod, not a model: Nod's built-in n8n app takes the
// instance address (its MCP path is added by Nod) and a bearer token from n8n.
export const connectN8n = sdk.Action.withoutInput(
  'connect-n8n',

  async () => ({
    name: i18n('Connect n8n'),
    description: i18n(
      'Show the address for connecting n8n on this server to Nod.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const n8n = await n8nAddress(effects).once()
    if (!n8n)
      return {
        version: '1',
        title: i18n('Connect n8n'),
        message: i18n(
          'n8n is not installed on this server. Install it, then run this action again.',
        ),
        result: null,
      }
    return {
      version: '1',
      title: i18n('Connect n8n'),
      message: i18n(
        'To connect n8n, open Apps > n8n in Nod and paste this address, with a token from Settings > Instance-level MCP in n8n.',
      ),
      result: {
        type: 'single',
        value: `http://${n8n}`,
        masked: false,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)
