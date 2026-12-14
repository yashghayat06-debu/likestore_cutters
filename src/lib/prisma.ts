import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;

export function isPostgresDatabase(): boolean {
  const url = (process.env.DATABASE_URL ?? "").trim().toLowerCase();
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export interface CaseInsensitiveContainsFilter {
  contains: string;
  mode?: "insensitive";
}

/**
 * Returns a Prisma `contains` filter that adds `mode: "insensitive"` when
 * connected to PostgreSQL (where `contains` is case-sensitive by default)
 * while omitting `mode` on SQLite.
 */
export function ciContains(value: string): CaseInsensitiveContainsFilter {
  if (isPostgresDatabase()) {
    return { contains: value, mode: "insensitive" };
  }
  return { contains: value };
}
