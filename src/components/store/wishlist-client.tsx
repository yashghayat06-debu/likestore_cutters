"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/store/wishlist-store";
import type { ProductCardData } from "@/types/catalog";

interface WishlistClientProps {
  initialProducts: ProductCardData[];
}

export function WishlistClient({ initialProducts }: WishlistClientProps) {
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const hasSynced = useWishlistStore((state) => state.hasSynced);
  const setProductIds = useWishlistStore((state) => state.setProductIds);

  useEffect(() => {
    setProductIds(initialProducts.map((p) => p.id));
  }, [initialProducts, setProductIds]);

  const visibleProducts = hasSynced
    ? initialProducts.filter((product) => wishlistIds.includes(product.id))
    : initialProducts;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#FAF6E8] p-5 sm:p-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#111827]">
            <Heart className="h-6 w-6 fill-[#DC2626] text-[#DC2626]" />
            My Saved Tooling Wishlist ({visibleProducts.length})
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

      {visibleProducts.length === 0 ? (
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
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
