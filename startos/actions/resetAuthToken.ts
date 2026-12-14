import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { secrets } from '../fileModels/secrets'
import { connectResult, newAuthToken } from './connect'

export const resetAuthToken = sdk.Action.withoutInput(
  'reset-auth-token',

  async () => ({
    name: i18n('Reset Auth Token'),
    description: i18n(
      'Replace the Nod authentication token with a new one and show the new sign-in link.',
    ),
    warning: i18n(
      'Every browser signed in to Nod is signed out, and Nod restarts to apply the new token.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const token = newAuthToken()
    await secrets.merge(effects, { authToken: token })
    return connectResult(effects, token)
  },
)
