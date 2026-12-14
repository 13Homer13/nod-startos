import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { connect } from '../actions/connect'

// Raised only on fresh install: the token is generated during this same init
// pass, so "empty" can never distinguish install from update. StartOS
// auto-deactivates the task once the action has been run.
export const watchConnect = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await sdk.action.createOwnTask(effects, connect, 'critical', {
    reason: i18n('Get the sign-in link or token for the Nod web interface.'),
  })
})
