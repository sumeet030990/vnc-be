import 'dotenv/config'
import app from './app'
import { scheduleDbBackup } from './jobs/dbBackup'

const PORT = Number(process.env.PORT) || 4000

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  scheduleDbBackup()
})
