"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  Truck,
  ShoppingBag,
  Tag,
  X,
  FileCheck2,
  RotateCcw,
  BadgeIndianRupee,
  Award,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/format";
import {
  calculateOrderGstSummary,
  DEFAULT_SHIPPING_CONFIG,
  type ShippingConfig,
} from "@/lib/gst";
import { useCartStore } from "@/store/cart-store";

interface CartDrawerProps {
  shippingConfig?: ShippingConfig;
  warehouseState?: string;
}

export function CartDrawer({
  shippingConfig = DEFAULT_SHIPPING_CONFIG,
  warehouseState = "Maharashtra",
}: CartDrawerProps) {
  const items = useCartStore((state) => state.items);
  const isDrawerOpen = useCartStore((state) => state.isDrawerOpen);
  const couponCode = useCartStore((state) => state.couponCode);
  const discountAmount = useCartStore((state) => state.discountAmount);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const applyCoupon = useCartStore((state) => state.applyCoupon);

  const [promoInput, setPromoInput] = useState(couponCode ?? "");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const effectiveDiscount = couponCode ? Math.min(discountAmount, subtotal) : 0;

  const summary = calculateOrderGstSummary({
    items: items.map((i) => ({
      unitPrice: i.price,
      quantity: i.quantity,
      gstRate: i.gstRate,
    })),
    discountAmount: effectiveDiscount,
    shippingState: warehouseState,
    storeState: warehouseState,
    shippingConfig,
  });

  useEffect(() => {
    if (!couponCode || subtotal <= 0) return;

    let cancelled = false;
    void fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          valid?: boolean;
          code?: string;
          discountAmount?: number;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.valid) {
          applyCoupon(null, 0);
          setPromoFeedback({
            ok: false,
            message: data.error ?? `Coupon ${couponCode} is no longer eligible.`,
          });
        } else if (
          typeof data.discountAmount === "number" &&
          Math.abs(data.discountAmount - discountAmount) > 0.01
        ) {
          applyCoupon(data.code ?? couponCode, data.discountAmount);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [couponCode, subtotal, discountAmount, applyCoupon]);

  const freeThreshold = Math.max(1, shippingConfig.freeThreshold);
  const progressPercent = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
  const tier1MarkerPercent = Math.min(
    95,
    Math.max(5, Math.round((shippingConfig.tier1Max / freeThreshold) * 100))
  );
  const amountToTier1 = Math.max(
    0,
    Number((shippingConfig.tier1Max + 0.01 - subtotal).toFixed(2))
  );
  const amountToFree = Math.max(
    0,
    Number((shippingConfig.freeThreshold + 0.01 - subtotal).toFixed(2))
  );

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    setPromoLoading(true);
    setPromoFeedback(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        code?: string;
        discountAmount?: number;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        applyCoupon(null, 0);
        setPromoFeedback({
          ok: false,
          message: data.error ?? "Invalid coupon code",
        });
      } else {
        applyCoupon(data.code ?? code, data.discountAmount ?? 0);
        setPromoFeedback({
          ok: true,
          message: data.message ?? `Applied ${data.code ?? code}`,
        });
      }
    } catch {
      setPromoFeedback({
        ok: false,
        message: "Unable to verify coupon right now.",
      });
    } finally {
      setPromoLoading(false);
    }
  };

  return (
    <Sheet open={isDrawerOpen} onOpenChange={(open) => !open && closeDrawer()}>
      <SheetContent side="right" className="w-full max-w-md">
        <SheetHeader className="border-b border-[#E5E7EB] pr-10">
          <SheetTitle className="flex items-center gap-2 text-[#111827]">
            <ShoppingBag className="h-4 w-4 text-[#D97706]" />
            Likedesign Cutters Cart ({items.reduce((s, i) => s + i.quantity, 0)})
          </SheetTitle>
        </SheetHeader>

        {/* Dynamic Free Shipping Progress Bar */}
        <div className="border-b border-[#E5E7EB] bg-[#FAF6E8] px-4 py-3 space-y-2 text-xs">
          <div className="flex items-start gap-2 font-medium text-[#111827]">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#111827]" />
            {subtotal > shippingConfig.freeThreshold ? (
              <span className="font-bold text-[#065F46]">
                You unlocked {shippingConfig.freeLabel}!
              </span>
            ) : subtotal > shippingConfig.tier1Max ? (
              <span>
                Add{" "}
                <strong className="text-[#111827]">
                  {formatINR(amountToFree)}
                </strong>{" "}
                more to unlock {shippingConfig.freeLabel}!
              </span>
            ) : subtotal > 0 ? (
              <span>
                Add{" "}
                <strong className="text-[#111827]">
                  {formatINR(amountToTier1)}
                </strong>{" "}
                more to drop shipping to{" "}
                {formatINR(shippingConfig.midTierFee)} (or{" "}
                <strong className="text-[#111827]">
                  {formatINR(amountToFree)}
                </strong>{" "}
                for {shippingConfig.freeLabel})
              </span>
            ) : (
              <span>
                {shippingConfig.freeLabel} on orders above{" "}
                {formatINR(shippingConfig.freeThreshold)}
              </span>
            )}
          </div>

          <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
            <div
              className={`h-full transition-all duration-300 ${
                subtotal > shippingConfig.freeThreshold
                  ? "bg-[#10B981]"
                  : "bg-[#FFD400]"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
            <span
              className="absolute top-0 bottom-0 w-0.5 bg-white/90"
              style={{ left: `${tier1MarkerPercent}%` }}
              title={`${formatINR(shippingConfig.tier1Max)} shipping tier`}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#9CA3AF]" />
              <p className="text-sm font-bold text-[#111827]">
                Your CNC tooling cart is empty
              </p>
              <p className="max-w-xs text-xs text-[#6B7280]">
                Browse carbide inserts, ER collets, pull studs, and measuring instruments.
              </p>
              <Button size="sm" onClick={closeDrawer}>
                Continue Browsing
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex gap-3 rounded-lg border border-[#E5E7EB] bg-white p-3"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="h-16 w-16 shrink-0 rounded border border-[#E5E7EB] bg-white p-1"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      width={64}
                      height={64}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-1">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-[#6B7280]">
                        {item.vendorTag} · SKU: {item.sku}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="line-clamp-2 text-xs font-semibold text-[#111827] hover:text-[#D97706]"
                      >
                        {item.title}
                      </Link>
                      <p className="text-[11px] text-[#4B5563]">
                        {item.optionName}: {item.optionValue}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center rounded border border-[#E5E7EB]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="p-1 text-[#4B5563] hover:bg-[#F3F4F6] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-[#111827]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="p-1 text-[#4B5563] hover:bg-[#F3F4F6] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#111827]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className="text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Cart Summary Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-3">
            <form onSubmit={(e) => void handleApplyPromo(e)} className="space-y-1.5">
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                  <Input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Promo code (e.g. FIRST100)"
                    className="h-8 bg-white pl-8 text-xs font-mono"
                  />
                </div>
                {couponCode ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      applyCoupon(null, 0);
                      setPromoInput("");
                      setPromoFeedback(null);
                    }}
                    className="h-8 px-2.5 text-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    disabled={promoLoading}
                    className="h-8 px-3 text-xs"
                  >
                    {promoLoading ? "..." : "Apply"}
                  </Button>
                )}
              </div>
              {promoFeedback && (
                <p
                  className={`text-[11px] font-medium ${
                    promoFeedback.ok ? "text-[#065F46]" : "text-[#991B1B]"
                  }`}
                >
                  {promoFeedback.message}
                </p>
              )}
            </form>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal (GST Inclusive)</span>
                <span className="font-medium text-[#111827]">
                  {formatINR(summary.subtotal)}
                </span>
              </div>
              {summary.discountAmount > 0 && (
                <div className="flex justify-between text-[#065F46]">
                  <span>Coupon ({couponCode})</span>
                  <span className="font-semibold">
                    -{formatINR(summary.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>{summary.shippingLabel}</span>
                <span className="font-medium text-[#111827]">
                  {summary.shippingFee === 0
                    ? "FREE"
                    : formatINR(summary.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-[#6B7280]">
                <span>Included GST (18%)</span>
                <span>{formatINR(summary.totalGst)}</span>
              </div>
            </div>

            <Separator />

            <div className="flex justify-between text-sm font-extrabold text-[#111827]">
              <span>Estimated Total</span>
              <span>{formatINR(summary.grandTotal)}</span>
            </div>

            <Button className="w-full font-extrabold" onClick={closeDrawer} asChild>
              <Link href="/checkout">Proceed to Checkout</Link>
            </Button>

            <div className="grid grid-cols-4 gap-1 border-t border-[#E5E7EB] pt-2.5 text-center text-[10px] font-medium text-[#4B5563]">
              <div className="flex flex-col items-center gap-0.5">
                <FileCheck2 className="h-3.5 w-3.5 text-[#111827]" />
                <span>GST Credit</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <RotateCcw className="h-3.5 w-3.5 text-[#111827]" />
                <span>7-Day Return</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <BadgeIndianRupee className="h-3.5 w-3.5 text-[#111827]" />
                <span>Low Price</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <Award className="h-3.5 w-3.5 text-[#111827]" />
                <span>Top Quality</span>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
