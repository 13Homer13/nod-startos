import { sdk } from './sdk'
import { secrets } from './fileModels/secrets'
import { dependencyMountDir } from './utils'

// PostgreSQL data files are not portable across CPU architectures, so the
// database is dumped rather than copied (recipe-backups.md).
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withPgDump({
    imageId: 'postgres',
    dbVolume: 'postgres',
    mountpoint: '/var/lib/postgresql/data',
    pgdataPath: '',
    database: 'nod',
    user: 'nod',
    // Read after the startos volume is restored, so it is the backed-up password.
    password: async () => {
      const pw = await secrets.read((s) => s.dbPassword).once()
      if (!pw)
        throw new Error('The database password is missing from secrets.json.')
      return pw
    },
  })
    // Sockets, recreated on every start.
    .addVolume('main', {
      backupOptions: {
        delete: true,
        exclude: ['/exec/', '/browser-data/control.sock'],
      },
    })
    // Engines' public volumes are mounted here; their keys stay out of the backup.
    .addVolume('startos', {
      backupOptions: { delete: true, exclude: [`/${dependencyMountDir}/`] },
    }),
)
