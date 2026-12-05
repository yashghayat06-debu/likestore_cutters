import Link from "next/link";
import { ChevronRight, Tag } from "lucide-react";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import {
  parseCatalogSearchParams,
  queryFacetedCatalog,
} from "@/lib/catalog-filter";

interface DealsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

export default async function DealsPage({ searchParams }: DealsPageProps) {
  const rawSearch = await searchParams;
  const parsedQuery = parseCatalogSearchParams(rawSearch);
  const result = await queryFacetedCatalog({
    onlyDeals: true,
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
        <span className="font-semibold text-[#111827]">Industrial Deals</span>
      </nav>

      <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-5">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#111827]">
          <Tag className="h-5 w-5 text-[#F59E0B]" />
          Direct Factory Deals &amp; Price Drops
        </h1>
        <p className="mt-1 text-xs text-[#6B7280]">
          Use code{" "}
          <span className="font-mono font-bold text-[#0F2942]">FIRST100</span>{" "}
          for ₹100 flat off your first order · Showing {result.totalCount}{" "}
          discounted tools
        </p>
      </div>

      <CatalogExplorer result={result} />
    </div>
  );
}
