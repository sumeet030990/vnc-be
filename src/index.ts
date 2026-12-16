import 'dotenv/config'
// Loaded first so console output from the other files is captured too.
import { logger } from './lib/logger'
import app from './app'
import { scheduleDbBackup } from './jobs/dbBackup'

const PORT = Number(process.env.PORT) || 4000

app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`)
  scheduleDbBackup()
})
