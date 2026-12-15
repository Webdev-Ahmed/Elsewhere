import "server-only";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { Prisma, PrismaClient } from "@/generated/prisma/client";

// Prisma 7 needs a driver adapter. libSQL reads plain SQLite files locally and
// a hosted Turso database in production. Moving to PostgreSQL later means swapping this for @prisma/adapter-pg.
//
// The client is kept on globalThis so dev hot reloads don't open a new
// connection each time. A kept client is dropped if it predates the generated
// code (a model was added since), which would otherwise show up as
// "db.<model> is undefined" until the dev server was restarted.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const modelKeys = Object.keys(Prisma.ModelName).map((m) => m.charAt(0).toLowerCase() + m.slice(1));
const kept = globalForPrisma.prisma;
const keptIsCurrent = kept !== undefined && modelKeys.every((m) => m in kept);

export const db =
  (keptIsCurrent ? kept : undefined) ??
  new PrismaClient({
    adapter: new PrismaLibSql({
      url: process.env.DATABASE_URL ?? "file:./dev.db",
      // Only a hosted database (libsql://...) needs a token; a local file does not.
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    }),
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
