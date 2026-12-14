import { i18n } from './i18n'
import { sdk } from './sdk'
import { uiPort } from './utils'
import { primaryUrl } from './primaryUrl'

export const setupInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const url = await primaryUrl.bestUsable(effects).const()

  const uiMulti = sdk.MultiHost.of(effects, 'nod-ui')
  const uiMultiOrigin = await uiMulti.bindPort(uiPort, {
    protocol: 'http',
  })

  const ui = sdk.createInterface(effects, {
    name: i18n('Web Interface'),
    id: 'ui',
    description: i18n('The Nod web interface'),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
    preferredLauncherAddress: url,
  })

  const uiReceipt = await uiMultiOrigin.export([ui])

  return [uiReceipt]
})
