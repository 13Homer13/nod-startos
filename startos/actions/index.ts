import { sdk } from '../sdk'
import { primaryUrl } from '../primaryUrl'
import { showAuthToken } from './showAuthToken'

export const actions = sdk.Actions.of()
  .addAction(primaryUrl.action)
  .addAction(showAuthToken)