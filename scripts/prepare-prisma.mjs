import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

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

function main() {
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

  const resolvedDatabaseUrl = (
    process.env.DATABASE_URL?.trim() || readDatabaseUrlFromEnvFile()
  ).toLowerCase();
  const isPostgresUrl =
    resolvedDatabaseUrl.startsWith("postgres://") ||
    resolvedDatabaseUrl.startsWith("postgresql://");
  const isVercel =
    process.env.VERCEL === "1" || process.env.VERCEL === "true";

  if (isVercel && !isPostgresUrl && !forceSqlite) {
    console.warn(
      "[prepare-prisma] WARNING: VERCEL deployment detected without a postgresql:// DATABASE_URL. Configure a PostgreSQL DATABASE_URL (Neon, Supabase, or Vercel Postgres) and AUTH_SECRET in Vercel Project Environment Variables before deploying live traffic."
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
        env: process.env,
        timeout: 30000,
      }
    );
    if (pushResult.status !== 0) {
      console.warn(
        "[prepare-prisma] Automatic prisma db push did not complete during build. Ensure your PostgreSQL schema is pushed with `npm run db:push:pg` using your direct PostgreSQL URL."
      );
    }
  }
}

main();
