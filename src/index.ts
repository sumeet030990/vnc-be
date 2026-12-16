import 'dotenv/config'
// Loaded first so console output from the other files is captured too.
import { logger } from './lib/logger'
import app from './app'
import { scheduleDbBackup } from './jobs/dbBackup'

const PORT = Number(process.env.PORT) || 4000

app.listen(PORT, (err) => {
  // Could not start (e.g. port in use): exit so PM2 can restart the app.
  if (err) throw err

  // Once running, log unexpected errors and keep serving instead of exiting.
  logger.exitOnError = false

  logger.info(`Server running on http://localhost:${PORT}`)
  scheduleDbBackup()
})
