import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  PackageSearch,
  ArrowRight,
  Truck,
  Clock,
  AlertCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR, safeJsonParse } from "@/lib/format";
import { formatPaymentMethodLabel } from "@/lib/payment-constants";
import { getSiteContentConfig } from "@/lib/store-settings";
import { RazorpayLinkPaymentPanel } from "@/components/store/razorpay-link-payment-panel";
import type { ShippingAddressSnapshot } from "@/types/catalog";

interface OrderDetailViewProps {
  orderNumber: string;
}

export async function OrderConfirmationView({
  orderNumber,
}: OrderDetailViewProps) {
  const decodedOrderNo = decodeURIComponent(orderNumber);

  const [order, siteContent, session] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber: decodedOrderNo },
      include: {
        items: true,
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    getSiteContentConfig(),
    getSession(),
  ]);

  if (!order) {
    notFound();
  }

  const latestPayment = order.payments[0] ?? null;
  const isSignedInOwner = Boolean(
    session && (session.role === "ADMIN" || order.userId === session.userId)
  );
  const paymentMethodLabel = formatPaymentMethodLabel(order.paymentMethod);

  const isPaymentFailed =
    order.paymentStatus === "FAILED" || order.fulfillmentStatus === "CANCELLED";
  const isAwaitingPayment =
    !isPaymentFailed &&
    (order.fulfillmentStatus === "PENDING_PAYMENT" ||
      (order.paymentMethod !== "COD" && order.paymentStatus === "PENDING"));

  const address = safeJsonParse<ShippingAddressSnapshot | null>(
    order.shippingAddressJson,
    null
  );

  return (
    <div className="bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-4xl space-y-6 px-4">
        <div
          className={`rounded-md border p-6 ${
            isPaymentFailed
              ? "border-[#EF4444]/40 bg-[#FEE2E2]"
              : isAwaitingPayment
                ? "border-[#F59E0B]/50 bg-[#FEF3C7]"
                : "border-[#10B981]/30 bg-[#ECFDF5]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {isPaymentFailed ? (
                <AlertCircle className="mt-0.5 h-7 w-7 shrink-0 text-[#DC2626]" />
              ) : isAwaitingPayment ? (
                <Clock className="mt-0.5 h-7 w-7 shrink-0 text-[#D97706]" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[#059669]" />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1
                    className={`text-xl font-extrabold ${
                      isPaymentFailed
                        ? "text-[#991B1B]"
                        : isAwaitingPayment
                          ? "text-[#92400E]"
                          : "text-[#065F46]"
                    }`}
                  >
                    {isPaymentFailed
                      ? `Order Not Confirmed: ${order.orderNumber}`
                      : isAwaitingPayment
                        ? `Payment Verification Pending: ${order.orderNumber}`
                        : `Order Confirmed: ${order.orderNumber}`}
                  </h1>
                  <Badge
                    variant={
                      isPaymentFailed
                        ? "soldOut"
                        : isAwaitingPayment
                          ? "newArrival"
                          : "inStock"
                    }
                  >
                    {paymentMethodLabel} · {order.paymentStatus}
                  </Badge>
                </div>
                {isPaymentFailed ? (
                  <p className="mt-1 text-xs text-[#991B1B]">
                    Payment was not completed or this order was cancelled. No confirmed order is active.
                  </p>
                ) : isAwaitingPayment ? (
                  <>
                    <p className="mt-1 text-xs text-[#92400E]">
                      Thank you, {order.customerName}. Your order is{" "}
                      <strong>NOT confirmed yet</strong> — it will be{" "}
                      <strong>CONFIRMED</strong> once your Razorpay payment is verified.
                    </p>
                    {latestPayment?.gatewayPaymentId && (
                      <p className="mt-1 font-mono text-xs font-semibold text-[#78350F]">
                        Submitted Payment Reference: {latestPayment.gatewayPaymentId}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="mt-1 text-xs text-[#047857]">
                      Thank you, {order.customerName}. Your CNC tooling order is{" "}
                      <strong>{order.fulfillmentStatus}</strong>.
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#065F46]">
                      <Clock className="h-3.5 w-3.5" />
                      Expected delivery timeline: 3–8 business days (AWB tracking
                      generated within 1–2 business days).
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" asChild>
                <Link
                  href={`/orders/${encodeURIComponent(order.orderNumber)}/invoice`}
                >
                  <FileText className="h-4 w-4" />
                  {isAwaitingPayment || isPaymentFailed
                    ? "View Proforma Summary"
                    : "Download / Print GST Invoice"}
                </Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link
                  href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                >
                  <PackageSearch className="h-4 w-4" />
                  Track Order
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {order.paymentStatus !== "PAID" &&
          order.paymentStatus !== "REFUNDED" &&
          order.fulfillmentStatus !== "CANCELLED" &&
          order.paymentMethod === "RAZORPAY_LINK" && (
            <RazorpayLinkPaymentPanel
              orderNumber={order.orderNumber}
              totalAmount={order.totalAmount}
              paymentLink={siteContent.razorpayPaymentLink}
              paymentMethod={order.paymentMethod}
              paymentStatus={order.paymentStatus}
              existingReference={latestPayment?.gatewayPaymentId}
              isSignedInOwner={isSignedInOwner}
            />
          )}

        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">
                Order &amp; Tax Breakdown
              </CardTitle>
              <div className="flex gap-2">
                <Badge
                  variant={
                    isPaymentFailed
                      ? "soldOut"
                      : isAwaitingPayment
                        ? "newArrival"
                        : "inStock"
                  }
                >
                  {order.fulfillmentStatus}
                </Badge>
                <Badge variant="outline">
                  {paymentMethodLabel} · {order.paymentStatus}
                </Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 pt-4 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {address && (
                <div className="space-y-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3.5">
                  <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                    <Truck className="h-3.5 w-3.5 text-[#D97706]" />
                    Shipping Address &amp; Dispatch
                  </p>
                  <p>{address.fullName}</p>
                  <p className="text-[#4B5563]">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                  </p>
                  <p className="text-[#4B5563]">
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                  <p className="font-mono text-[#6B7280]">
                    Phone: +91-{address.phone}
                  </p>
                  {order.awbNumber && (
                    <p className="pt-1 font-mono font-semibold text-[#111827]">
                      {order.courierName} · AWB: {order.awbNumber}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3.5">
                <p className="font-bold text-[#111827]">GST Invoice Details</p>
                <p>
                  Billed To:{" "}
                  <strong>{order.companyName ?? order.customerName}</strong>
                </p>
                {order.gstin && (
                  <p>
                    Buyer GSTIN:{" "}
                    <span className="font-mono font-bold text-[#111827]">
                      {order.gstin}
                    </span>
                  </p>
                )}
                <p className="text-[#4B5563]">
                  Tax Regime:{" "}
                  {order.igstAmount > 0
                    ? `Inter-State IGST (${formatINR(order.igstAmount)})`
                    : `Intra-State CGST (${formatINR(order.cgstAmount)}) + SGST (${formatINR(order.sgstAmount)})`}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#E5E7EB]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                  <tr>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">SKU / HSN</th>
                    <th className="px-4 py-2.5 text-right">Qty</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#E5E7EB] last:border-b-0"
                    >
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-[#111827]">
                          {item.titleSnapshot}
                        </p>
                        <p className="text-[#6B7280]">{item.variantSnapshot}</p>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-[#4B5563]">
                        {item.skuSnapshot} · HSN {item.hsnSnapshot}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold">
                        {formatINR(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto max-w-xs space-y-1">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal (GST Inclusive)</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-[#065F46]">
                  <span>Coupon ({order.couponCode})</span>
                  <span>-{formatINR(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>Shipping Fee</span>
                <span>
                  {order.shippingFee === 0
                    ? "FREE"
                    : formatINR(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5E7EB] pt-2 text-sm font-extrabold text-[#111827]">
                <span>Grand Total</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" asChild>
                <Link href="/collections/all">
                  Continue Shopping
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
