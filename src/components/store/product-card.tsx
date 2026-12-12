"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  SlidersHorizontal,
  Star,
  ArrowRight,
  Heart,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEFAULT_PRODUCT_IMAGE, formatINR, safeJsonParse } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { QuickVariantModal } from "@/components/store/quick-variant-modal";
import type { ProductCardData, ProductDocument } from "@/types/catalog";

interface ProductCardProps {
  product: ProductCardData;
  viewMode?: "grid" | "list";
}

export function ProductCard({ product, viewMode = "grid" }: ProductCardProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const isAuthenticated = useCartStore((state) => state.isAuthenticated);
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const toggleWishlistLocal = useWishlistStore((state) => state.toggleLocal);
  const [modalOpen, setModalOpen] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);

  const images = safeJsonParse<string[]>(product.imagesJson, []);
  const documents = safeJsonParse<ProductDocument[]>(
    product.documentsJson ?? "[]",
    []
  );
  const primaryImage = images[0] ?? DEFAULT_PRODUCT_IMAGE;
  const secondaryImage = images[1] ?? null;

  const variants = product.variants;
  const isSingleVariant = variants.length === 1;
  const inStockVariants = variants.filter((v) => v.stockQty > 0);
  const isCompletelySoldOut = inStockVariants.length === 0;

  const displayVariant = inStockVariants[0] ?? variants[0];
  const minPrice =
    variants.length > 0 ? Math.min(...variants.map((v) => v.price)) : 0;
  const displayMrp = displayVariant?.mrp ?? minPrice;
  const hasMultiplePrices =
    variants.length > 1 && new Set(variants.map((v) => v.price)).size > 1;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    toggleWishlistLocal(product.id);
    try {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
    } catch {
      // revert silently if network fails
      toggleWishlistLocal(product.id);
    }
  };

  const handleSingleVariantAdd = () => {
    if (!displayVariant || displayVariant.stockQty <= 0) return;
    addItem(
      {
        productId: product.id,
        variantId: displayVariant.id,
        slug: product.slug,
        title: product.title,
        vendorTag: product.vendorTag,
        sku: displayVariant.sku,
        optionName: displayVariant.optionName,
        optionValue: displayVariant.optionValue,
        hsnCode: product.hsnCode,
        gstRate: product.gstRate,
        price: displayVariant.price,
        mrp: displayVariant.mrp,
        imageUrl: primaryImage,
        stockQty: displayVariant.stockQty,
      },
      1
    );
  };

  const renderActionControl = () => {
    if (isCompletelySoldOut) {
      return (
        <Button
          type="button"
          disabled
          className="w-full h-8 px-2 text-xs"
          size="sm"
        >
          Sold out
        </Button>
      );
    }
    if (isSingleVariant) {
      return (
        <Button
          type="button"
          onClick={handleSingleVariantAdd}
          className="w-full h-8 px-2 text-xs font-bold"
          size="sm"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          Add to cart
        </Button>
      );
    }
    return (
      <Button
        type="button"
        onClick={() => setModalOpen(true)}
        className="w-full h-8 px-2 text-xs font-bold"
        size="sm"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Choose options
      </Button>
    );
  };

  if (viewMode === "list") {
    return (
      <>
        <article className="group flex flex-col sm:flex-row items-stretch justify-between rounded-lg border border-[#E5E7EB] bg-white transition-all hover:border-[#FFD400] hover:shadow-md">
          <Link
            href={`/products/${product.slug}`}
            className="relative flex aspect-square sm:aspect-auto sm:w-44 shrink-0 items-center justify-center overflow-hidden rounded-t-lg sm:rounded-t-none sm:rounded-l-lg border-b sm:border-b-0 sm:border-r border-[#F3F4F6] bg-white p-4"
          >
            <Image
              src={primaryImage}
              alt={product.title}
              width={220}
              height={220}
              className="h-36 w-36 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute left-2 top-2 flex flex-wrap gap-1">
              {isCompletelySoldOut ? (
                <Badge variant="soldOut" className="px-2 py-0.5 text-[10px]">
                  Sold out
                </Badge>
              ) : (
                product.isNewArrival && (
                  <Badge variant="newArrival" className="px-2 py-0.5 text-[10px]">
                    New arrival
                  </Badge>
                )
              )}
            </div>
            <button
              type="button"
              onClick={(e) => void handleToggleWishlist(e)}
              aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#4B5563] shadow-2xs transition-colors hover:border-[#FFD400] hover:text-[#DC2626] cursor-pointer"
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  isWishlisted ? "fill-[#DC2626] text-[#DC2626]" : ""
                }`}
              />
            </button>
          </Link>

          <div className="flex flex-1 flex-col justify-between gap-2 p-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
                  {product.vendorTag}
                </p>
                <div className="flex items-center gap-1.5">
                  {documents.length > 0 && (
                    <span className="rounded border border-[#EF4444]/30 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#991B1B]">
                      PDF
                    </span>
                  )}
                  <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-1.5 py-0.5 font-mono text-[10px] text-[#6B7280]">
                    HSN {product.hsnCode}
                  </span>
                </div>
              </div>

              <Link
                href={`/products/${product.slug}`}
                className="block text-sm sm:text-base font-bold text-[#111827] hover:text-[#D97706]"
              >
                {product.title}
              </Link>

              {product.reviewCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded bg-[#FAF6E8] px-1.5 py-0.5 text-[11px] font-bold text-[#111827]">
                    <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-[#6B7280]">
                    ({product.reviewCount} reviews)
                  </span>
                </div>
              )}

              <p className="text-xs text-[#6B7280]">
                {variants.length} {variants.length === 1 ? "variant" : "variants"} ·
                {inStockVariants.length > 0
                  ? ` ${inStockVariants.length} ready for dispatch`
                  : " Currently out of stock"}{" "}
                · Incl. {product.gstRate}% GST
              </p>
            </div>
          </div>

          <div className="flex sm:w-52 shrink-0 flex-col justify-between gap-3 border-t sm:border-t-0 sm:border-l border-[#F3F4F6] bg-[#F9FAFB]/60 p-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-base font-extrabold text-[#111827]">
                  {hasMultiplePrices
                    ? `From ${formatINR(minPrice)}`
                    : formatINR(minPrice)}
                </span>
                {displayMrp > minPrice && (
                  <span className="text-xs text-[#6B7280] line-through">
                    {formatINR(displayMrp)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#6B7280]">
                SKU: {displayVariant?.sku ?? "—"}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {renderActionControl()}
              <Link
                href={`/products/${product.slug}`}
                className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#111827] hover:text-[#D97706] hover:underline"
              >
                View details
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </article>

        {!isSingleVariant && !isCompletelySoldOut && (
          <QuickVariantModal
            product={product}
            open={modalOpen}
            onOpenChange={setModalOpen}
          />
        )}
      </>
    );
  }

  return (
    <>
      <article className="group flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white transition-all hover:border-[#FFD400] hover:shadow-md">
        <div>
          {/* Product Image Container */}
          <Link
            href={`/products/${product.slug}`}
            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-t-lg border-b border-[#F3F4F6] bg-white p-3 sm:p-4"
          >
            <Image
              src={primaryImage}
              alt={product.title}
              width={320}
              height={320}
              className={`h-full w-full object-contain transition-all duration-300 ${
                secondaryImage
                  ? "group-hover:opacity-0"
                  : "group-hover:scale-105"
              }`}
            />

            {secondaryImage && (
              <Image
                src={secondaryImage}
                alt={`${product.title} alternate view`}
                width={320}
                height={320}
                className="absolute inset-0 h-full w-full object-contain p-3 sm:p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            )}

            {/* Stock / Arrival Badge */}
            <div className="absolute left-2 top-2 flex flex-wrap gap-1">
              {isCompletelySoldOut ? (
                <Badge
                  variant="soldOut"
                  className="px-2 py-0.5 text-[10px] sm:text-[11px]"
                >
                  Sold out
                </Badge>
              ) : (
                product.isNewArrival && (
                  <Badge
                    variant="newArrival"
                    className="px-2 py-0.5 text-[10px] sm:text-[11px]"
                  >
                    New arrival
                  </Badge>
                )
              )}
            </div>

            {/* Wishlist Heart Toggle */}
            <button
              type="button"
              onClick={(e) => void handleToggleWishlist(e)}
              aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#4B5563] shadow-2xs transition-colors hover:border-[#FFD400] hover:text-[#DC2626] cursor-pointer"
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  isWishlisted ? "fill-[#DC2626] text-[#DC2626]" : ""
                }`}
              />
            </button>

            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              {documents.length > 0 && (
                <span className="rounded border border-[#EF4444]/30 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#991B1B]">
                  PDF
                </span>
              )}
              <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-1.5 py-0.5 font-mono text-[9px] text-[#6B7280]">
                HSN {product.hsnCode}
              </span>
            </div>
          </Link>

          {/* Rating Pill, Vendor, Title, Price */}
          <div className="flex flex-col gap-1.5 p-3 sm:p-3.5">
            {product.reviewCount > 0 && (
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 rounded bg-[#FAF6E8] px-1.5 py-0.5 text-[11px] font-bold text-[#111827]">
                  <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[10px] sm:text-xs text-[#6B7280]">
                  | ({product.reviewCount})
                </span>
              </div>
            )}

            <p className="truncate text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
              {product.vendorTag}
            </p>

            <Link
              href={`/products/${product.slug}`}
              className="line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem] text-xs sm:text-sm font-semibold leading-snug text-[#111827] transition-colors hover:text-[#D97706]"
            >
              {product.title}
            </Link>

            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="text-sm sm:text-base font-extrabold text-[#111827]">
                {hasMultiplePrices
                  ? `From ${formatINR(minPrice)}`
                  : formatINR(minPrice)}
              </span>
              {displayMrp > minPrice && (
                <span className="text-[10px] sm:text-xs text-[#6B7280] line-through">
                  {formatINR(displayMrp)}
                </span>
              )}
            </div>
            <p className="line-clamp-1 text-[10px] sm:text-[11px] text-[#6B7280]">
              Incl. {product.gstRate}% GST · {variants.length}{" "}
              {variants.length === 1 ? "option" : "options"}
            </p>
          </div>
        </div>

        {/* Contextual Action Button + View details */}
        <div className="flex flex-col gap-2 border-t border-[#F3F4F6] bg-[#F9FAFB]/60 p-3">
          {renderActionControl()}

          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1 text-[11px] sm:text-xs font-semibold text-[#111827] hover:text-[#D97706] hover:underline"
          >
            View details
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </article>

      {!isSingleVariant && !isCompletelySoldOut && (
        <QuickVariantModal
          product={product}
          open={modalOpen}
          onOpenChange={setModalOpen}
        />
      )}
    </>
  );
}
