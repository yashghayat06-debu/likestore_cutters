import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    select: { name: true },
  });
  const brandNames = brands.map((b) => b.name);

  return buildSeoMetadata({
    title: "Authorized Industrial Tooling Brands (A–Z)",
    description: `Browse ${brands.length} authorized CNC tooling and metrology manufacturers including ${brandNames.slice(0, 6).join(", ")} with genuine GST invoices at Likedesign Cutters.`,
    canonicalPath: "/brands",
    keywords: [...brandNames, "authorized CNC tool brands India", "industrial tooling directory"],
  });
}

export default async function BrandsDirectoryPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  const grouped = brands.reduce<Record<string, typeof brands>>((acc, brand) => {
    const letter = brand.name.charAt(0).toUpperCase();
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(brand);
    return acc;
  }, {});

  const letters = Object.keys(grouped).sort();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Brands (A–Z)", path: "/brands" },
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 space-y-6">
      <JsonLd data={breadcrumbJsonLd} />
      <nav className="flex items-center gap-1.5 text-xs text-[#6B7280]">
        <Link href="/" className="hover:text-[#111827]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#111827]">Brands (A–Z)</span>
      </nav>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-5 sm:p-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
          Authorized Industrial Tooling Brands (A–Z)
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
          Browse genuine CNC tooling, carbide inserts, collets, and metrology instruments across {brands.length} certified manufacturers
        </p>

        {/* Alphabet Jump Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {letters.map((letter) => (
            <a
              key={letter}
              href={`#brand-group-${letter}`}
              className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#111827] hover:border-[#FFD400] hover:bg-[#FFD400]"
            >
              {letter}
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        {letters.map((letter) => (
          <section key={letter} id={`brand-group-${letter}`} className="space-y-3">
            <h2 className="border-b border-[#E5E7EB] pb-1.5 font-mono text-lg font-extrabold text-[#111827]">
              {letter}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {grouped[letter].map((brand) => (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-4 transition-all hover:border-[#FFD400] hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="h-12 w-32 rounded border border-[#F3F4F6] bg-white p-1.5">
                        <Image
                          src={brand.logoUrl}
                          alt={brand.name}
                          width={128}
                          height={48}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="rounded bg-[#FAF6E8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#111827]">
                        {brand._count.products} SKUs
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#111827] group-hover:text-[#D97706]">
                        {brand.name}
                      </h3>
                      {brand.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#6B7280]">
                          {brand.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#111827] group-hover:text-[#D97706]">
                    Browse {brand.name} tools
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
