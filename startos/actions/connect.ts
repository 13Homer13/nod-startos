import { randomBytes } from 'crypto'
import { T } from '@start9labs/start-sdk'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { primaryUrl } from '../primaryUrl'
import { secrets } from '../fileModels/secrets'

// Upstream requires at least 43 characters of [A-Za-z0-9_-] (src/server/network.ts).
export const newAuthToken = () => randomBytes(32).toString('base64url')

// The server accepts the token either pasted on the sign-in page or via the
// one-click access link: opening /#access=<token> posts it to /api/access,
// which sets a long-lived HttpOnly cookie holding the token
// (upstream src/server/access.ts).
export async function connectResult(
  effects: T.Effects,
  token: string,
): Promise<{ version: '1' } & T.ActionResultV1> {
  const url = await primaryUrl.bestUsable(effects).once()
  return {
    version: '1',
    title: i18n('Connect to Nod'),
    message: i18n(
      'Open the link, scan the QR code, or paste the token to sign in to Nod.',
    ),
    result: {
      type: 'group',
      value: [
        ...(url
          ? [
              {
                type: 'single' as const,
                name: i18n('Sign-in Link'),
                description: i18n(
                  'Open or scan to sign in. The token below is the fallback.',
                ),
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
          description: i18n(
            'Paste this on the Nod sign-in page if the link does not work.',
          ),
          value: token,
          masked: true,
          copyable: true,
          qr: false,
          launchable: false,
        },
      ],
    },
  }
}

// Shows the existing token; creates one only when none is stored. It never
// replaces a token, so running it to sign in a second device does not sign
// out the first. Rotation is reset-auth-token.
export const connect = sdk.Action.withoutInput(
  'connect',

  async () => ({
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
    let token = await secrets.read((s) => s.authToken).once()
    if (!token) {
      token = newAuthToken()
      await secrets.merge(effects, { authToken: token })
    }
    return connectResult(effects, token)
  },
)
