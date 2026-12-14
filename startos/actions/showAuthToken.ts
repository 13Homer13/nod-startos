import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { secrets } from '../fileModels/secrets'

export const showAuthToken = sdk.Action.withoutInput(
  'show-auth-token',

  async ({ effects }) => ({
    name: i18n('Show Auth Token'),
    description: i18n('Display the token to enter on the Nod sign-in page.'),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => ({
    version: '1',
    title: i18n('Authentication Token'),
    message: i18n('Enter this token on the Nod sign-in page to connect.'),
    result: {
      type: 'single',
      value: (await secrets.read().once())?.authToken ?? '',
      copyable: true,
      qr: false,
      masked: true,
      launchable: false,
    },
  }),
)