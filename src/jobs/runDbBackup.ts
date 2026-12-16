// Manual one-off backup: `npm run db:backup`
import 'dotenv/config'
import { pruneOldBackups, runDbBackup } from './dbBackup'

runDbBackup()
  .then(async (file) => {
    await pruneOldBackups()
    console.log(`Backup saved to ${file}`)
  })
  .catch((err) => {
    console.error('Backup failed:', err)
    process.exitCode = 1
  })
