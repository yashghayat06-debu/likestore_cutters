import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import {
  parseCatalogSearchParams,
  queryFacetedCatalog,
} from "@/lib/catalog-filter";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const rawSearch = await searchParams;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      parent: true,
      children: { orderBy: { displayOrder: "asc" } },
    },
  });

  if (!category) {
    notFound();
  }

  const parsedQuery = parseCatalogSearchParams(rawSearch);
  const categoryIds = [category.id, ...category.children.map((c) => c.id)];

  const result = await queryFacetedCatalog({
    categoryIds,
    query: parsedQuery,
    pageSize: 12,
  });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 space-y-6">
      <nav className="flex items-center gap-1.5 text-xs text-[#6B7280]">
        <Link href="/" className="hover:text-[#0F2942]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {category.parent && (
          <>
            <Link
              href={`/categories/${category.parent.slug}`}
              className="hover:text-[#0F2942]"
            >
              {category.parent.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="font-semibold text-[#111827]">{category.name}</span>
      </nav>

      <div className="flex flex-wrap items-center gap-4 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-5">
        <div className="h-16 w-16 shrink-0 rounded-md border border-[#E5E7EB] bg-white p-2">
          <Image
            src={category.imageUrl}
            alt={category.name}
            width={64}
            height={64}
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
            {category.name}
          </h1>
          <p className="text-xs text-[#6B7280]">
            Showing {result.totalCount}{" "}
            {result.totalCount === 1 ? "product" : "products"} in this
            department
          </p>
        </div>
      </div>

      <CatalogExplorer result={result} />
    </div>
  );
}
