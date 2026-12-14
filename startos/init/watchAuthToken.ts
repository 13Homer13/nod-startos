import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { secrets } from '../fileModels/secrets'
import { connect } from '../actions/connect'

// While no auth token is stored, block startup on a critical task that points
// at the connect action, which mints the token. Upstream refuses to listen
// beyond localhost without one (src/server/network.ts).
export const watchAuthToken = sdk.setupOnInit(async (effects) => {
  const token = await secrets.read((s) => s.authToken).const(effects)
  if (token) return
  await sdk.action.createOwnTask(effects, connect, 'critical', {
    reason: i18n('Get the sign-in link or token for the Nod web interface.'),
  })
})
