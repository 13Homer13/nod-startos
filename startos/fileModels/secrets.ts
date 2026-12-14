import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  dbPassword: z.string().catch(''),
  vaultKey: z.string().catch(''),
  authToken: z.string().catch(''),
})

export const secrets = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'secrets.json' },
  shape,
)
