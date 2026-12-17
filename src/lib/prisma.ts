import { PrismaClient } from "@prisma/client";

export function getDatabaseUrl(): string | undefined {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_URL_NON_POOLING,
  ];
  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

const resolvedDatabaseUrl = getDatabaseUrl();
if (!process.env.DATABASE_URL && resolvedDatabaseUrl) {
  process.env.DATABASE_URL = resolvedDatabaseUrl;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedDatabaseUrl
      ? { datasources: { db: { url: resolvedDatabaseUrl } } }
      : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;

export function isPostgresDatabase(): boolean {
  const url = (getDatabaseUrl() ?? "").trim().toLowerCase();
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
