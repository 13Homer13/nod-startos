import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { primaryUrl } from '../primaryUrl'
import { secrets } from '../fileModels/secrets'

// The server accepts the token either pasted on the sign-in page or via the
// one-click access link: opening /#access=<token> posts it to /api/access,
// which sets a long-lived HttpOnly cookie (upstream src/server/access.ts).
export const connect = sdk.Action.withoutInput(
  'connect',

  async ({ effects }) => ({
    name: i18n('Connect to Nod'),
    description: i18n(
      'Show the sign-in link and token for the Nod web interface. Opening the link signs you in automatically.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const url = await primaryUrl.bestUsable(effects).const()
    const token = (await secrets.read().const(effects))!.authToken

    const items = [
      ...(url
        ? [
            {
              type: 'single' as const,
              name: i18n('Sign-in Link'),
              description: i18n('Open or scan to sign in. The token below is the fallback.'),
              value: `${url.replace(/\/+$/, '')}/#access=${token}`,
              masked: false,
              copyable: true,
              qr: true,
              launchable: true,
            },
          ]
        : []),
      {
        type: 'single' as const,
        name: i18n('Authentication Token'),
        description: i18n('Paste this on the Nod sign-in page if the link does not work.'),
        value: token,
        masked: true,
        copyable: true,
        qr: false,
        launchable: false,
      },
    ]

    return {
      version: '1',
      title: i18n('Connect to Nod'),
      message: i18n('Open the link, scan the QR code, or paste the token to sign in to Nod.'),
      result: {
        type: 'group' as const,
        value: items,
      },
    }
  },
)
