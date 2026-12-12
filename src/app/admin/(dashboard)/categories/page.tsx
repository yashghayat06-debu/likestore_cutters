import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import {
  CategoriesManagerClient,
  type AdminCategoryRow,
  type AdminBrandRow,
} from "@/components/admin/categories-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireAdminPage("/admin/categories");

  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        parent: { select: { id: true, name: true } },
        _count: { select: { products: true, children: true } },
      },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    }),
  ]);

  const serializedCategories: AdminCategoryRow[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    imageUrl: c.imageUrl,
    parentId: c.parentId,
    parentName: c.parent?.name ?? null,
    displayOrder: c.displayOrder,
    productCount: c._count.products,
    childCount: c._count.children,
  }));

  const serializedBrands: AdminBrandRow[] = brands.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    logoUrl: b.logoUrl,
    description: b.description,
    productCount: b._count.products,
  }));

  return (
    <CategoriesManagerClient
      initialCategories={serializedCategories}
      initialBrands={serializedBrands}
    />
  );
}
