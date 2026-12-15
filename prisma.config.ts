import { defineConfig } from "prisma/config";

// The Prisma CLI (generate, migrate dev) only works against a local SQLite file.
// A hosted database (libsql://...) gets its migrations from `bun run db:migrate:remote`.
const url = process.env["DATABASE_URL"];

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: url?.startsWith("file:") ? url : "file:./dev.db" },
});
