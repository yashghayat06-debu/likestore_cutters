import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import { getBrandBySlug } from "@/lib/catalog";
import {
  parseCatalogSearchParams,
  queryFacetedCatalog,
} from "@/lib/catalog-filter";
import {
  buildBreadcrumbJsonLd,
  buildPaginatedMetadata,
  buildSeoMetadata,
  toAbsoluteUrl,
} from "@/lib/seo";

interface BrandPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const rawSearch = await searchParams;
  const parsedQuery = parseCatalogSearchParams(rawSearch);
  const brand = await getBrandBySlug(slug);

  if (!brand) {
    return buildSeoMetadata({
      title: "Brand Not Found",
      description: "The requested industrial tooling brand could not be found.",
      noIndex: true,
      follow: true,
    });
  }

  const { hasFilters, canonicalPath, pagination } = buildPaginatedMetadata(
    `/brands/${slug}`,
    parsedQuery
  );
  const pageSuffix =
    !hasFilters && parsedQuery.page > 1 ? ` (Page ${parsedQuery.page})` : "";

  return buildSeoMetadata({
    title: `${brand.name} CNC Tools & Industrial Tooling${pageSuffix}`,
    description: `${brand.description ?? `Genuine ${brand.name} CNC cutting tools and precision accessories.`} Order ${brand.name} tooling online in India with 18% GST tax invoices.`,
    canonicalPath,
    pagination,
    noIndex: hasFilters,
    follow: true,
    keywords: [
      brand.name,
      `${brand.name} CNC tools`,
      `${brand.name} India`,
      "18% GST invoice",
    ],
  });
}

export default async function BrandPage({
  params,
  searchParams,
}: BrandPageProps) {
  const { slug } = await params;
  const rawSearch = await searchParams;
  const brand = await getBrandBySlug(slug);

  if (!brand) {
    notFound();
  }

  const parsedQuery = parseCatalogSearchParams(rawSearch);
  const result = await queryFacetedCatalog({
    brandSlug: brand.slug,
    query: parsedQuery,
    pageSize: 12,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Brands", path: "/brands" },
    { name: brand.name, path: `/brands/${brand.slug}` },
  ]);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${brand.name} Industrial Tooling`,
    description:
      brand.description ?? `Genuine ${brand.name} industrial tooling catalog.`,
    url: toAbsoluteUrl(`/brands/${brand.slug}`),
    numberOfItems: result.totalCount,
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 space-y-6">
      <JsonLd data={[breadcrumbJsonLd, collectionJsonLd]} />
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
