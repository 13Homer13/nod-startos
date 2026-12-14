import { randomBytes } from 'crypto'
import { sdk } from '../sdk'
import { secrets } from '../fileModels/secrets'
import { aiConfig } from '../fileModels/aiConfig'

export const setupOnInit = sdk.setupOnInit(async (effects) => {
  const current = await secrets.read().once()
  await secrets.merge(effects, {
    dbPassword: current?.dbPassword || randomBytes(32).toString('hex'),
    // Upstream parseCredentialKey requires exactly 32 bytes encoded as base64
    // (see src/providers/environment/key-store.ts upstream).
    vaultKey: current?.vaultKey || randomBytes(32).toString('base64'),
    authToken: current?.authToken || randomBytes(32).toString('base64url'),
  })
  await aiConfig.merge(effects, {})
})