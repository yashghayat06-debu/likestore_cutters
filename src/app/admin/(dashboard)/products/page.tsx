import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import {
  ProductsManagerClient,
  type AdminProductItem,
} from "@/components/admin/products-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireAdminPage("/admin/products");

  const [products, brands, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ createdAt: "desc" }],
      include: {
        brand: { select: { id: true, name: true, slug: true } },
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            parent: { select: { name: true } },
          },
        },
        variants: {
          orderBy: { price: "asc" },
        },
      },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.category.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
        parent: { select: { name: true } },
      },
    }),
  ]);

  const serializedProducts: AdminProductItem[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    skuPrefix: p.skuPrefix,
    description: p.description,
    vendorTag: p.vendorTag,
    hsnCode: p.hsnCode,
    gstRate: p.gstRate,
    brandId: p.brandId,
    categoryId: p.categoryId,
    specsJson: p.specsJson,
    imagesJson: p.imagesJson,
    documentsJson: p.documentsJson,
    isNewArrival: p.isNewArrival,
    isFeatured: p.isFeatured,
    brand: p.brand,
    category: p.category,
    variants: p.variants,
  }));

  return (
    <ProductsManagerClient
      initialProducts={serializedProducts}
      brands={brands}
      categories={categories}
    />
  );
}
