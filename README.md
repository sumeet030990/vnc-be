# be-vnc

Backend API for VNC, built with Express 5, TypeScript and Prisma ORM on MySQL.

## Prerequisites

- Node.js 24+ and npm
- A running MySQL server and an empty database for the app

## Getting started

```bash
# 1. Install dependencies (also generates the Prisma client)
npm install

# 2. Create your local env file and fill in the values
cp .env.example .env

# 3. Create the database tables
npm run prisma:migrate -- --name init

# 4. Seed roles, items and demo users (safe to re-run)
npm run prisma:seed

# 5. Start the dev server
npm run dev
```

The server starts on `http://localhost:4000` by default. Check it with:

```bash
curl http://localhost:4000/api/health
# {"status":"ok"}
```

## Environment variables

Set these in `.env`, which is git-ignored. Never commit real values.

| Variable         | Required | Default | Description                                                         |
| ---------------- | -------- | ------- | ------------------------------------------------------------------- |
| `PORT`           | No       | `4000`  | Port the HTTP server listens on                                     |
| `DATABASE_URL`   | Yes      | —       | MySQL connection string: `mysql://USER:PASSWORD@HOST:3306/DATABASE` |
| `JWT_SECRET`     | Yes      | —       | Secret used to sign login tokens. Use a long random string          |
| `JWT_EXPIRES_IN` | No       | `1d`    | How long a login token stays valid (e.g. `8h`, `7d`)                |
| `FRONTEND_DIR`   | No       | —       | Folder of the built UI. When set, the server also serves the UI     |
| `LOG_DIR`        | No       | `logs`  | Folder for the daily log files (`app-YYYY-MM-DD.log`)               |
| `LOG_RETENTION_DAYS` | No   | `30`    | Days to keep log files before they are deleted                      |
| `LOG_LEVEL`      | No       | `info`  | Lowest level to log: `error`, `warn`, `info` or `debug`             |

Use the `mysql://` form of `DATABASE_URL`. The Prisma CLI reads it as-is, and [src/lib/prisma.ts](src/lib/prisma.ts) converts it into the config the MariaDB driver adapter needs at runtime.

## Scripts

| Command          | Description                                                             |
| ---------------- | ----------------------------------------------------------------------- |
| `npm run dev`    | Start the dev server with nodemon; restarts when files in `src/` change |
| `npm run build`  | Compile TypeScript from `src/` into `dist/`                             |
| `npm start`      | Run the compiled build from `dist/` (run `npm run build` first)         |
| `npm run lint`   | Check the code with oxlint (`npm run lint:fix` fixes what it can)       |
| `npm run format` | Format all files with Prettier (`npm run format:check` only checks)     |

## API endpoints

All routes start with `/api`. Every route except `health` and `auth` needs an `Authorization: Bearer <token>` header; get the token from `POST /api/auth/login`.

| Route                      | Methods                       | Description                           |
| -------------------------- | ----------------------------- | ------------------------------------- |
| `/api/health`              | GET                           | Check the server is up                |
| `/api/auth/users`          | GET                           | List users shown on the login screen  |
| `/api/auth/login`          | POST                          | Log in and get a token                |
| `/api/stats`               | GET                           | Dashboard numbers                     |
| `/api/users`               | GET, POST, PUT, PATCH, DELETE | Manage users                          |
| `/api/roles`               | GET, POST, PUT, PATCH, DELETE | Manage roles                          |
| `/api/items`               | GET, POST, PUT, PATCH, DELETE | Manage items                          |
| `/api/companies`           | GET, POST, PUT, PATCH         | Manage companies                      |
| `/api/bills`               | GET, POST, PUT, PATCH, DELETE | Manage bills and their line items     |
| `/api/reports/buyers/:id`  | GET                           | Report for one buyer (by date range)  |
| `/api/reports/sellers/:id` | GET                           | Report for one seller (by date range) |

## Project structure

```
src/
  index.ts            Starts the server
  app.ts              Express app: middleware and routes
  routes/             One router per resource
  app/controllers/    Handle requests and send responses
  app/services/       Business logic
  app/repositories/   Database access through Prisma
  app/validations/    Zod schemas for request bodies, params and queries
  app/middlewares/    Auth, validation and error handling
  lib/                Shared helpers (Prisma client, JWT, passwords, errors)
  generated/prisma/   Generated Prisma client (do not edit)
prisma/
  schema.prisma       Database models
  seed.ts             Seed data
```

## Prisma commands

| Command                  | Description                                            |
| ------------------------ | ------------------------------------------------------ |
| `npx prisma format`      | Format and validate `prisma/schema.prisma`             |
| `npx prisma generate`    | Regenerate the Prisma client after editing the schema  |
| `npx prisma migrate dev` | create MigrationFiles and apply to db.                 |
| `npx prisma studio`      | Open Prisma Studio to browse and edit data             |
| `npm run prisma:seed`    | Seed the database using `prisma/seed.ts` (re-runnable) |

`npm install` runs `prisma generate` automatically via `postinstall`.

## Reset the database

This deletes all data. Only run it on your local dev database, and check that `DATABASE_URL` in `.env` points to it first.

```bash
# 1. Drop every table, then re-apply all migrations in prisma/migrations/
npx prisma migrate reset

# 2. Add the seed data back (Prisma 7 no longer seeds on reset)
npm run prisma:seed
```

If `prisma migrate dev` says the database is out of sync with your migration files (for example after a migration file was deleted or replaced), this reset fixes it.


## Deployment
- login to server
- go to directory
- take latest pull
- run "npm install" (if dependencies changed)
- run "npm run build"
- pm2 list (to get appID or appName)
- restart server using 
  - pm2 restart <appId or appName>