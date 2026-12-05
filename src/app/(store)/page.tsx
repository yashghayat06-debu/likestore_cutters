import Image from "next/image";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { HeroSlideshow } from "@/components/store/hero-slideshow";
import { CategoriesCarousel } from "@/components/store/categories-carousel";
import { CategoryShowcase } from "@/components/store/category-showcase";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import {
  getAllBrands,
  getCatalogProducts,
  getCategoryWithProducts,
  getNewArrivalsProducts,
} from "@/lib/catalog";

interface HomePageProps {
  searchParams: Promise<{ q?: string }>;
}

export const dynamic = "force-dynamic";

export default async function StoreHomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const searchQuery = params.q?.trim() ?? "";

  if (searchQuery) {
    const searchResults = await getCatalogProducts(searchQuery);
    return (
      <div className="bg-white">
        <section className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Catalog Search Results
              </p>
              <h1 className="text-xl font-bold text-[#111827]">
                Showing {searchResults.length} results for &ldquo;{searchQuery}&rdquo;
              </h1>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/">Clear Search</Link>
            </Button>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8">
          {searchResults.length === 0 ? (
            <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-10 text-center">
              <Wrench className="mx-auto mb-2 h-8 w-8 text-[#9CA3AF]" />
              <p className="text-sm font-semibold text-[#111827]">
                No tools matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Try searching by SKU prefix, ISO code (11IR, CNMG, ER32, BT40),
                or brand (Tabikut, Mars-Tech, Insize).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {searchResults.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  const [carbideInsertData, machineToolsData, newArrivals, brands] =
    await Promise.all([
      getCategoryWithProducts("carbide-insert"),
      getCategoryWithProducts("machine-tools-accessories"),
      getNewArrivalsProducts(),
      getAllBrands(),
    ]);

  return (
    <div className="bg-white">
      {/* 1. 5-Slide Industrial Hero Slideshow */}
      <HeroSlideshow />

      {/* 2. Shop By Categories Horizontal Carousel (18 Tiles) */}
      <CategoriesCarousel />

      {/* 3. Shop By Carbide Insert Showcase */}
      {carbideInsertData && (
        <CategoryShowcase
          title="Shop By Carbide Insert"
          subtitle="ISO turning, milling, threading & grooving carbide insert boxes from Tabikut, Ceratizit & Turnmax"
          viewAllHref="/categories/carbide-insert"
          subcategories={carbideInsertData.category.children}
          products={carbideInsertData.products.slice(0, 4)}
        />
      )}

      {/* 4. Shop By Machine Tools & Accessories Showcase */}
      {machineToolsData && (
        <CategoryShowcase
          title="Shop By Machine Tools & Accessories"
          subtitle="DIN6499B AA ER collets, ER nuts, CAT40/Mazak pull studs, spanners, BT-40 holders & locking fixtures"
          viewAllHref="/categories/machine-tools-accessories"
          subcategories={machineToolsData.category.children}
          products={machineToolsData.products.slice(0, 8)}
        />
      )}

      {/* 5. New Arrivals & Best Sellers Shelf */}
      <CategoryShowcase
        title="New Arrivals & Best Sellers"
        subtitle="Latest solid carbide endmills, U-drills, precision metrology, and high-demand CNC workshop tooling"
        viewAllHref="/collections/new-arrivals"
        products={newArrivals.slice(0, 8)}
      />

      {/* 6. Authorized Industrial Brands Strip */}
      <section className="border-t border-[#E5E7EB] bg-white py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-3 sm:px-4">
          <div className="mb-3.5 sm:mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-xl">
                Shop By Top Industrial Brands
              </h2>
              <p className="text-[11px] sm:text-xs text-[#6B7280]">
                100% genuine sourced tooling with GST invoice
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="flex items-center justify-center rounded-md border border-[#E5E7EB] bg-white p-2 sm:p-2.5 transition-all hover:border-[#0F2942] hover:shadow-xs"
                title={brand.description ?? brand.name}
              >
                <Image
                  src={brand.logoUrl}
                  alt={brand.name}
                  width={240}
                  height={80}
                  className="h-9 sm:h-11 w-full object-contain"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
