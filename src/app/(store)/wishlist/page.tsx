import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { WishlistClient } from "@/components/store/wishlist-client";
import { Button } from "@/components/ui/button";
import { buildSeoMetadata } from "@/lib/seo";
import type { ProductCardData } from "@/types/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildSeoMetadata({
  title: "My Saved Tooling Wishlist",
  description:
    "View and manage your saved CNC carbide inserts, ER collets, solid carbide endmills, and metrology instruments.",
  canonicalPath: "/wishlist",
  noIndex: true,
  follow: false,
  noCache: true,
});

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

  return <WishlistClient initialProducts={products} />;
}
