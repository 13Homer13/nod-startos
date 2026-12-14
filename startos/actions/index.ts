import { sdk } from '../sdk'
import { primaryUrl } from '../primaryUrl'
import { connect } from './connect'

export const actions = sdk.Actions.of()
  .addAction(primaryUrl.action)
  .addAction(connect)