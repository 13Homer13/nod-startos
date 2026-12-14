import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setupInterfaces } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { restoreInit } from '../backups'
import { primaryUrl } from '../primaryUrl'
import { setupOnInit } from './onInit'
import { watchAuthToken } from './watchAuthToken'

const primaryUrlTask = primaryUrl.setupTask('important', {
  reason: i18n('Choose the address Nod serves its interface at.'),
})

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  setupOnInit,
  setupInterfaces,
  actions,
  primaryUrlTask,
  dependencies,
  watchAuthToken,
)

export const uninit = sdk.setupUninit(versionGraph)
