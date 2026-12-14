import { sdk } from '../sdk'
import { primaryUrl } from '../primaryUrl'
import { connect } from './connect'
import { resetAuthToken } from './resetAuthToken'
import { connectLocalServices } from './connectLocalServices'
import { connectN8n } from './connectN8n'

export const actions = sdk.Actions.of()
  .addAction(primaryUrl.action)
  .addAction(connect)
  .addAction(resetAuthToken)
  .addAction(connectLocalServices)
  .addAction(connectN8n)
