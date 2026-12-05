import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import {
  parseCatalogSearchParams,
  queryFacetedCatalog,
} from "@/lib/catalog-filter";

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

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
        <Link href="/" className="hover:text-[#0F2942]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#111827]">Search Catalog</span>
      </nav>

      <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl">
              <Search className="h-5 w-5 text-[#0F2942]" />
              {parsedQuery.q
                ? `Search Results for "${parsedQuery.q}"`
                : "Search Industrial Tooling & SKU Codes"}
            </h1>
            <p className="mt-1 text-xs text-[#6B7280]">
              Matches across SKU numbers, ISO insert codes, DIN standards, titles,
              technical specs, brands, and HSN codes.
            </p>
          </div>
          {parsedQuery.q && (
            <Link
              href="/search"
              className="rounded border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F3F4F6]"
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
                className={`rounded border px-2 py-0.5 font-mono transition-colors ${
                  parsedQuery.q.toLowerCase() === term.toLowerCase()
                    ? "border-[#0F2942] bg-[#0F2942] text-white"
                    : "border-[#E5E7EB] bg-white text-[#111827] hover:border-[#0F2942]"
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
