// Applies the SQL files in prisma/migrations to the database named by DATABASE_URL
// (and DATABASE_AUTH_TOKEN for a hosted one), skipping any already applied.
// Both can come from the terminal or from .env / .env.local.
// `prisma migrate` can't talk to a hosted libSQL database, so this does it directly.
//
//   DATABASE_URL=libsql://... DATABASE_AUTH_TOKEN=... bun run db:migrate:remote
import { createClient } from "@libsql/client";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Node doesn't read .env files by itself, so read them here. Values already set
// in the terminal win over the files.
for (const file of [".env.local", ".env"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || m[1] in process.env) continue;
    process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL (and DATABASE_AUTH_TOKEN for a hosted database).");
  process.exit(1);
}

const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
const dir = join(process.cwd(), "prisma", "migrations");

await db.execute(
  "CREATE TABLE IF NOT EXISTS _applied_migrations (name TEXT NOT NULL PRIMARY KEY, appliedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
);
const done = new Set((await db.execute("SELECT name FROM _applied_migrations")).rows.map((r) => String(r.name)));

const names = readdirSync(dir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^\d/.test(d.name))
  .map((d) => d.name)
  .sort();

let applied = 0;
for (const name of names) {
  if (done.has(name)) continue;
  const sql = readFileSync(join(dir, name, "migration.sql"), "utf8");
  // One batch per migration: it applies fully or not at all.
  await db.batch(
    [...sql.split(/;\s*\n/).map((s) => s.trim()).filter((s) => s.replace(/--.*$/gm, "").trim()), 
     { sql: "INSERT INTO _applied_migrations (name) VALUES (?)", args: [name] }],
    "write",
  );
  console.log("applied", name);
  applied++;
}
console.log(applied ? `Done: ${applied} migration(s) applied.` : "Already up to date.");
