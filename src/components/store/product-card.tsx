"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, SlidersHorizontal, Star, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR, safeJsonParse } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import { QuickVariantModal } from "@/components/store/quick-variant-modal";
import type { ProductCardData } from "@/types/catalog";

interface ProductCardProps {
  product: ProductCardData;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [modalOpen, setModalOpen] = useState(false);

  const images = safeJsonParse<string[]>(product.imagesJson, []);
  const primaryImage = images[0] ?? "/images/tools/er32-precision-collet.svg";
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

  const handleSingleVariantAdd = () => {
    if (!displayVariant || displayVariant.stockQty <= 0) {
      return;
    }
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

  return (
    <>
      <article className="group flex flex-col justify-between rounded-md border border-[#E5E7EB] bg-white transition-all hover:border-[#0F2942]/40 hover:shadow-md">
        <div>
          {/* Product Image (swaps to 2nd image on hover when available) */}
          <Link
            href={`/products/${product.slug}`}
            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-t-md border-b border-[#E5E7EB] bg-white p-2.5 sm:p-4"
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
                className="absolute inset-0 h-full w-full object-contain p-2.5 sm:p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            )}

            <div className="absolute left-1.5 top-1.5 sm:left-2.5 sm:top-2.5 flex flex-wrap gap-1">
              {isCompletelySoldOut ? (
                <Badge variant="soldOut" className="px-1.5 py-0.5 text-[10px] sm:px-2 sm:text-[11px]">
                  Sold out
                </Badge>
              ) : (
                product.isNewArrival && (
                  <Badge variant="newArrival" className="px-1.5 py-0.5 text-[10px] sm:px-2 sm:text-[11px]">
                    New arrival
                  </Badge>
                )
              )}
            </div>

            <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2.5 rounded border border-[#E5E7EB] bg-[#F9FAFB] px-1 sm:px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] text-[#6B7280]">
              HSN {product.hsnCode}
            </span>
          </Link>

          {/* Vendor, Clamped 2-Line Title, Star Rating, Price */}
          <div className="flex flex-col gap-1 sm:gap-1.5 p-2.5 sm:p-3.5">
            <p className="truncate text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
              {product.vendorTag}
            </p>

            <Link
              href={`/products/${product.slug}`}
              className="line-clamp-2 min-h-[2.125rem] sm:min-h-[2.5rem] text-xs sm:text-sm font-semibold leading-snug text-[#111827] transition-colors hover:text-[#0F2942]"
            >
              {product.title}
            </Link>

            {product.reviewCount > 0 && (
              <div className="flex items-center gap-1 pt-0.5">
                <div className="flex items-center text-[#F59E0B]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                        idx < Math.round(product.rating)
                          ? "fill-[#F59E0B] text-[#F59E0B]"
                          : "fill-transparent text-[#D1D5DB]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-[#111827]">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[10px] sm:text-xs text-[#6B7280]">
                  | ({product.reviewCount})
                </span>
              </div>
            )}

            <div className="mt-0.5 sm:mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="text-sm sm:text-base font-bold text-[#111827]">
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
              + {product.gstRate}% GST Invoice · {variants.length}{" "}
              {variants.length === 1 ? "option" : "options"}
            </p>
          </div>
        </div>

        {/* Contextual Action Button + View details */}
        <div className="flex flex-col gap-1.5 sm:gap-2 border-t border-[#F3F4F6] bg-[#F9FAFB]/60 p-2.5 sm:p-3.5">
          {isCompletelySoldOut ? (
            <Button type="button" disabled className="w-full h-8 px-2 text-[11px] sm:text-xs" size="sm">
              Sold out
            </Button>
          ) : isSingleVariant ? (
            <Button
              type="button"
              onClick={handleSingleVariantAdd}
              className="w-full h-8 px-2 text-[11px] sm:text-xs"
              size="sm"
            >
              <ShoppingCart className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              Add to cart
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => setModalOpen(true)}
              className="w-full h-8 px-2 text-[11px] sm:text-xs"
              size="sm"
            >
              <SlidersHorizontal className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              Choose options
            </Button>
          )}

          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1 text-[11px] sm:text-xs font-medium text-[#0F2942] hover:underline"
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
