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

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

export default async function CollectionPage({
  params,
  searchParams,
}: CollectionPageProps) {
  const { slug } = await params;
  const rawSearch = await searchParams;
  const parsedQuery = parseCatalogSearchParams(rawSearch);

  let title = "";
  let subtitle = "";
  let imageUrl: string | null = null;
  let parentCategory: { name: string; slug: string } | null = null;
  let categoryIds: string[] | undefined;
  let onlyNewArrivals = false;
  let onlyDeals = false;

  if (slug === "all") {
    title = "Complete Industrial CNC & Tooling Catalog";
    subtitle =
      "All carbide inserts, DIN6499B ER collets, pull studs, solid carbide cutters, drills, and Insize metrology tools";
  } else if (slug === "new-arrivals") {
    title = "New Arrivals";
    subtitle =
      "Latest Tabikut inserts, Mars-Tech collets, 60 HRC carbide endmills, and CNC workshop tools";
    onlyNewArrivals = true;
  } else if (slug === "deals") {
    title = "Industrial Tooling Deals";
    subtitle =
      "Factory-direct MRP savings across carbide inserts, collets, and measuring instruments";
    onlyDeals = true;
  } else {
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
    title = category.name;
    subtitle = `Precision industrial tooling under ${category.name}`;
    imageUrl = category.imageUrl;
    parentCategory = category.parent
      ? { name: category.parent.name, slug: category.parent.slug }
      : null;
    categoryIds = [category.id, ...category.children.map((c) => c.id)];
  }

  const result = await queryFacetedCatalog({
    categoryIds,
    onlyNewArrivals,
    onlyDeals,
    query: parsedQuery,
    pageSize: 12,
  });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 space-y-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280]">
        <Link href="/" className="hover:text-[#0F2942]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/collections/all" className="hover:text-[#0F2942]">
          Collections
        </Link>
        {parentCategory && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/collections/${parentCategory.slug}`}
              className="hover:text-[#0F2942]"
            >
              {parentCategory.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#111827]">{title}</span>
      </nav>

      <div className="flex flex-wrap items-center gap-4 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-5">
        {imageUrl && (
          <div className="h-16 w-16 shrink-0 rounded-md border border-[#E5E7EB] bg-white p-2">
            <Image
              src={imageUrl}
              alt={title}
              width={64}
              height={64}
              className="h-full w-full object-contain"
            />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
            {title}
          </h1>
          <p className="mt-1 text-xs text-[#6B7280]">{subtitle}</p>
        </div>
      </div>

      <CatalogExplorer result={result} />
    </div>
  );
}
