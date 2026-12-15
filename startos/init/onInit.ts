import { randomBytes } from 'crypto'
import { existsSync } from 'fs'
import { sdk } from '../sdk'
import { secrets } from '../fileModels/secrets'
import { postgresContainer, postgresEnv } from '../utils'

// The auth token is not minted here: the connect action creates it (see
// init/watchAuthToken.ts). Only the secrets no person ever types are seeded.
export const setupOnInit = sdk.setupOnInit(async (effects) => {
  const current = await secrets.read().once()
  await secrets.merge(effects, {
    dbPassword: current?.dbPassword || randomBytes(32).toString('hex'),
    // Upstream parseCredentialKey requires exactly 32 bytes encoded as base64
    // (see src/providers/environment/key-store.ts upstream).
    vaultKey: current?.vaultKey || randomBytes(32).toString('base64'),
  })

  // Nod stays stopped until the connect task is run. Without this, a backup
  // made before then fails, because there is no database to dump yet. This asks
  // for the database, not for kind 'install': installing over a Nod that was
  // never started is an 'update'.
  if (existsSync(sdk.volumes['postgres'].subpath('PG_VERSION'))) return
  const { dbPassword } = (await secrets.read().once())!
  await sdk.Daemons.of(effects)
    .addOneshot('create-database', {
      subcontainer: postgresContainer(effects),
      exec: {
        command: ['docker-ensure-initdb.sh'],
        env: postgresEnv(dbPassword!),
      },
      requires: [],
    })
    .runUntilSuccess(120_000)
})
