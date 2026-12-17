import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Wrench, ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { HeroSlideshow } from "@/components/store/hero-slideshow";
import { CategoriesCarousel } from "@/components/store/categories-carousel";
import { CategoryShowcase } from "@/components/store/category-showcase";
import {
  ClienteleAndReviewsStrip,
  FeaturedBlogStrip,
  HomeFaqAndDirectory,
  ToolingSpotlights,
} from "@/components/store/homepage-extras";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { BLOG_ARTICLES } from "@/lib/blog-data";
import { HOME_FAQS } from "@/lib/faq-data";
import {
  getAllBrands,
  getCatalogProducts,
  getCategoryWithProducts,
  getMegaMenuCategories,
  getNewArrivalsProducts,
} from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import {
  buildFaqJsonLd,
  buildSeoMetadata,
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
} from "@/lib/seo";
import { getActiveHeroBanners } from "@/lib/store-settings";

interface HomePageProps {
  searchParams: Promise<{ q?: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const params = await searchParams;
  const searchQuery = params.q?.trim() ?? "";

  if (searchQuery) {
    return buildSeoMetadata({
      title: `Search "${searchQuery}" — Industrial CNC Tooling`,
      description: `Explore CNC carbide inserts, DIN6499B ER collets, BT40 holders, and metrology tools matching "${searchQuery}" at Likedesign Cutters.`,
      canonicalPath: "/",
      keywords: [searchQuery, "CNC tool search", "ISO insert SKU lookup"],
      noIndex: true,
      follow: true,
    });
  }

  return buildSeoMetadata({
    title: DEFAULT_TITLE,
    absoluteTitle: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonicalPath: "/",
  });
}

export default async function StoreHomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const searchQuery = params.q?.trim() ?? "";

  if (searchQuery) {
    const searchResults = await getCatalogProducts(searchQuery);
    return (
      <div className="bg-white">
        <section className="border-b border-[#E5E7EB] bg-[#FAF6E8]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Catalog Search Results
              </p>
              <h1 className="text-xl font-black text-[#111827]">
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
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {searchResults.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  const [
    banners,
    carbideInsertData,
    machineToolsData,
    carbideCuttersData,
    insertedCuttersData,
    newArrivals,
    brands,
    categories,
    recentReviewsRaw,
  ] = await Promise.all([
    getActiveHeroBanners(),
    getCategoryWithProducts("carbide-insert"),
    getCategoryWithProducts("machine-tools-accessories"),
    getCategoryWithProducts("carbide-cutters"),
    getCategoryWithProducts("inserted-cutters"),
    getNewArrivalsProducts(),
    getAllBrands(),
    getMegaMenuCategories(),
    prisma.review.findMany({
      take: 4,
      orderBy: { createdAt: "desc" },
      include: {
        product: { select: { title: true, slug: true } },
      },
    }),
  ]);

  const homeReviews = recentReviewsRaw.map((r) => ({
    id: r.id,
    userName: r.userName,
    rating: r.rating,
    comment: r.comment,
    productTitle: r.product.title,
    productSlug: r.product.slug,
  }));

  return (
    <div className="bg-white">
      <JsonLd data={buildFaqJsonLd(HOME_FAQS)} />

      {/* 1. Industrial Hero Slideshow */}
      <HeroSlideshow banners={banners} />

      {/* 2. Shop By Categories Circular Carousel (18 Tiles) */}
      <CategoriesCarousel />

      {/* 3. Shop By Carbide Insert Showcase */}
      {carbideInsertData && (
        <CategoryShowcase
          title="Shop By Carbide Insert"
          subtitle="ISO turning, milling, threading & grooving carbide insert boxes from Tabikut, Ceratizit & Turnmax"
          viewAllHref="/collections/carbide-insert"
          subcategories={carbideInsertData.category.children}
          products={carbideInsertData.products.slice(0, 4)}
        />
      )}

      {/* 4. Mid-Page Promo Strip */}
      <section className="mx-auto max-w-7xl px-3 sm:px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#111827] px-5 py-5 sm:px-8 text-white">
          <div className="space-y-1">
            <span className="inline-block rounded-full bg-[#FFD400] px-2.5 py-0.5 text-[10px] font-black text-[#111827]">
              PAN-INDIA B2B GST SUPPLY
            </span>
            <h2 className="text-base sm:text-xl font-black">
              Save 18% with Compliant GST Input Credit + Bulk Volume Slabs
            </h2>
            <p className="text-xs text-zinc-300">
              Free Expedited Shipping on orders above ₹ 2,000.00 · Need 10+ insert boxes?
            </p>
          </div>
          <Link
            href="/wholesale"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD400] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#111827] hover:bg-[#F2C600]"
          >
            Request Bulk Quote
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 5. Shop By Machine Tools & Accessories Showcase */}
      {machineToolsData && (
        <CategoryShowcase
          title="Shop By Machine Tools & Accessories"
          subtitle="DIN6499B AA ER collets, ER nuts, CAT40/Mazak pull studs, spanners, BT-40 holders & locking fixtures"
          viewAllHref="/collections/machine-tools-accessories"
          subcategories={machineToolsData.category.children}
          products={machineToolsData.products.slice(0, 8)}
        />
      )}

      {/* 6. Shop By Carbide Cutters Showcase */}
      {carbideCuttersData && (
        <CategoryShowcase
          title="Shop By Carbide Cutters"
          subtitle="Micro-grain solid carbide 55 HRC ballnose, 60 HRC AlTiN endmills & chipbreaker roughing cutters"
          viewAllHref="/collections/carbide-cutters"
          subcategories={carbideCuttersData.category.children}
          products={carbideCuttersData.products.slice(0, 4)}
        />
      )}

      {/* 7. Shop By Inserted Cutters & Drills Showcase */}
      {insertedCuttersData && (
        <CategoryShowcase
          title="Shop By Inserted Cutters"
          subtitle="Indexable BAP400R face & shoulder mill bodies built for VMC production lines"
          viewAllHref="/collections/inserted-cutters"
          subcategories={insertedCuttersData.category.children}
          products={insertedCuttersData.products.slice(0, 4)}
        />
      )}

      {/* 8. New Arrivals & Best Sellers Shelf */}
      <CategoryShowcase
        title="New Arrivals & Best Sellers"
        subtitle="Latest solid carbide endmills, U-drills, precision metrology, and high-demand CNC workshop tooling"
        viewAllHref="/collections/new-arrivals"
        products={newArrivals.slice(0, 8)}
      />

      {/* 9. Authorized Industrial Brands Strip */}
      <section className="border-t border-[#E5E7EB] bg-white py-8">
        <div className="mx-auto max-w-7xl px-3 sm:px-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black tracking-tight text-[#111827] sm:text-xl">
                Shop By Top Industrial Brands
              </h2>
              <p className="text-xs text-[#6B7280]">
                100% genuine sourced tooling with GST invoice
              </p>
            </div>
            <Link
              href="/brands"
              className="text-xs font-bold text-[#111827] hover:underline"
            >
              A–Z Directory →
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="flex items-center justify-center rounded-lg border border-[#E5E7EB] bg-white p-2.5 transition-all hover:border-[#FFD400] hover:shadow-xs"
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

      {/* 10. Shop-Floor Tooling Spotlights */}
      <ToolingSpotlights />

      {/* 11. Clientele & Verified Reviews */}
      <ClienteleAndReviewsStrip reviews={homeReviews} />

      {/* 12. Featured CNC Technical Blog */}
      <FeaturedBlogStrip articles={BLOG_ARTICLES} />

      {/* 13. FAQ & SEO Category Directory */}
      <HomeFaqAndDirectory categories={categories} />
    </div>
  );
}
