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

interface BrandPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

export default async function BrandPage({
  params,
  searchParams,
}: BrandPageProps) {
  const { slug } = await params;
  const rawSearch = await searchParams;
  const brand = await prisma.brand.findUnique({ where: { slug } });

  if (!brand) {
    notFound();
  }

  const parsedQuery = parseCatalogSearchParams(rawSearch);
  const result = await queryFacetedCatalog({
    brandSlug: brand.slug,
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
        <Link href="/brands" className="hover:text-[#111827]">
          Brands
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#111827]">{brand.name}</span>
      </nav>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-5 sm:p-6">
        <div className="h-14 w-36 shrink-0 rounded-md border border-[#E5E7EB] bg-white p-2">
          <Image
            src={brand.logoUrl}
            alt={brand.name}
            width={144}
            height={48}
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
            {brand.name} Industrial Tooling
          </h1>
          {brand.description && (
            <p className="mt-1 text-xs text-[#4B5563]">{brand.description}</p>
          )}
        </div>
      </div>

      <CatalogExplorer
        result={result}
        hideBrandFilter
        subCategoryTitle="Categories"
      />
    </div>
  );
}
