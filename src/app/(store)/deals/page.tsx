import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Tag } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/format";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import {
  parseCatalogSearchParams,
  queryFacetedCatalog,
} from "@/lib/catalog-filter";
import {
  buildBreadcrumbJsonLd,
  buildPaginatedMetadata,
  buildSeoMetadata,
} from "@/lib/seo";

interface DealsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: DealsPageProps): Promise<Metadata> {
  const rawSearch = await searchParams;
  const parsedQuery = parseCatalogSearchParams(rawSearch);
  const { hasFilters, canonicalPath, pagination } = buildPaginatedMetadata(
    "/deals",
    parsedQuery
  );
  const pageSuffix =
    !hasFilters && parsedQuery.page > 1 ? ` (Page ${parsedQuery.page})` : "";

  return buildSeoMetadata({
    title: `Direct Factory CNC Tooling Deals & Discounts${pageSuffix}`,
    description:
      "Save on CNC carbide inserts, DIN6499B ER collets, solid carbide endmills, and Insize metrology tools. Use FIRST100 on your first order with 18% GST invoicing.",
    canonicalPath,
    pagination,
    noIndex: hasFilters,
    follow: true,
    keywords: [
      "CNC tooling deals",
      "carbide insert offers India",
      "FIRST100 discount",
      "industrial tool price drops",
    ],
  });
}

export default async function DealsPage({ searchParams }: DealsPageProps) {
  const rawSearch = await searchParams;
  const parsedQuery = parseCatalogSearchParams(rawSearch);
  const [result, firstCoupon] = await Promise.all([
    queryFacetedCatalog({
      onlyDeals: true,
      query: parsedQuery,
      pageSize: 12,
    }),
    prisma.coupon.findUnique({ where: { code: "FIRST100" } }),
  ]);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Industrial Deals", path: "/deals" },
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 space-y-6">
      <JsonLd data={breadcrumbJsonLd} />
      <nav className="flex items-center gap-1.5 text-xs text-[#6B7280]">
        <Link href="/" className="hover:text-[#111827]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#111827]">Industrial Deals</span>
      </nav>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-5 sm:p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#111827]">
          <Tag className="h-5 w-5 text-[#D97706]" />
          Direct Factory Deals &amp; Price Drops
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
          {firstCoupon?.isActive ? (
            <>
              Use code{" "}
              <span className="rounded bg-[#FFD400] px-1.5 py-0.5 font-mono font-bold text-[#111827]">
                {firstCoupon.code}
              </span>{" "}
              for {formatINR(firstCoupon.value)} flat off your first order (min.{" "}
              {formatINR(firstCoupon.minOrderValue)}) ·{" "}
            </>
          ) : null}
          Showing {result.totalCount} discounted tools
        </p>
      </div>

      <CatalogExplorer result={result} />
    </div>
  );
}
