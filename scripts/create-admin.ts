import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const adminDatabaseUrl =
  process.env.DATABASE_URL?.trim() ||
  process.env.POSTGRES_URL_NON_POOLING?.trim() ||
  process.env.POSTGRES_URL?.trim() ||
  process.env.POSTGRES_PRISMA_URL?.trim();

const prisma = new PrismaClient(
  adminDatabaseUrl ? { datasources: { db: { url: adminDatabaseUrl } } } : undefined
);

async function main() {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL ?? "").trim().toLowerCase();
  const password = (process.env.ADMIN_BOOTSTRAP_PASSWORD ?? "").trim();
  const name = (process.env.ADMIN_BOOTSTRAP_NAME ?? "Likedesign Admin").trim();
  const phone = (process.env.ADMIN_BOOTSTRAP_PHONE ?? "9811000001").replace(/\D/g, "").slice(-10);

  if (!email || !password || password.length < 10) {
    console.error(
      "Usage: Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD (min 10 chars) environment variables before running create-admin."
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      phone,
      passwordHash,
      role: "ADMIN",
      companyName: "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
      emailVerifiedAt: new Date(),
      isActive: true,
    },
    create: {
      name,
      email,
      phone,
      passwordHash,
      role: "ADMIN",
      companyName: "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
      emailVerifiedAt: new Date(),
      isActive: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "ADMIN_BOOTSTRAP",
      entityType: "User",
      entityId: admin.id,
      detailsJson: JSON.stringify({ method: "server-cli-script" }),
    },
  });

  console.log(`Admin account ready for ${admin.email} (${admin.id}).`);
}

main()
  .catch((err) => {
    console.error("Failed to provision admin:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
