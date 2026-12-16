import path from 'node:path'
import { format } from 'node:util'
import winston from 'winston'
import DailyRotateFile from 'winston-daily-rotate-file'

const LOG_DIR = path.resolve(process.env.LOG_DIR || 'logs')
const RETENTION_DAYS = Number(process.env.LOG_RETENTION_DAYS) || 30

const { combine, timestamp, errors, printf } = winston.format

const line = printf(
  (info) =>
    `${info.timestamp} [${info.level.toUpperCase()}] ${info.message}${info.stack ? `\n${info.stack}` : ''}`,
)

// Writes to the console and to one file per day, e.g. logs/app-2026-01-31.log.
// Files older than RETENTION_DAYS are deleted when a new file is started.
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    line,
  ),
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
      handleRejections: true,
    }),
    new DailyRotateFile({
      dirname: LOG_DIR,
      filename: 'app-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: `${RETENTION_DAYS}d`,
      handleExceptions: true,
      handleRejections: true,
    }),
  ],
})

// Sends every console call through the logger, so it also lands in the log file.
// Winston writes to stdout directly, so this does not loop back on itself.
const logAs =
  (level: 'info' | 'warn' | 'error') =>
  (...args: unknown[]) => {
    logger.log(level, format(...args))
  }

console.log = logAs('info')
console.info = logAs('info')
console.debug = logAs('info')
console.warn = logAs('warn')
console.error = logAs('error')
