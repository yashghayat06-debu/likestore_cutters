import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import type { ProductCardData } from "@/types/catalog";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await getSession();

  if (!session) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF6E8] text-[#DC2626]">
          <Heart className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#111827]">
          Save CNC Tools to Your Wishlist
        </h1>
        <p className="text-sm text-[#4B5563]">
          Sign in to sync your saved carbide inserts, endmills, and metrology
          tools across devices.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild>
            <Link href="/login?redirect=/wishlist">Sign In to View Wishlist</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/collections/all">Browse Catalog</Link>
          </Button>
        </div>
      </div>
    );
  }

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          brand: { select: { name: true, slug: true } },
          category: { select: { name: true, slug: true } },
          variants: { orderBy: { price: "asc" } },
        },
      },
    },
  });

  const products: ProductCardData[] = rows.map((r) => ({
    id: r.product.id,
    slug: r.product.slug,
    skuPrefix: r.product.skuPrefix,
    title: r.product.title,
    vendorTag: r.product.vendorTag,
    hsnCode: r.product.hsnCode,
    gstRate: r.product.gstRate,
    imagesJson: r.product.imagesJson,
    documentsJson: r.product.documentsJson,
    isNewArrival: r.product.isNewArrival,
    isFeatured: r.product.isFeatured,
    rating: r.product.rating,
    reviewCount: r.product.reviewCount,
    brand: r.product.brand,
    category: r.product.category,
    variants: r.product.variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      sku: v.sku,
      optionName: v.optionName,
      optionValue: v.optionValue,
      price: v.price,
      mrp: v.mrp,
      stockQty: v.stockQty,
    })),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-5 sm:p-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#111827]">
            <Heart className="h-6 w-6 fill-[#DC2626] text-[#DC2626]" />
            My Saved Tooling Wishlist ({products.length})
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
            Quickly move tools into your cart or check real-time stock before
            issuing a purchase order.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/collections/all">
            Continue Shopping <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white px-6 py-16 text-center space-y-3">
          <p className="text-base font-bold text-[#111827]">
            Your wishlist is currently empty
          </p>
          <p className="text-xs text-[#6B7280]">
            Click the heart icon on any carbide cutter, holder, or gauge to
            bookmark it here.
          </p>
          <Button asChild>
            <Link href="/collections/all">Explore Catalog</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
