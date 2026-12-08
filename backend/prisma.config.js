// Prisma CLI configuration (used by `prisma migrate ...` and `prisma db ...`).
// The app itself still talks to Postgres through `pg`; Prisma only owns the schema.
import { config } from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import { defineConfig } from "prisma/config";

// Same env loading as app.js: backend/.env first, then the repo-root .env.
const backendDir = path.dirname(fileURLToPath(import.meta.url));
config({ path: [path.join(backendDir, ".env"), path.join(backendDir, "..", ".env")] });

// Use DATABASE_URL when it is set. Otherwise build it from the same DB_* variables
// that app.js already uses, so no secret has to be duplicated.
function databaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const user = encodeURIComponent(process.env.DB_UNAME || "postgres");
  const password = encodeURIComponent(process.env.DB_PW || "");
  const host = process.env.DB_HOST_NAME || "localhost";
  const port = process.env.DB_PORT || "5432";
  const database = process.env.DB_NAME || "workspace";
  const sslmode = process.env.DB_SSL === "false" ? "disable" : "require";
  return `postgresql://${user}:${password}@${host}:${port}/${database}?sslmode=${sslmode}`;
}

// Safety net: `migrate dev`, `migrate reset` and `db push` may drop data, so only allow
// them against a local database (the Docker one). Production only ever gets `migrate deploy`.
const url = databaseUrl();
const [command, subcommand] = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
const destructive =
  (command === "migrate" && (subcommand === "dev" || subcommand === "reset")) ||
  (command === "db" && subcommand === "push");
const localHosts = ["localhost", "127.0.0.1", "db"];
if (destructive && !localHosts.includes(new URL(url).hostname)) {
  throw new Error(
    `Refusing to run "prisma ${command} ${subcommand}" against ${new URL(url).hostname}. ` +
      "Point DB_HOST_NAME (or DATABASE_URL) at the local Docker database first."
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url,
    // Only needed for `prisma migrate diff --from/--to-migrations` (the drift check).
    // `prisma migrate dev` creates its own temporary shadow database when this is unset.
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL,
  },
});
