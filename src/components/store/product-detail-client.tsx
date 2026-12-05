"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Zap,
  Minus,
  Plus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Truck,
  FileCheck2,
  RotateCcw,
  ShieldCheck,
  Star,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { calculateShipping, formatINR } from "@/lib/format";
import { pincodeSchema } from "@/lib/validators";
import { useCartStore } from "@/store/cart-store";
import type { ProductVariantSummary } from "@/types/catalog";

interface ProductDetailClientProps {
  productId: string;
  slug: string;
  title: string;
  description: string;
  brandName: string;
  brandSlug: string;
  vendorTag: string;
  hsnCode: string;
  gstRate: number;
  imageUrl: string;
  isNewArrival: boolean;
  rating: number;
  reviewCount: number;
  variants: ProductVariantSummary[];
}

export function ProductDetailClient({
  productId,
  slug,
  title,
  description,
  brandName,
  brandSlug,
  vendorTag,
  hsnCode,
  gstRate,
  imageUrl,
  isNewArrival,
  rating,
  reviewCount,
  variants,
}: ProductDetailClientProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const closeDrawer = useCartStore((state) => state.closeDrawer);

  const defaultVariant =
    variants.find((v) => v.stockQty > 0) ?? variants[0];
  const [selectedId, setSelectedId] = useState<string>(defaultVariant?.id ?? "");
  const [quantity, setQuantity] = useState<number>(1);

  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<{
    valid: boolean;
    message: string;
    eta?: string;
  } | null>(null);

  const selectedVariant =
    variants.find((v) => v.id === selectedId) ?? defaultVariant;

  const isOutOfStock = !selectedVariant || selectedVariant.stockQty <= 0;
  const isLowStock =
    Boolean(selectedVariant) &&
    selectedVariant.stockQty > 0 &&
    selectedVariant.stockQty <= 15;

  const price = selectedVariant?.price ?? 0;
  const mrp = selectedVariant?.mrp ?? price;
  const savingsPercent =
    mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const shippingQuote = calculateShipping(price * quantity);

  const buildCartPayload = () => {
    if (!selectedVariant) return null;
    return {
      productId,
      variantId: selectedVariant.id,
      slug,
      title,
      vendorTag,
      sku: selectedVariant.sku,
      optionName: selectedVariant.optionName,
      optionValue: selectedVariant.optionValue,
      hsnCode,
      gstRate,
      price: selectedVariant.price,
      mrp: selectedVariant.mrp,
      imageUrl,
      stockQty: selectedVariant.stockQty,
    };
  };

  const handleAddToCart = () => {
    const payload = buildCartPayload();
    if (!payload || isOutOfStock) return;
    addItem(payload, quantity);
  };

  const handleBuyItNow = () => {
    const payload = buildCartPayload();
    if (!payload || isOutOfStock) return;
    addItem(payload, quantity);
    closeDrawer();
    router.push("/checkout");
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = pincodeSchema.safeParse(pincode);
    if (!parsed.success) {
      setPincodeResult({
        valid: false,
        message: "Enter a valid 6-digit Indian PIN code (e.g. 110020 or 411026).",
      });
      return;
    }
    const firstDigit = parsed.data.charAt(0);
    const isMetroFast = ["1", "2", "4", "5", "6"].includes(firstDigit);
    const eta = isMetroFast ? "3–5 business days" : "5–8 business days";
    setPincodeResult({
      valid: true,
      eta,
      message: `Deliverable to ${parsed.data} in ${eta} via BlueDart / Delhivery.`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Brand, Vendor, SKU & HSN */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={`/brands/${brandSlug}`}
            className="font-bold uppercase tracking-wider text-[#0F2942] hover:underline"
          >
            {brandName}
          </Link>
          <span className="text-[#9CA3AF]">|</span>
          <span className="font-semibold text-[#4B5563]">{vendorTag}</span>
          {isNewArrival && <Badge variant="newArrival">New arrival</Badge>}
        </div>

        <h1 className="text-xl font-extrabold tracking-tight text-[#111827] sm:text-2xl">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 font-mono font-semibold text-[#111827]">
            SKU: {selectedVariant?.sku}
          </span>
          <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 font-mono text-[#4B5563]">
            HSN: {hsnCode}
          </span>
          {reviewCount > 0 && (
            <a
              href="#reviews"
              className="inline-flex items-center gap-1.5 font-medium text-[#111827] hover:text-[#0F2942] hover:underline"
            >
              <span className="flex items-center text-[#F59E0B]">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-3.5 w-3.5 ${
                      idx < Math.round(rating)
                        ? "fill-[#F59E0B] text-[#F59E0B]"
                        : "fill-transparent text-[#D1D5DB]"
                    }`}
                  />
                ))}
              </span>
              <span>{rating.toFixed(1)}</span>
              <span className="text-[#6B7280]">| ({reviewCount} reviews)</span>
            </a>
          )}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[#4B5563]">{description}</p>

      {/* Price & GST Box */}
      <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-1.5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="text-2xl font-extrabold text-[#111827]">
            {formatINR(price)}
          </span>
          {mrp > price && (
            <>
              <span className="text-sm text-[#6B7280] line-through">
                {formatINR(mrp)}
              </span>
              <span className="rounded bg-[#ECFDF5] px-2 py-0.5 text-xs font-bold text-[#065F46]">
                Save {savingsPercent}%
              </span>
            </>
          )}
        </div>
        <p className="text-xs font-medium text-[#374151]">
          Inclusive of all taxes (GST Invoice available — Save up to {gstRate}%
          on B2B purchases)
        </p>
      </div>

      {/* Real-time Stock Status */}
      <div>
        {isOutOfStock ? (
          <div className="inline-flex items-center gap-2 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3 py-1.5 text-xs font-bold text-[#991B1B]">
            <XCircle className="h-4 w-4" />
            Sold Out — Currently unavailable for this option
          </div>
        ) : isLowStock ? (
          <div className="inline-flex items-center gap-2 rounded-md border border-[#F59E0B]/40 bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold text-[#92400E]">
            <AlertTriangle className="h-4 w-4" />
            Only {selectedVariant.stockQty} left — order soon
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-md border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-[#065F46]">
            <CheckCircle2 className="h-4 w-4" />
            In Stock — Ships in 1–2 business days ({selectedVariant.stockQty}{" "}
            ready)
          </div>
        )}
      </div>

      {/* Variant Selector Matrix */}
      {variants.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#374151]">
            {selectedVariant?.optionName ?? "Option"}:{" "}
            <span className="font-mono text-[#0F2942]">
              {selectedVariant?.optionValue}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const active = variant.id === selectedVariant?.id;
              const soldOut = variant.stockQty <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={soldOut}
                  onClick={() => {
                    if (soldOut) return;
                    setSelectedId(variant.id);
                    setQuantity(1);
                  }}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-all ${
                    soldOut
                      ? "border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF] line-through opacity-60 cursor-not-allowed"
                      : active
                        ? "border-[#0F2942] bg-[#0F2942] text-white shadow-xs cursor-pointer"
                        : "border-[#E5E7EB] bg-white text-[#111827] hover:border-[#0F2942] cursor-pointer"
                  }`}
                >
                  {variant.optionValue}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity Stepper + Add to Cart + Buy It Now */}
      <div className="space-y-2.5 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 items-center rounded-md border border-[#E5E7EB] bg-white">
            <button
              type="button"
              disabled={isOutOfStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 text-[#4B5563] hover:text-[#111827] disabled:opacity-40 cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-bold text-[#111827]">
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
              className="px-3 text-[#4B5563] hover:text-[#111827] disabled:opacity-40 cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <Button
            type="button"
            size="lg"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="flex-1"
          >
            <ShoppingCart className="h-4 w-4" />
            {isOutOfStock ? "Sold Out" : "Add to cart"}
          </Button>
        </div>

        <Button
          type="button"
          size="lg"
          disabled={isOutOfStock}
          onClick={handleBuyItNow}
          className="w-full bg-[#F59E0B] text-[#111827] font-bold hover:bg-[#D97706]"
        >
          <Zap className="h-4 w-4" />
          Buy it now
        </Button>
      </div>

      {/* Delivery & Pincode Checker */}
      <div className="rounded-md border border-[#E5E7EB] bg-white p-4 space-y-2.5">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[#111827]">
          <MapPin className="h-4 w-4 text-[#0F2942]" />
          Check Delivery &amp; Shipping Tier
        </p>

        <form onSubmit={handleCheckPincode} className="flex gap-2">
          <Input
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            maxLength={6}
            placeholder="Enter 6-digit Indian PIN code (e.g. 110020)"
            className="h-9 text-xs"
          />
          <Button type="submit" variant="outline" size="sm" className="h-9 px-4">
            Check
          </Button>
        </form>

        {pincodeResult && (
          <p
            className={`text-xs font-medium ${
              pincodeResult.valid ? "text-[#065F46]" : "text-[#991B1B]"
            }`}
          >
            {pincodeResult.message}
          </p>
        )}

        <p className="flex items-center gap-1.5 text-[11px] text-[#4B5563]">
          <Truck className="h-3.5 w-3.5 text-[#0F2942] shrink-0" />
          Current selection ({formatINR(price * quantity)}):{" "}
          <strong>
            {shippingQuote.fee === 0
              ? "Free Expedited Shipping (above ₹2,000)"
              : `${shippingQuote.label} (${formatINR(shippingQuote.fee)})`}
          </strong>
          . Free shipping above ₹ 2,000.00.
        </p>
      </div>

      {/* Compact Trust Badges */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-1">
        <div className="flex flex-col items-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-2 sm:p-2.5 text-center">
          <FileCheck2 className="mb-1 h-4 w-4 text-[#0F2942]" />
          <span className="text-[10px] sm:text-[11px] font-semibold text-[#111827]">
            GST Input Credit
          </span>
        </div>
        <div className="flex flex-col items-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-2 sm:p-2.5 text-center">
          <RotateCcw className="mb-1 h-4 w-4 text-[#0F2942]" />
          <span className="text-[10px] sm:text-[11px] font-semibold text-[#111827]">
            7-Day Return
          </span>
        </div>
        <div className="flex flex-col items-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-2 sm:p-2.5 text-center">
          <ShieldCheck className="mb-1 h-4 w-4 text-[#0F2942]" />
          <span className="text-[10px] sm:text-[11px] font-semibold text-[#111827]">
            Insured Shipping
          </span>
        </div>
      </div>
    </div>
  );
}
