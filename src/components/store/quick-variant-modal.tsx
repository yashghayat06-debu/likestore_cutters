"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Minus, Plus, Star, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEFAULT_PRODUCT_IMAGE, formatINR, safeJsonParse } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import type { ProductCardData } from "@/types/catalog";

interface QuickVariantModalProps {
  product: ProductCardData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickVariantModal({
  product,
  open,
  onOpenChange,
}: QuickVariantModalProps) {
  const addItem = useCartStore((state) => state.addItem);
  const images = safeJsonParse<string[]>(product.imagesJson, []);
  const primaryImage = images[0] ?? DEFAULT_PRODUCT_IMAGE;

  const initialVariant =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariant?.id ?? ""
  );
  const [quantity, setQuantity] = useState<number>(1);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? initialVariant;

  const isOutOfStock = !selectedVariant || selectedVariant.stockQty <= 0;

  const handleAdd = () => {
    if (!selectedVariant || isOutOfStock) return;
    addItem(
      {
        productId: product.id,
        variantId: selectedVariant.id,
        slug: product.slug,
        title: product.title,
        vendorTag: product.vendorTag,
        sku: selectedVariant.sku,
        optionName: selectedVariant.optionName,
        optionValue: selectedVariant.optionValue,
        hsnCode: product.hsnCode,
        gstRate: product.gstRate,
        price: selectedVariant.price,
        mrp: selectedVariant.mrp,
        imageUrl: primaryImage,
        stockQty: selectedVariant.stockQty,
      },
      quantity
    );
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="pr-8 text-sm sm:text-base">
            Quick Select Options
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3.5 sm:gap-5 p-3.5 sm:p-5 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <div className="relative flex aspect-[4/3] max-h-44 sm:max-h-none sm:aspect-square items-center justify-center rounded-md border border-[#E5E7EB] bg-white p-2.5 sm:p-3">
              <Image
                src={primaryImage}
                alt={product.title}
                width={220}
                height={220}
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <div className="space-y-3 sm:col-span-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#4B5563]">
                {product.vendorTag}
              </p>
              <h3 className="text-sm font-bold leading-snug text-[#111827]">
                {product.title}
              </h3>

              {product.reviewCount > 0 && (
                <div className="mt-1 flex items-center gap-1 text-xs">
                  <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span className="font-semibold">{product.rating.toFixed(1)}</span>
                  <span className="text-[#6B7280]">| ({product.reviewCount})</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-extrabold text-[#111827]">
                {formatINR(selectedVariant?.price ?? 0)}
              </span>
              {selectedVariant && selectedVariant.mrp > selectedVariant.price && (
                <span className="text-xs text-[#6B7280] line-through">
                  {formatINR(selectedVariant.mrp)}
                </span>
              )}
              {isOutOfStock ? (
                <Badge variant="soldOut">Sold out</Badge>
              ) : (
                <Badge variant="inStock">
                  In stock ({selectedVariant.stockQty})
                </Badge>
              )}
            </div>

            <p className="font-mono text-[11px] text-[#4B5563]">
              SKU: {selectedVariant?.sku} · HSN: {product.hsnCode} (+{product.gstRate}% GST)
            </p>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#374151]">
                {selectedVariant?.optionName ?? "Option"}:
              </p>
              <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  const soldOut = variant.stockQty <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-[#111827] bg-[#FFD400] text-[#111827]"
                          : soldOut
                            ? "border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF] line-through"
                            : "border-[#E5E7EB] bg-white text-[#111827] hover:border-[#111827]"
                      }`}
                    >
                      {variant.optionValue}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <div className="flex h-9 items-center rounded-md border border-[#E5E7EB]">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-2.5 text-[#4B5563] hover:text-[#111827] disabled:opacity-40 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={
                    isOutOfStock || quantity >= (selectedVariant?.stockQty ?? 1)
                  }
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(q + 1, selectedVariant?.stockQty ?? 1)
                    )
                  }
                  className="px-2.5 text-[#4B5563] hover:text-[#111827] disabled:opacity-40 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <Button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className="flex-1 font-bold"
              >
                <ShoppingCart className="h-4 w-4" />
                {isOutOfStock ? "Sold out" : "Add to cart"}
              </Button>
            </div>

            <Link
              href={`/products/${product.slug}`}
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] hover:underline"
            >
              View full product specifications
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
