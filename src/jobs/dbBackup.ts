import { spawn } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { mkdir, readdir, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import { createGzip } from 'node:zlib'
import { schedule } from 'node-cron'
import { logger } from '../lib/logger'

const BACKUP_DIR = path.resolve(process.env.BACKUP_DIR || 'backups')
const RETENTION_DAYS = Number(process.env.BACKUP_RETENTION_DAYS) || 7
// Default: every day at 02:00 server time.
const SCHEDULE = process.env.BACKUP_CRON || '0 2 * * *'
const MYSQLDUMP_PATH = process.env.MYSQLDUMP_PATH || 'mysqldump'

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-')
}

// Runs mysqldump and writes a gzipped .sql file into BACKUP_DIR.
export async function runDbBackup(): Promise<string> {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) throw new Error('DATABASE_URL is not set')

  const url = new URL(databaseUrl)
  const database = url.pathname.slice(1)

  await mkdir(BACKUP_DIR, { recursive: true })
  const filePath = path.join(BACKUP_DIR, `${database}-${timestamp()}.sql.gz`)

  const dump = spawn(
    MYSQLDUMP_PATH,
    [
      `--host=${url.hostname}`,
      `--port=${url.port || 3306}`,
      `--user=${decodeURIComponent(url.username)}`,
      '--single-transaction',
      '--routines',
      '--triggers',
      '--no-tablespaces',
      database,
    ],
    // Pass the password via env so it never shows up in the process list.
    { env: { ...process.env, MYSQL_PWD: decodeURIComponent(url.password) } },
  )

  let stderr = ''
  dump.stderr.on('data', (chunk) => (stderr += chunk))

  const exited = new Promise<number>((resolve, reject) => {
    dump.on('error', reject)
    dump.on('close', (code) => resolve(code ?? 1))
  })
  // If mysqldump can't start, this fails before it is awaited below. Without a
  // handler here, Node would treat that as unhandled and stop the whole server.
  exited.catch(() => {})

  try {
    await pipeline(dump.stdout, createGzip(), createWriteStream(filePath))
    const code = await exited
    if (code !== 0) throw new Error(`mysqldump exited with code ${code}: ${stderr.trim()}`)
  } catch (err) {
    await rm(filePath, { force: true })
    throw err
  }

  return filePath
}

// Deletes backup files older than RETENTION_DAYS.
export async function pruneOldBackups(): Promise<void> {
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
  const files = await readdir(BACKUP_DIR).catch(() => [] as string[])

  for (const file of files) {
    if (!file.endsWith('.sql.gz')) continue
    const fullPath = path.join(BACKUP_DIR, file)
    const { mtimeMs } = await stat(fullPath)
    if (mtimeMs < cutoff) await rm(fullPath, { force: true })
  }
}

export function scheduleDbBackup() {
  if (process.env.BACKUP_ENABLED === 'false') return

  schedule(
    SCHEDULE,
    async () => {
      try {
        const file = await runDbBackup()
        await pruneOldBackups()
        logger.info(`[db-backup] Saved ${file}`)
      } catch (err) {
        logger.error('[db-backup] Failed:', err)
      }
    },
    { name: 'db-backup', noOverlap: true, timezone: process.env.BACKUP_TZ },
  )

  logger.info(`[db-backup] Scheduled with "${SCHEDULE}", keeping ${RETENTION_DAYS} days`)
}
