"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PackageSearch,
  Truck,
  CheckCircle2,
  PackageCheck,
  FileText,
  PhoneCall,
  MessageCircle,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatINR, safeJsonParse } from "@/lib/format";
import {
  formatPaymentMethodLabel,
  OWNER_RAZORPAY_PAYMENT_LINK,
} from "@/lib/payment-constants";
import type { ShippingAddressSnapshot } from "@/types/catalog";

interface TrackedOrderItem {
  id: string;
  titleSnapshot: string;
  variantSnapshot: string;
  skuSnapshot: string;
  hsnSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface TrackedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddressJson: string;
  companyName: string | null;
  gstin: string | null;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  courierName: string | null;
  awbNumber: string | null;
  couponCode: string | null;
  createdAt: string;
  items: TrackedOrderItem[];
}

const STEPS = [
  { key: "CONFIRMED", label: "Order Confirmed" },
  { key: "PACKED", label: "Packed at Warehouse" },
  { key: "SHIPPED", label: "Shipped via Courier" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

function getStepIndex(status: string): number {
  switch (status) {
    case "CONFIRMED":
      return 0;
    case "PACKED":
      return 1;
    case "SHIPPED":
      return 2;
    case "DELIVERED":
      return 3;
    default:
      return -1;
  }
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialParamOrder = searchParams.get("orderNumber") ?? "#LSC1001";

  const [orderNumber, setOrderNumber] = useState(initialParamOrder);
  const [contact, setContact] = useState("");
  const [awbNumber, setAwbNumber] = useState("BD884210994IN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const trackByOrderId = async (
    targetOrder = orderNumber,
    targetContact = contact
  ) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ orderNumber: targetOrder });
      if (targetContact.trim()) {
        qs.set("contact", targetContact.trim());
      }
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = (await res.json()) as {
        order?: TrackedOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error ?? "Order not found");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error while tracking order.");
    } finally {
      setLoading(false);
    }
  };

  const trackByAwb = async (targetAwb = awbNumber) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ awb: targetAwb.trim() });
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = (await res.json()) as {
        order?: TrackedOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error ?? "Shipment not found");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error while checking AWB tracking.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const paramOrder = searchParams.get("orderNumber");
    if (!paramOrder) return;

    let cancelled = false;
    const qs = new URLSearchParams({ orderNumber: paramOrder });
    fetch(`/api/orders/track?${qs.toString()}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          order?: TrackedOrder;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.order) {
          setOrder(null);
          setError(data.error ?? "Order not found");
        } else {
          setOrder(data.order);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Network error while tracking order.");
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const address = order
    ? safeJsonParse<ShippingAddressSnapshot | null>(
        order.shippingAddressJson,
        null
      )
    : null;

  const activeStep = order ? getStepIndex(order.fulfillmentStatus) : -1;

  return (
    <div className="bg-[#F9FAFB] py-5 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6 px-3 sm:px-4">
        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <h1 className="flex items-center gap-2 text-lg font-semibold leading-snug tracking-tight text-[#111827] sm:text-xl">
              <PackageSearch className="h-5 w-5 text-[#D97706]" />
              Track Your Industrial Tooling Order
            </h1>
            <p className="text-xs text-[#4B5563]">
              Please add <strong>#</strong> before Order ID (e.g.,{" "}
              <span className="font-mono font-bold text-[#111827]">
                #LSC1001
              </span>
              ) or enter your AWB Tracking Number.
            </p>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            <Tabs defaultValue="orderId">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="orderId" className="px-2 text-[11px] sm:text-xs">
                  By Order ID
                </TabsTrigger>
                <TabsTrigger value="awb" className="px-2 text-[11px] sm:text-xs">
                  By AWB Tracking
                </TabsTrigger>
              </TabsList>

              <TabsContent value="orderId" className="space-y-4 pt-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void trackByOrderId();
                  }}
                  className="grid grid-cols-1 gap-4 md:grid-cols-3"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="orderNumber">Order ID (include #)</Label>
                    <Input
                      id="orderNumber"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder="#LSC1001"
                      className="font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact">
                      Email or Mobile (optional for demo orders)
                    </Label>
                    <Input
                      id="contact"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="rajesh.sharma@precisioncnc.in or 9811000002"
                    />
                  </div>

                  <div className="flex items-end">
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? "Checking Status..." : "Track Order"}
                    </Button>
                  </div>
                </form>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                  <span>Quick Demo Lookup:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderNumber("#LSC1001");
                      setContact("");
                      void trackByOrderId("#LSC1001", "");
                    }}
                    className="rounded border border-[#E5E7EB] bg-[#FAF6E8] px-2.5 py-1 font-mono text-[#111827] hover:bg-[#FFD400]/40 cursor-pointer"
                  >
                    #LSC1001 (Shipped + AWB)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderNumber("#LSC1002");
                      setContact("");
                      void trackByOrderId("#LSC1002", "");
                    }}
                    className="rounded border border-[#E5E7EB] bg-[#FAF6E8] px-2.5 py-1 font-mono text-[#111827] hover:bg-[#FFD400]/40 cursor-pointer"
                  >
                    #LSC1002 (Confirmed COD)
                  </button>
                </div>
              </TabsContent>

              <TabsContent value="awb" className="space-y-4 pt-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void trackByAwb();
                  }}
                  className="grid grid-cols-1 gap-4 md:grid-cols-3"
                >
                  <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="awbNumber">Courier AWB Tracking ID</Label>
                    <Input
                      id="awbNumber"
                      value={awbNumber}
                      onChange={(e) => setAwbNumber(e.target.value)}
                      placeholder="BD884210994IN"
                      className="font-mono"
                    />
                  </div>

                  <div className="flex items-end">
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? "Searching AWB..." : "Track Shipment"}
                    </Button>
                  </div>
                </form>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                  <span>Sample AWB:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAwbNumber("BD884210994IN");
                      void trackByAwb("BD884210994IN");
                    }}
                    className="rounded border border-[#E5E7EB] bg-[#FAF6E8] px-2.5 py-1 font-mono text-[#111827] hover:bg-[#FFD400]/40 cursor-pointer"
                  >
                    BD884210994IN (BlueDart)
                  </button>
                </div>
              </TabsContent>
            </Tabs>

            {error && (
              <div className="flex items-center gap-2 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-4 py-3 text-xs font-medium text-[#991B1B]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {order && (
          <Card>
            <CardHeader className="border-b border-[#E5E7EB]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-[#6B7280]">
                    Order Reference
                  </p>
                  <CardTitle className="text-xl">{order.orderNumber}</CardTitle>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      order.fulfillmentStatus === "SHIPPED" ||
                      order.fulfillmentStatus === "DELIVERED"
                        ? "inStock"
                        : order.fulfillmentStatus === "CANCELLED"
                          ? "soldOut"
                          : "newArrival"
                    }
                  >
                    {order.fulfillmentStatus}
                  </Badge>
                  <Badge variant="outline">
                    {formatPaymentMethodLabel(order.paymentMethod)} ·{" "}
                    {order.paymentStatus}
                  </Badge>
                  {order.paymentMethod === "RAZORPAY_LINK" &&
                    order.paymentStatus !== "PAID" &&
                    order.paymentStatus !== "REFUNDED" &&
                    order.fulfillmentStatus !== "CANCELLED" && (
                      <Button
                        size="sm"
                        className="bg-[#0F2942] text-white hover:bg-[#16324F]"
                        asChild
                      >
                        <a
                          href={OWNER_RAZORPAY_PAYMENT_LINK}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Pay via Razorpay.me
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                  <Button size="sm" variant="outline" asChild>
                    <Link
                      href={`/orders/${encodeURIComponent(order.orderNumber)}/invoice`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      GST Invoice
                    </Link>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-5">
              {/* Interactive 4-Step Fulfillment Progress Bar */}
              {order.fulfillmentStatus === "CANCELLED" ||
              order.paymentStatus === "FAILED" ? (
                <div className="rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] p-4 text-xs font-semibold text-[#991B1B]">
                  {order.paymentStatus === "FAILED"
                    ? "Payment failed or was not completed. This order is not confirmed."
                    : "This order has been cancelled. Contact our Pune support desk if you need assistance."}
                </div>
              ) : order.fulfillmentStatus === "PENDING_PAYMENT" ||
                (order.paymentMethod !== "COD" &&
                  order.paymentStatus === "PENDING") ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] p-4 text-xs font-semibold text-[#92400E]">
                  <span>
                    Payment verification is pending. Your order will move to CONFIRMED once your Razorpay payment is verified.
                  </span>
                  <Button size="sm" variant="outline" className="bg-white" asChild>
                    <Link
                      href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                    >
                      View Payment Status
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    {STEPS.map((step, idx) => {
                      const completed = idx <= activeStep;
                      const isCurrent = idx === activeStep;
                      return (
                        <div key={step.key} className="relative flex items-start gap-2.5 sm:flex-col sm:items-center sm:text-center">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                              completed
                                ? "border-[#111827] bg-[#FFD400] text-[#111827]"
                                : "border-[#D1D5DB] bg-white text-[#9CA3AF]"
                            } ${isCurrent ? "ring-4 ring-[#FFD400]/40" : ""}`}
                          >
                            {idx === 2 ? (
                              <Truck className="h-4 w-4" />
                            ) : idx === 1 ? (
                              <PackageCheck className="h-4 w-4" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <p
                              className={`text-xs font-bold ${
                                completed ? "text-[#111827]" : "text-[#9CA3AF]"
                              }`}
                            >
                              {step.label}
                            </p>
                            {step.key === "SHIPPED" &&
                              order.courierName &&
                              order.awbNumber && (
                                <p className="mt-0.5 font-mono text-[10px] font-semibold text-[#D97706]">
                                  {order.courierName} · {order.awbNumber}
                                </p>
                              )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Dispatch & Billing Cards */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                    <Truck className="h-4 w-4 text-[#D97706]" />
                    Dispatch &amp; Shipping Details
                  </p>
                  {order.courierName && order.awbNumber ? (
                    <>
                      <p>
                        Courier Partner: <strong>{order.courierName}</strong>
                      </p>
                      <p>
                        AWB Tracking ID:{" "}
                        <span className="font-mono font-bold text-[#111827]">
                          {order.awbNumber}
                        </span>
                      </p>
                    </>
                  ) : order.fulfillmentStatus === "PENDING_PAYMENT" ||
                    (order.paymentMethod !== "COD" &&
                      order.paymentStatus !== "PAID") ? (
                    <p className="text-[#92400E]">
                      Awaiting payment verification before dispatch &amp; AWB generation.
                    </p>
                  ) : (
                    <p className="text-[#4B5563]">
                      Order confirmed — AWB tracking number generates within 1–2
                      business days of warehouse packing.
                    </p>
                  )}
                  {address && (
                    <p className="pt-1 text-[#4B5563]">
                      Ship To: {address.fullName}, {address.line1},{" "}
                      {address.city}, {address.state} - {address.pincode}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                    <FileText className="h-4 w-4 text-[#D97706]" />
                    B2B GST &amp; Billing Summary
                  </p>
                  <p>
                    Billed To:{" "}
                    <strong>{order.companyName ?? order.customerName}</strong>
                  </p>
                  {order.gstin && (
                    <p>
                      GSTIN:{" "}
                      <span className="font-mono font-semibold text-[#111827]">
                        {order.gstin}
                      </span>
                    </p>
                  )}
                  <p className="text-[#065F46]">
                    GST Tax Split:{" "}
                    {order.igstAmount > 0
                      ? `IGST (18%): ${formatINR(order.igstAmount)}`
                      : `CGST (9%): ${formatINR(order.cgstAmount)} + SGST (9%): ${formatINR(order.sgstAmount)}`}
                  </p>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="overflow-x-auto rounded-md border border-[#E5E7EB]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[#374151]">
                    <tr>
                      <th className="px-4 py-2.5">Tool / Variant</th>
                      <th className="px-4 py-2.5">SKU &amp; HSN</th>
                      <th className="px-4 py-2.5 text-right">Unit Price</th>
                      <th className="px-4 py-2.5 text-right">Qty</th>
                      <th className="px-4 py-2.5 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#E5E7EB] last:border-b-0"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#111827]">
                            {item.titleSnapshot}
                          </p>
                          <p className="text-[#6B7280]">
                            {item.variantSnapshot}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-[#4B5563]">
                          <div>{item.skuSnapshot}</div>
                          <div>HSN {item.hsnSnapshot}</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {formatINR(item.unitPrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#111827]">
                          {formatINR(item.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Direct Support Call / WhatsApp if delayed */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E7EB] bg-[#EFF6FF]/60 p-4 text-xs">
                <div>
                  <p className="font-bold text-[#111827]">
                    Delayed or need courier assistance for {order.orderNumber}?
                  </p>
                  <p className="text-[#4B5563]">
                    Reach our Pune dispatch team directly with your Order ID.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <a href="tel:+919611025054">
                      <PhoneCall className="h-3.5 w-3.5" />
                      Call +91-9611025054
                    </a>
                  </Button>
                  <Button
                    size="sm"
                    className="bg-[#10B981] text-white hover:bg-[#059669]"
                    asChild
                  >
                    <a
                      href={`https://wa.me/919611025054?text=${encodeURIComponent(
                        `Hello Likedesign Cutters Support, please share dispatch update for order ${order.orderNumber}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp Support
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export function TrackOrderClient() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#F9FAFB] py-12 text-center text-xs text-[#6B7280]">
          Loading order tracking...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
