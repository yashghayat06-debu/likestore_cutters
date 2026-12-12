import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { ImportHubClient } from "@/components/admin/import-hub-client";

export const dynamic = "force-dynamic";

export default async function AdminImportPage() {
  await requireAdminPage("/admin/import");

  const [brands, categories] = await Promise.all([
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
        parent: { select: { name: true } },
      },
    }),
  ]);

  return <ImportHubClient brands={brands} categories={categories} />;
}
