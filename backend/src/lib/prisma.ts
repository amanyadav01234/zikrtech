import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.js";

// PrismaClient is expensive to create; keep a singleton for dev.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function resolveSqliteUrl() {
  // Prisma's SQLite `DATABASE_URL` is typically `file:./dev.db`.
  const raw = process.env.DATABASE_URL ?? "file:./dev.db";
  const withoutFilePrefix = raw.startsWith("file:")
    ? raw.slice("file:".length)
    : raw;
  return path.isAbsolute(withoutFilePrefix)
    ? withoutFilePrefix
    : path.resolve(process.cwd(), withoutFilePrefix);
}

const adapter = new PrismaBetterSqlite3({
  url: resolveSqliteUrl()
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

