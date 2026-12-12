import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function verify() {
  const [
    topCategories,
    subCategories,
    brands,
    products,
    variants,
    users,
    addresses,
    orders,
    orderItems,
    coupons,
    inquiries,
    reviews,
  ] = await Promise.all([
    prisma.category.count({ where: { parentId: null } }),
    prisma.category.count({ where: { parentId: { not: null } } }),
    prisma.brand.count(),
    prisma.product.count(),
    prisma.productVariant.count(),
    prisma.user.count(),
    prisma.address.count(),
    prisma.order.count(),
    prisma.orderItem.count(),
    prisma.coupon.count(),
    prisma.wholesaleInquiry.count(),
    prisma.review.count(),
  ]);

  const counts = {
    topCategories,
    subCategories,
    totalCategories: topCategories + subCategories,
    brands,
    products,
    variants,
    users,
    addresses,
    orders,
    orderItems,
    coupons,
    inquiries,
    reviews,
  };

  console.log("Database Row Counts:", JSON.stringify(counts, null, 2));

  // Verify every product image, document PDF, category image, & brand logo exists in /public
  const allProducts = await prisma.product.findMany({
    select: { slug: true, imagesJson: true, documentsJson: true },
  });
  const allCategories = await prisma.category.findMany({
    select: { slug: true, imageUrl: true },
  });
  const allBrands = await prisma.brand.findMany({
    select: { slug: true, logoUrl: true },
  });

  const missingAssets: string[] = [];

  for (const p of allProducts) {
    const imgs = JSON.parse(p.imagesJson) as string[];
    for (const imgPath of imgs) {
      if (!imgPath.startsWith("/")) continue;
      const fullPath = path.join(process.cwd(), "public", imgPath.replace(/^\//, ""));
      if (!fs.existsSync(fullPath)) {
        missingAssets.push(`Product ${p.slug}: ${imgPath}`);
      }
    }
    const docs = JSON.parse(p.documentsJson || "[]") as Array<{ url: string }>;
    for (const doc of docs) {
      if (!doc.url?.startsWith("/")) continue;
      const fullPath = path.join(process.cwd(), "public", doc.url.replace(/^\//, ""));
      if (!fs.existsSync(fullPath)) {
        missingAssets.push(`Product PDF ${p.slug}: ${doc.url}`);
      }
    }
  }

  for (const c of allCategories) {
    const fullPath = path.join(process.cwd(), "public", c.imageUrl.replace(/^\//, ""));
    if (!fs.existsSync(fullPath)) {
      missingAssets.push(`Category ${c.slug}: ${c.imageUrl}`);
    }
  }

  for (const b of allBrands) {
    const fullPath = path.join(process.cwd(), "public", b.logoUrl.replace(/^\//, ""));
    if (!fs.existsSync(fullPath)) {
      missingAssets.push(`Brand ${b.slug}: ${b.logoUrl}`);
    }
  }

  if (missingAssets.length > 0) {
    console.error("Missing asset files:", missingAssets);
    process.exit(1);
  }

  console.log("Asset Integrity Check: All product, category, and brand images verified on disk.");
}

verify()
  .catch((err) => {
    console.error("Verification failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
