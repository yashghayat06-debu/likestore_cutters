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
        <Link href="/" className="hover:text-[#111827]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {category.parent && (
          <>
            <Link
              href={`/categories/${category.parent.slug}`}
              className="hover:text-[#111827]"
            >
              {category.parent.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="font-semibold text-[#111827]">{category.name}</span>
      </nav>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="h-16 w-16 shrink-0 rounded-lg border border-[#E5E7EB] bg-white p-2">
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
            <p className="text-xs sm:text-sm text-[#4B5563]">
              Showing {result.totalCount}{" "}
              {result.totalCount === 1 ? "product" : "products"} in this
              department
            </p>
          </div>
        </div>
        {category.children.length > 0 && (
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
            {category.children.map((sub) => (
              <Link
                key={sub.id}
                href={`/categories/${sub.slug}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#FFD400] hover:bg-[#FFFDF2]"
              >
                <Image
                  src={sub.imageUrl}
                  alt={sub.name}
                  width={20}
                  height={20}
                  className="h-5 w-5 rounded object-contain"
                />
                <span>{sub.name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <CatalogExplorer result={result} />
    </div>
  );
}
