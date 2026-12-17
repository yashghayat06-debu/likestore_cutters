import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import {
  parseCatalogSearchParams,
  queryFacetedCatalog,
} from "@/lib/catalog-filter";
import { buildSeoMetadata } from "@/lib/seo";

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const rawSearch = await searchParams;
  const parsedQuery = parseCatalogSearchParams(rawSearch);

  return buildSeoMetadata({
    title: parsedQuery.q
      ? `Search "${parsedQuery.q}" — Industrial CNC Tooling`
      : "Search Industrial Tooling & SKU Codes",
    description:
      "Search Likedesign Cutters by SKU number, ISO insert code (11IR, 16ER, CNMG), DIN6499B ER collets, BT40 holders, HSN code, or brand.",
    canonicalPath: "/search",
    noIndex: true,
    follow: true,
    keywords: [
      parsedQuery.q || undefined,
      "CNC SKU search",
      "ISO carbide insert lookup",
      "HSN code tooling",
    ],
  });
}

export default async function SearchResultsPage({
  searchParams,
}: SearchPageProps) {
  const rawSearch = await searchParams;
  const parsedQuery = parseCatalogSearchParams(rawSearch);

  const result = await queryFacetedCatalog({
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
        <span className="font-semibold text-[#111827]">Search Catalog</span>
      </nav>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl">
              <Search className="h-5 w-5 text-[#111827]" />
              {parsedQuery.q
                ? `Search Results for "${parsedQuery.q}"`
                : "Search Industrial Tooling & SKU Codes"}
            </h1>
            <p className="mt-1 text-xs text-[#4B5563]">
              Matches across SKU numbers, ISO insert codes, DIN standards, titles,
              technical specs, brands, and HSN codes.
            </p>
          </div>
          {parsedQuery.q && (
            <Link
              href="/search"
              className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#FFD400] hover:bg-[#FFFDF2]"
            >
              Reset Query
            </Link>
          )}
        </div>

        {/* Quick ISO / SKU Search Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-semibold text-[#4B5563]">Popular SKUs:</span>
          {["11IR", "16ER", "ER32", "BT40", "DIN6499B", "CNMG", "Insize"].map(
            (term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className={`rounded-md border px-2.5 py-0.5 font-mono transition-colors ${
                  parsedQuery.q.toLowerCase() === term.toLowerCase()
                    ? "border-[#111827] bg-[#FFD400] font-bold text-[#111827]"
                    : "border-[#E5E7EB] bg-white text-[#111827] hover:border-[#FFD400]"
                }`}
              >
                {term}
              </Link>
            )
          )}
        </div>
      </div>

      <CatalogExplorer result={result} subCategoryTitle="Tool Categories" />
    </div>
  );
}
