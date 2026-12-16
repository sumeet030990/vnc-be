import { NextFunction, Request, Response } from 'express'
import { logger } from '../../lib/logger'

// Logs one line per API request. Bodies, headers and query strings are left out
// on purpose, so passwords and tokens never reach the log files.
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now()
  const url = req.originalUrl.split('?')[0]

  res.on('finish', () => {
    const level =
      res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'
    logger.log(
      level,
      `${req.method} ${url} ${res.statusCode} ${Date.now() - start}ms`,
    )
  })

  next()
}
