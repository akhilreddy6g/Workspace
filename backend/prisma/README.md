# Database migrations (Prisma Migrate)

All schema changes go through Prisma Migrate. `queries.sql` is gone; its schema is now
the baseline migration `migrations/0_init`. The app still talks to Postgres through `pg`.
Prisma only owns the schema and the migration history.

## Everyday workflow

1. Start the local database: `docker compose -f docker-compose.dev.yml up -d db`
   (or the whole stack without `-d db`).
2. Edit `prisma/schema.prisma`.
3. Point Prisma at the local database and create the migration
   (run from `backend/`; the `DB_*` values here override anything in `.env`):

   ```
   DB_HOST_NAME=localhost DB_PORT=5432 DB_NAME=workspace DB_UNAME=postgres DB_PW=postgres DB_SSL=false \
     npm run db:migrate -- --name add_something
   ```

   This writes `prisma/migrations/<timestamp>_add_something/migration.sql` and applies it locally.
   For things Prisma can't model (check constraints, triggers, functions), use
   `npm run db:migrate -- --name ... --create-only`, add the SQL to the generated file, then
   run `npm run db:migrate` again to apply it.
4. Run the app against the local database and check the change.
5. Commit `schema.prisma` and the new migration folder together. Backend CI applies every
   migration to an empty Postgres and fails if `schema.prisma` and the migrations disagree.
6. On merge to `main`, the `migrate` job runs `prisma migrate deploy` against production,
   and the backend is deployed only if that succeeds.

Rules:

- Never change the production schema by hand (pgAdmin, psql). Prisma would report drift.
- Never edit or delete a migration that has been deployed. Add a new one instead.
- Migrations run *before* the new backend is live, so the old code briefly runs on the new
  schema. Make changes backwards compatible: add a column first, ship code that uses it, and
  drop old columns in a later deploy.
- `migrate dev`, `migrate reset` and `db push` are blocked in `prisma.config.js` unless the
  host is `localhost`, `127.0.0.1` or `db`, so they can't touch production by accident.

## Useful commands (from `backend/`)

| Command | What it does |
| --- | --- |
| `npm run db:migrate` | Create and apply a migration locally (`prisma migrate dev`) |
| `npm run db:deploy` | Apply pending migrations (`prisma migrate deploy`), what CI runs in production |
| `npm run db:status` | Show which migrations are applied |
| `npm run db:check` | Exit code 2 if the database differs from `schema.prisma` |
| `npx prisma studio` | Browse the database |

Reset the local database completely: `docker compose -f docker-compose.dev.yml down -v`,
then bring it up again. The `migrate` service re-creates the schema.

## One-time switch-over of production (baseline)

Production already has these tables, so `0_init` must be recorded as applied there
without running it. Do this once, before merging the change that adds the `migrate` job.

1. Back up production (for example `pg_dump --schema-only` and a full dump, or a provider snapshot).
2. Check that production really matches `0_init`. Set `DATABASE_URL` to production
   (with `?sslmode=require`) and `SHADOW_DATABASE_URL` to an empty local database:

   ```
   docker compose -f docker-compose.dev.yml up -d db
   docker compose -f docker-compose.dev.yml exec db createdb -U postgres workspace_shadow
   export DATABASE_URL='postgresql://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require'
   export SHADOW_DATABASE_URL='postgresql://postgres:postgres@localhost:5432/workspace_shadow?sslmode=disable'
   npx prisma migrate diff --from-config-datasource --to-migrations prisma/migrations --exit-code
   ```

   Exit code 0 / "No difference detected" means it's safe. If it prints differences,
   production has drifted from `queries.sql`; fold those differences into `0_init`
   (or ask) before going further. Prisma ignores check constraints and triggers, so also
   compare `pg_dump --schema-only` of production with that of a fresh local database.
3. Mark the baseline as applied (writes one row to `_prisma_migrations`, changes no tables):

   ```
   npx prisma migrate resolve --applied 0_init
   npx prisma migrate status   # "Database schema is up to date!"
   ```

4. Add a `DATABASE_URL` secret (same value) to the `production` environment in GitHub.
   The database must accept connections from GitHub Actions runners.
5. Merge. From now on every backend deploy runs `prisma migrate deploy` first.
