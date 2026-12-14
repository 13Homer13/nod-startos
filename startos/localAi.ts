import { FileHelper, T, z } from '@start9labs/start-sdk'
import { mkdir } from 'fs/promises'
import { sdk } from './sdk'
import {
  dependencyMountDir,
  isLocalAiEngine,
  localAiEngines,
  LocalAiEngine,
  n8nHost,
} from './utils'

/** The engine's bridge address as an http:// origin, or null when absent. */
export const engineAddress = (effects: T.Effects, engine: LocalAiEngine) => {
  const e = localAiEngines[engine]
  return sdk.host.getBridgeAddress(effects, {
    packageId: engine,
    hostId: e.hostId,
    internalPort: e.internalPort,
    ssl: false,
  })
}

export const n8nAddress = (effects: T.Effects) =>
  sdk.host.getBridgeAddress(effects, { ...n8nHost, ssl: false })

const mountedFor: Record<string, string | null> = {}

/**
 * Reads a keyed engine's API key from its public volume, mounted into this
 * JS container (service-to-service.md § Reaching a gated dependency).
 * Returns null while the engine, its public volume or its key is absent.
 */
export async function readEngineKey(
  effects: T.Effects,
  engine: LocalAiEngine,
  bridgeAddress: string | null,
): Promise<string | null> {
  const location = sdk.volumes.startos.subpath(
    `${dependencyMountDir}/${engine}`,
  )
  const hasPublic = await sdk
    .getServiceManifest(
      effects,
      engine,
      (m) => m?.volumes.includes('public') ?? false,
    )
    .const()
  if (!bridgeAddress || !hasPublic) {
    mountedFor[engine] = null
    return null
  }
  try {
    if (mountedFor[engine] !== bridgeAddress) {
      await mkdir(location, { recursive: true })
      await sdk.mount(effects, {
        location,
        target: {
          packageId: engine,
          volumeId: 'public',
          subpath: null,
          readonly: true,
          idmap: [],
        },
      })
      mountedFor[engine] = bridgeAddress
    }
    const credentials = FileHelper.json(
      `${location}/credentials.json`,
      z.looseObject({ apiKey: z.string().optional().catch(undefined) }),
    )
    return (await credentials.read((c) => c.apiKey).const(effects)) || null
  } catch {
    return null
  }
}

export { isLocalAiEngine }
