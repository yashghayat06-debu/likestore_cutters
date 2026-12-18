import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { migrateLegacySiteContentSetting } from "../src/lib/store-address.mjs";

const rootDir = process.cwd();
const sqliteSchemaPath = path.join(rootDir, "prisma", "schema.prisma");
const postgresSchemaPath = path.join(rootDir, "prisma", "schema.postgres.prisma");
const generatedSchemaPath = path.join(
  rootDir,
  "node_modules",
  ".prisma",
  "client",
  "schema.prisma"
);
const generatedClientIndexPath = path.join(
  rootDir,
  "node_modules",
  ".prisma",
  "client",
  "index.js"
);
const prismaCliPath = path.join(rootDir, "node_modules", "prisma", "build", "index.js");
const tsxCliPath = path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs");

function readDatabaseUrlFromEnvFile() {
  const envPath = path.join(rootDir, ".env");
  if (!fs.existsSync(envPath)) return "";

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = /^DATABASE_URL\s*=\s*(.+)$/.exec(line);
    if (!match) continue;
    let value = match[1].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    return value.trim();
  }
  return "";
}

function isPostgresConnectionString(value) {
  const lower = (value ?? "").trim().toLowerCase();
  return lower.startsWith("postgres://") || lower.startsWith("postgresql://");
}

function collectPostgresCandidates() {
  const rawList = [
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    readDatabaseUrlFromEnvFile(),
  ];
  const seen = new Set();
  const candidates = [];
  for (const raw of rawList) {
    const trimmed = raw?.trim();
    if (!trimmed || !isPostgresConnectionString(trimmed)) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    candidates.push(trimmed);
  }
  return candidates;
}

function buildPostgresSchema(sqliteSchema) {
  let replaced = sqliteSchema.replace(
    /(datasource\s+db\s*\{[\s\S]*?provider\s*=\s*")sqlite(")/,
    "$1postgresql$2"
  );
  if (replaced === sqliteSchema) {
    throw new Error(
      'Unable to derive PostgreSQL schema from prisma/schema.prisma (expected provider = "sqlite").'
    );
  }
  if (!/binaryTargets\s*=/.test(replaced)) {
    replaced = replaced.replace(
      /(generator\s+client\s*\{[\s\S]*?provider\s*=\s*"prisma-client-js")(\s*\})/,
      '$1\n  binaryTargets = ["native", "rhel-openssl-3.0.x"]$2'
    );
  }
  return replaced;
}

async function seedIfEmpty(databaseUrl) {
  if (!fs.existsSync(tsxCliPath)) {
    console.warn("[prepare-prisma] tsx CLI not found; skipping automatic seed check.");
    return;
  }

  const require = createRequire(import.meta.url);
  const { PrismaClient } = require("@prisma/client");
  const prisma = new PrismaClient({
    datasources: { db: { url: databaseUrl } },
  });

  try {
    const categoryCount = await prisma.category.count();
    if (categoryCount > 0) {
      const migrated = await migrateLegacySiteContentSetting(prisma);
      if (migrated) {
        console.log("[prepare-prisma] Migrated legacy site_content address to Pune address.");
      }
      console.log(
        `[prepare-prisma] PostgreSQL catalog already populated (${categoryCount} categories); skipping seed.`
      );
      return;
    }
  } finally {
    await prisma.$disconnect();
  }

  console.log("[prepare-prisma] Empty PostgreSQL database detected; running initial prisma/seed.ts...");
  const seedResult = spawnSync(
    process.execPath,
    [tsxCliPath, path.join(rootDir, "prisma", "seed.ts")],
    {
      cwd: rootDir,
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: databaseUrl },
      timeout: 60000,
    }
  );

  if (seedResult.status !== 0) {
    console.warn(
      "[prepare-prisma] Automatic initial seed did not complete. You can run `npm run db:seed` against your PostgreSQL URL."
    );
  }
}

async function main() {
  if (!fs.existsSync(sqliteSchemaPath)) {
    throw new Error(`Missing Prisma schema at ${sqliteSchemaPath}`);
  }

  const sqliteSchema = fs.readFileSync(sqliteSchemaPath, "utf8");
  const postgresSchema = buildPostgresSchema(sqliteSchema);

  const existingPgSchema = fs.existsSync(postgresSchemaPath)
    ? fs.readFileSync(postgresSchemaPath, "utf8")
    : "";
  if (existingPgSchema !== postgresSchema) {
    fs.writeFileSync(postgresSchemaPath, postgresSchema, "utf8");
  }

  const args = new Set(process.argv.slice(2));
  const forcePostgres = args.has("--postgres");
  const forceSqlite = args.has("--sqlite");
  const forceGenerate = args.has("--force");
  const pushOnVercel = args.has("--push-on-vercel");

  const postgresCandidates = collectPostgresCandidates();
  const isPostgresUrl = postgresCandidates.length > 0;
  const isVercel =
    process.env.VERCEL === "1" || process.env.VERCEL === "true";

  if (isVercel && !isPostgresUrl && !forceSqlite) {
    console.warn(
      "[prepare-prisma] WARNING: VERCEL deployment detected without a postgresql:// DATABASE_URL or POSTGRES_* URL. Configure PostgreSQL and AUTH_SECRET in Vercel Project Environment Variables before deploying live traffic."
    );
  }

  const usePostgres =
    !forceSqlite && (forcePostgres || isPostgresUrl || isVercel);
  const targetSchemaPath = usePostgres ? postgresSchemaPath : sqliteSchemaPath;
  const targetSchemaContent = usePostgres ? postgresSchema : sqliteSchema;
  const targetLabel = usePostgres ? "postgresql" : "sqlite";

  const shouldRunGenerate =
    forceGenerate ||
    !fs.existsSync(generatedSchemaPath) ||
    !fs.existsSync(generatedClientIndexPath) ||
    fs.readFileSync(generatedSchemaPath, "utf8") !== targetSchemaContent;

  if (!fs.existsSync(prismaCliPath)) {
    console.warn(
      "[prepare-prisma] Prisma CLI not found in node_modules; skipping generate."
    );
    return;
  }

  if (shouldRunGenerate) {
    console.log(
      `[prepare-prisma] Generating @prisma/client for ${targetLabel} (${path.relative(rootDir, targetSchemaPath)})...`
    );

    const result = spawnSync(
      process.execPath,
      [prismaCliPath, "generate", "--schema", targetSchemaPath],
      {
        cwd: rootDir,
        stdio: "inherit",
        env: process.env,
      }
    );

    if (result.status !== 0) {
      if (process.platform === "win32") {
        console.error(
          "[prepare-prisma] If Prisma failed with EPERM on query_engine-windows.dll.node, stop any running `next dev` / Node processes locking the engine DLL and retry."
        );
      }
      process.exit(result.status ?? 1);
    }
  } else {
    console.log(
      `[prepare-prisma] @prisma/client already matches ${targetLabel} schema.`
    );
  }

  if (
    pushOnVercel &&
    isVercel &&
    usePostgres &&
    isPostgresUrl &&
    process.env.SKIP_PRISMA_DB_PUSH !== "1"
  ) {
    console.log(
      "[prepare-prisma] Syncing PostgreSQL schema for Vercel deployment (prisma db push --skip-generate)..."
    );
    let workingPushUrl = null;
    for (const candidateUrl of postgresCandidates) {
      const pushResult = spawnSync(
        process.execPath,
        [
          prismaCliPath,
          "db",
          "push",
          "--schema",
          postgresSchemaPath,
          "--skip-generate",
        ],
        {
          cwd: rootDir,
          stdio: "inherit",
          env: { ...process.env, DATABASE_URL: candidateUrl },
          timeout: 30000,
        }
      );
      if (pushResult.status === 0) {
        workingPushUrl = candidateUrl;
        break;
      }
    }

    if (!workingPushUrl) {
      console.warn(
        "[prepare-prisma] Automatic prisma db push did not complete during build. Ensure your PostgreSQL schema is pushed with `npm run db:push:pg` using your direct PostgreSQL URL."
      );
    } else {
      await seedIfEmpty(workingPushUrl).catch((err) => {
        console.warn("[prepare-prisma] Auto-seed check skipped:", err?.message ?? err);
      });
    }
  }
}

await main();
