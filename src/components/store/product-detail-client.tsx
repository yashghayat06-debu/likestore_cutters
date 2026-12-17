"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BellRing,
  Check,
  CheckCircle2,
  Download,
  FileCheck2,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Truck,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { calculateShipping, formatINR } from "@/lib/format";
import { DEFAULT_SHIPPING_CONFIG, type ShippingConfig } from "@/lib/gst";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import type { ProductDocument } from "@/types/catalog";

export interface PdpVariantItem {
  id: string;
  sku: string;
  optionName: string;
  optionValue: string;
  price: number;
  mrp: number | null;
  stockQty: number;
}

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
  variants: PdpVariantItem[];
  documents?: ProductDocument[];
  shippingConfig?: ShippingConfig;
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
  documents = [],
  shippingConfig = DEFAULT_SHIPPING_CONFIG,
}: ProductDetailClientProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const isAuthenticated = useCartStore((state) => state.isAuthenticated);
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const toggleWishlistLocal = useWishlistStore((state) => state.toggleLocal);

  const initialVariant = variants.find((v) => v.stockQty > 0) ?? variants[0];
  const [selectedId, setSelectedId] = useState(initialVariant?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [deliveryResult, setDeliveryResult] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Restock notification state
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyLoading, setNotifyLoading] = useState(false);
  const [notifyMsg, setNotifyMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const selectedVariant =
    variants.find((v) => v.id === selectedId) ?? variants[0];
  const isSoldOut = !selectedVariant || selectedVariant.stockQty <= 0;
  const maxStock = selectedVariant?.stockQty ?? 0;
  const price = selectedVariant?.price ?? 0;
  const mrp = selectedVariant?.mrp ?? price;
  const discountPct =
    mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  // Base + GST tax breakdown (tax-inclusive unit price)
  const effectiveGst = gstRate > 0 ? gstRate : 18;
  const unitBaseExclGst = price / (1 + effectiveGst / 100);
  const unitGstAmount = price - unitBaseExclGst;

  const shippingQuote = calculateShipping(price * quantity, shippingConfig);
  const isWishlisted = wishlistIds.includes(productId);

  const handleVariantSelect = (variant: PdpVariantItem) => {
    setSelectedId(variant.id);
    setQuantity(1);
    setNotifyMsg(null);
  };

  const handleAddToCart = (redirectCheckout = false) => {
    if (!selectedVariant || isSoldOut) return;
    addItem(
      {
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
        mrp: selectedVariant.mrp ?? selectedVariant.price,
        imageUrl,
        stockQty: selectedVariant.stockQty,
      },
      quantity
    );
    if (redirectCheckout) {
      router.push("/checkout");
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    toggleWishlistLocal(productId);
    try {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
    } catch {
      toggleWishlistLocal(productId);
    }
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleRestockSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariant) return;
    setNotifyLoading(true);
    setNotifyMsg(null);
    try {
      const res = await fetch("/api/restock-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          variantId: selectedVariant.id,
          email: notifyEmail.trim(),
        }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setNotifyMsg({
          type: "err",
          text: json.error ?? "Unable to register restock alert.",
        });
      } else {
        setNotifyMsg({
          type: "ok",
          text:
            json.message ??
            "We will email you as soon as this SKU is restocked.",
        });
        setNotifyEmail("");
      }
    } catch {
      setNotifyMsg({
        type: "err",
        text: "Network error registering alert.",
      });
    } finally {
      setNotifyLoading(false);
    }
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setDeliveryResult(
        "Please enter a valid 6-digit Indian PIN code (e.g. 412105 or 411026)."
      );
      return;
    }
    const prefix = Number(cleaned.slice(0, 2));
    const eta =
      prefix >= 40 && prefix <= 44
        ? "1–2 business days (Same/Next-day Pune & Maharashtra dispatch)"
        : prefix >= 11 && prefix <= 59
        ? "2–4 business days via Express Surface/Air"
        : "3–5 business days across India";
    setDeliveryResult(`PIN ${cleaned}: Serviceable · Estimated delivery ${eta}`);
  };

  return (
    <div className="space-y-5">
      {/* Brand, Stock & Arrival Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <Link
            href={`/brands/${brandSlug}`}
            className="font-bold uppercase tracking-wider text-[#111827] hover:text-[#D97706] hover:underline"
          >
            {brandName}
          </Link>
          <span className="text-[#D1D5DB]">|</span>
          <span className="text-[#4B5563]">{vendorTag}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {isNewArrival && <Badge variant="newArrival">New arrival</Badge>}
          {isSoldOut ? (
            <Badge variant="soldOut">Sold out</Badge>
          ) : (
            <Badge variant="inStock">In Stock ({maxStock} ready)</Badge>
          )}
        </div>
      </div>

      {/* Title & Rating */}
      <div>
        <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-2xl">
          {title}
        </h1>
        {reviewCount > 0 && (
          <div className="mt-2 flex items-center gap-2 text-xs">
            <a
              href="#reviews-section"
              className="inline-flex items-center gap-1.5 font-medium text-[#111827] hover:text-[#D97706] hover:underline"
            >
              <span className="flex items-center text-[#F59E0B]">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-3.5 w-3.5 ${
                      idx < Math.round(rating)
                        ? "fill-[#F59E0B]"
                        : "text-[#D1D5DB]"
                    }`}
                  />
                ))}
              </span>
              <span>{rating.toFixed(1)}</span>
              <span className="text-[#6B7280]">({reviewCount} reviews)</span>
            </a>
          </div>
        )}
      </div>

      {/* Pricing + Tax Breakdown */}
      <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF6E8]/70 p-4 space-y-2.5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="text-2xl font-extrabold tracking-tight text-[#111827]">
            {formatINR(price)}
          </span>
          {mrp > price && (
            <>
              <span className="text-sm text-[#6B7280] line-through">
                {formatINR(mrp)}
              </span>
              <span className="rounded bg-[#FFD400] px-2 py-0.5 text-xs font-bold text-[#111827]">
                Save {discountPct}%
              </span>
            </>
          )}
        </div>

        <p className="text-xs font-medium text-[#374151]">
          Tax Split: Base{" "}
          <span className="font-mono font-bold text-[#111827]">
            {formatINR(unitBaseExclGst)}
          </span>{" "}
          +{" "}
          <span className="font-mono font-bold text-[#111827]">
            {formatINR(unitGstAmount)}
          </span>{" "}
          ({effectiveGst}% GST) ={" "}
          <span className="font-mono font-bold text-[#111827]">
            {formatINR(price)}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4B5563]">
          <span>
            SKU:{" "}
            <span className="font-mono font-semibold text-[#111827]">
              {selectedVariant?.sku}
            </span>
          </span>
          <span>
            HSN:{" "}
            <span className="font-mono font-semibold text-[#111827]">
              {hsnCode}
            </span>
          </span>
        </div>

        {/* GST Input Credit Callout */}
        <div className="flex items-start gap-2 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E3A8A]">
          <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <span>
            <strong>Save {effectiveGst}% with GST Input Credit:</strong> Enter
            your company GSTIN at checkout to claim{" "}
            {formatINR(unitGstAmount)} per unit in B2B input tax credit.
          </span>
        </div>

        {/* Promo Banner */}
        <div className="flex items-center gap-2 rounded-lg border border-[#FCD34D] bg-white px-3 py-1.5 text-xs text-[#111827]">
          <Tag className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
          <span>
            Use coupon{" "}
            <span className="rounded bg-[#FFD400] px-1.5 py-0.5 font-mono font-bold">
              FIRST100
            </span>{" "}
            for ₹100.00 OFF first orders above ₹1,000.00
          </span>
        </div>
      </div>

      {/* Short Technical Intro */}
      <p className="text-sm leading-relaxed text-[#374151]">{description}</p>

      {/* Variant Selector (OOS variants remain clickable for Restock Alerts) */}
      {variants.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#111827]">
              {selectedVariant?.optionName ?? "Specification"}:{" "}
              <span className="font-mono text-[#D97706]">
                {selectedVariant?.optionValue}
              </span>
            </span>
            <span className="text-[#6B7280]">
              {variants.length} {variants.length === 1 ? "option" : "options"}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const selected = variant.id === selectedVariant?.id;
              const oos = variant.stockQty <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => handleVariantSelect(variant)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    selected
                      ? "border-[#111827] bg-[#FFD400] text-[#111827] shadow-2xs"
                      : oos
                      ? "border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280] line-through hover:border-[#9CA3AF]"
                      : "border-[#E5E7EB] bg-white text-[#111827] hover:border-[#FFD400]"
                  }`}
                >
                  <span>{variant.optionValue}</span>
                  {oos && (
                    <span className="no-underline rounded bg-[#FEE2E2] px-1 py-0.5 text-[9px] font-bold text-[#991B1B]">
                      OOS
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Out of Stock Restock Alert OR Quantity + Add to Cart */}
      {isSoldOut ? (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-[#991B1B]" />
            <h3 className="text-sm font-bold text-[#991B1B]">
              SKU {selectedVariant?.sku ?? "Variant"} is currently Sold Out
            </h3>
          </div>
          <p className="text-xs text-[#7F1D1D]">
            Leave your email address to receive an instant restock alert when new
            factory stock arrives at our Pune, Maharashtra warehouse.
          </p>
          <form
            onSubmit={handleRestockSubscribe}
            className="flex flex-col sm:flex-row gap-2"
          >
            <Input
              type="email"
              required
              value={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.value)}
              placeholder="procurement@company.in"
              className="h-9 bg-white text-xs"
            />
            <Button
              type="submit"
              variant="dark"
              size="sm"
              disabled={notifyLoading}
              className="h-9 shrink-0 px-4 text-xs"
            >
              {notifyLoading ? "Saving..." : "Notify Me When Available"}
            </Button>
          </form>
          {notifyMsg && (
            <p
              className={`text-xs font-medium ${
                notifyMsg.type === "ok" ? "text-[#065F46]" : "text-[#991B1B]"
              }`}
            >
              {notifyMsg.text}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            {/* Stepper */}
            <div className="flex items-center rounded-lg border border-[#D1D5DB] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-11 w-10 items-center justify-center text-[#374151] hover:bg-[#FAF6E8] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center font-mono text-sm font-bold text-[#111827]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                aria-label="Increase quantity"
                className="flex h-11 w-10 items-center justify-center text-[#374151] hover:bg-[#FAF6E8] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              type="button"
              onClick={() => handleAddToCart(false)}
              className="h-11 flex-1 min-w-[160px] text-sm font-bold"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to cart
            </Button>

            <Button
              type="button"
              variant="dark"
              onClick={() => handleAddToCart(true)}
              className="h-11 flex-1 min-w-[150px] text-sm font-bold"
            >
              <Zap className="h-4 w-4 text-[#FFD400]" />
              Buy it now
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleToggleWishlist()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#FFD400] cursor-pointer"
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  isWishlisted
                    ? "fill-[#DC2626] text-[#DC2626]"
                    : "text-[#4B5563]"
                }`}
              />
              {isWishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
            </button>

            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#FFD400] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#4B5563]" />
                  Share Product
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Pincode & Tiered Shipping Checker */}
      <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-2.5">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[#111827]">
          <MapPin className="h-4 w-4 text-[#D97706]" />
          Check Delivery &amp; Pan-India Shipping Tier
        </p>

        <form onSubmit={handleCheckPincode} className="flex gap-2">
          <Input
            type="text"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter 6-digit PIN (e.g. 412105)"
            className="h-9 bg-white text-xs font-mono"
          />
          <Button type="submit" variant="outline" size="sm" className="h-9">
            Check
          </Button>
        </form>

        {deliveryResult && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#065F46]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {deliveryResult}
          </p>
        )}

        <p className="flex items-center gap-1.5 text-xs text-[#4B5563]">
          <Truck className="h-3.5 w-3.5 text-[#111827] shrink-0" />
          Current selection ({formatINR(price * quantity)}):{" "}
          <strong className="text-[#111827]">
            {shippingQuote.fee === 0
              ? shippingQuote.label
              : `${formatINR(shippingQuote.fee)} ${shippingQuote.label}`}
          </strong>
        </p>
      </div>

      {/* 3 B2B Trust Micro-cards */}
      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col items-center rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-center">
          <FileCheck2 className="mb-1 h-4 w-4 text-[#D97706]" />
          <span className="text-[10px] sm:text-[11px] font-semibold text-[#111827]">
            GST Tax Invoice
          </span>
        </div>
        <div className="flex flex-col items-center rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-center">
          <RotateCcw className="mb-1 h-4 w-4 text-[#D97706]" />
          <span className="text-[10px] sm:text-[11px] font-semibold text-[#111827]">
            7-Day Replacement
          </span>
        </div>
        <div className="flex flex-col items-center rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-center">
          <ShieldCheck className="mb-1 h-4 w-4 text-[#D97706]" />
          <span className="text-[10px] sm:text-[11px] font-semibold text-[#111827]">
            Insured Dispatch
          </span>
        </div>
      </div>

      {/* Technical PDF Datasheets */}
      {documents.length > 0 && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-[#111827]">
              Technical Catalog &amp; Datasheets
            </p>
            <a
              href="#datasheets-section"
              className="text-[11px] font-semibold text-[#D97706] hover:underline"
            >
              View Preview ↓
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            {documents.map((doc) => (
              <a
                key={doc.url}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAF6E8] px-2.5 py-1.5 text-xs font-semibold text-[#111827] transition-colors hover:border-[#FFD400]"
              >
                <Download className="h-3.5 w-3.5 text-[#DC2626]" />
                <span>{doc.name}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
