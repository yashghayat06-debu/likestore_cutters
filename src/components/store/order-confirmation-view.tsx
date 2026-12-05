import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  PackageSearch,
  ArrowRight,
  Truck,
  Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR, safeJsonParse } from "@/lib/format";
import type { ShippingAddressSnapshot } from "@/types/catalog";

interface OrderDetailViewProps {
  orderNumber: string;
}

export async function OrderConfirmationView({
  orderNumber,
}: OrderDetailViewProps) {
  const decodedOrderNo = decodeURIComponent(orderNumber);

  const order = await prisma.order.findUnique({
    where: { orderNumber: decodedOrderNo },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const address = safeJsonParse<ShippingAddressSnapshot | null>(
    order.shippingAddressJson,
    null
  );

  return (
    <div className="bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-4xl space-y-6 px-4">
        <div className="rounded-md border border-[#10B981]/30 bg-[#ECFDF5] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[#059669]" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold text-[#065F46]">
                    Order Confirmed: {order.orderNumber}
                  </h1>
                  <Badge variant="inStock">
                    {order.paymentMethod} · {order.paymentStatus}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[#047857]">
                  Thank you, {order.customerName}. Your CNC tooling order is{" "}
                  <strong>{order.fulfillmentStatus}</strong>.
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#065F46]">
                  <Clock className="h-3.5 w-3.5" />
                  Expected delivery timeline: 3–8 business days (AWB tracking
                  generated within 1–2 business days).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" asChild>
                <Link
                  href={`/orders/${encodeURIComponent(order.orderNumber)}/invoice`}
                >
                  <FileText className="h-4 w-4" />
                  Download / Print GST Invoice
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

        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">
                Order &amp; Tax Breakdown
              </CardTitle>
              <div className="flex gap-2">
                <Badge variant="inStock">{order.fulfillmentStatus}</Badge>
                <Badge variant="outline">
                  {order.paymentMethod} · {order.paymentStatus}
                </Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 pt-4 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {address && (
                <div className="space-y-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3.5">
                  <p className="flex items-center gap-1.5 font-bold text-[#111827]">
                    <Truck className="h-3.5 w-3.5 text-[#0F2942]" />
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
                    <p className="pt-1 font-mono font-semibold text-[#0F2942]">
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
