import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  primaryUrl: z.string().catch(''),
  // 'none' or a key of localAiEngines (startos/utils.ts).
  localAi: z.string().catch('none'),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
