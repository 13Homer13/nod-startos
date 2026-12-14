import { i18n } from './i18n'
import { sdk } from './sdk'
import { uiPort } from './utils'
import { primaryUrl } from './primaryUrl'
import { secrets } from './fileModels/secrets'
import { storeJson } from './fileModels/store'
import { engineAddress, isLocalAiEngine, readEngineKey } from './localAi'
import { localAiEngines } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Nod!'))

  const publicUrl = await primaryUrl.bestUsable(effects).const()
  const store = (await secrets.read().const(effects))!
  if (!store.dbPassword)
    throw new Error('The database password is missing from secrets.json.')
  if (!store.authToken || store.authToken.length < 43)
    throw new Error(
      'The auth token is missing from secrets.json (must be at least 43 characters).',
    )

  // Connect Local Services: Nod's managed OpenAI-compatible model server. Absent
  // address or key means absent env (service-to-service.md), never a placeholder.
  const engine = await storeJson.read((s) => s.localAi).const(effects)
  const localAiEnv: Record<string, string> = {}
  if (engine && isLocalAiEngine(engine)) {
    const addr = await engineAddress(effects, engine).const()
    const key = localAiEngines[engine].keyed
      ? await readEngineKey(effects, engine, addr)
      : null
    if (addr && (key || !localAiEngines[engine].keyed)) {
      localAiEnv.LLM_PROVIDER = 'compatible'
      localAiEnv.OPENAI_COMPATIBLE_BASE_URL = `http://${addr}/v1`
      if (key) localAiEnv.OPENAI_COMPATIBLE_API_KEY = key
    }
  }

  const postgresSub = sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes['postgres'],
      subpath: null,
      mountpoint: '/var/lib/postgresql/data',
      readonly: false,
    }),
    'postgres-sub',
  )

  const browserSub = sdk.SubContainer.of(
    effects,
    { imageId: 'browser' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes['main'],
      subpath: 'browser-data',
      mountpoint: '/data',
      readonly: false,
    }),
    'browser-sub',
  )

  const workspaceSub = sdk.SubContainer.of(
    effects,
    { imageId: 'workspace' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes['main'],
      // Must mirror NOD_DATA_ROOT (/nod-data -> main/app-data): the server's
      // workspace root is app-data/workspaces (validated in providers/docker).
      subpath: 'app-data/workspaces',
      mountpoint: '/workspace',
      readonly: false,
    }),
    'workspace-sub',
  )

  const nodSub = sdk.SubContainer.of(
    effects,
    { imageId: 'nod' },
    sdk.Mounts.of()
      .mountVolume({
        volume: sdk.volumes['main'],
        subpath: 'app-data',
        mountpoint: '/nod-data',
        readonly: false,
      })
      .mountVolume({
        volume: sdk.volumes['main'],
        subpath: 'browser-data',
        mountpoint: '/data',
        readonly: false,
      }),
    'nod-sub',
  )

  const dataSub = sdk.SubContainer.of(
    effects,
    { imageId: 'nod' },
    sdk.Mounts.of()
      .mountVolume({
        volume: sdk.volumes['main'],
        subpath: 'browser-data',
        mountpoint: '/data',
        readonly: false,
      })
      .mountVolume({
        volume: sdk.volumes['main'],
        subpath: 'app-data/workspaces',
        mountpoint: '/workspace',
        readonly: false,
      }),
    'data-sub',
  )

  return sdk.Daemons.of(effects)
    .addDaemon('postgres', {
      subcontainer: postgresSub,
      exec: {
        command: sdk.useEntrypoint(['--listen_addresses=127.0.0.1']),
        env: {
          POSTGRES_USER: 'nod',
          POSTGRES_PASSWORD: store.dbPassword,
          POSTGRES_DB: 'nod',
        },
      },
      ready: {
        display: 'Database',
        fn: () =>
          sdk.healthCheck.runHealthScript(
            ['pg_isready', '-U', 'nod'],
            postgresSub,
            {
              errorMessage: 'PostgreSQL is not ready',
            },
          ),
      },
      requires: [],
    })
    .addOneshot('data-ownership', {
      subcontainer: dataSub,
      exec: { command: ['chown', '1000:1000', '/data', '/workspace'] },
      requires: [],
    })
    .addDaemon('browser', {
      subcontainer: browserSub,
      exec: { command: ['node', '/app/worker.mjs'] },
      ready: {
        display: 'Browser',
        fn: () =>
          sdk.healthCheck.runHealthScript(
            ['test', '-S', '/data/control.sock'],
            browserSub,
            {
              errorMessage: 'The browser is not ready',
            },
          ),
      },
      requires: ['data-ownership'],
    })
    .addDaemon('workspace', {
      subcontainer: workspaceSub,
      exec: { command: ['sleep', 'infinity'] },
      ready: {
        display: 'Workspace',
        fn: () =>
          sdk.healthCheck.runHealthScript(
            ['test', '-d', '/workspace'],
            workspaceSub,
            {
              errorMessage: 'The workspace is not ready',
            },
          ),
      },
      requires: ['data-ownership'],
    })
    .addDaemon('nod', {
      subcontainer: nodSub,
      exec: {
        command: ['/app/node_modules/.bin/tsx', '/app/src/server/index.ts'],
        env: {
          PORT: String(uiPort),
          NOD_HOST: '0.0.0.0',
          NOD_DATA_ROOT: '/nod-data',
          DATABASE_URL: `postgresql://nod:${store.dbPassword}@127.0.0.1:5432/nod`,
          NOD_POSTGRES_PASSWORD: store.dbPassword,
          WORKSPACE_CONTAINER: 'nod-workspace',
          BROWSER_CONTAINER: 'nod-browser',
          NODE_ENV: 'production',
          NOD_ANALYTICS_ENABLED: 'false',
          NOD_AUTH_TOKEN: store.authToken,
          NOD_VAULT_KEY: store.vaultKey,
          ...(publicUrl ? { NOD_PUBLIC_URL: publicUrl } : {}),
          ...localAiEnv,
        },
      },
      ready: {
        display: i18n('Web Interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          }),
      },
      requires: ['postgres', 'browser', 'workspace'],
    })
})
