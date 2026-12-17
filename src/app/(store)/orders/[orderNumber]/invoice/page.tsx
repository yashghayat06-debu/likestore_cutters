import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { amountInWordsINR, formatINR, safeJsonParse } from "@/lib/format";
import { formatPaymentMethodLabel } from "@/lib/payment-constants";
import { roundINR } from "@/lib/gst";
import { PrintInvoiceButton } from "@/components/store/print-invoice-button";
import { buildSeoMetadata } from "@/lib/seo";
import { getSiteContentConfig } from "@/lib/store-settings";
import type { ShippingAddressSnapshot } from "@/types/catalog";

interface InvoicePageProps {
  params: Promise<{ orderNumber: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: InvoicePageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  const decoded = decodeURIComponent(orderNumber);

  return buildSeoMetadata({
    title: `GST Tax Invoice ${decoded}`,
    description: `Printable 18% GST Tax Invoice for Likedesign Cutters order ${decoded}.`,
    noIndex: true,
    follow: false,
    noCache: true,
  });
}

export default async function GstInvoicePage({ params }: InvoicePageProps) {
  const { orderNumber } = await params;
  const decodedOrderNo = decodeURIComponent(orderNumber);

  const [order, siteContent] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber: decodedOrderNo },
      include: {
        items: {
          include: {
            product: {
              select: { gstRate: true },
            },
          },
        },
      },
    }),
    getSiteContentConfig(),
  ]);

  if (!order) {
    notFound();
  }

  const address = safeJsonParse<ShippingAddressSnapshot | null>(
    order.shippingAddressJson,
    null
  );

  const isInterState = order.igstAmount > 0;
  const totalTax = roundINR(
    order.cgstAmount + order.sgstAmount + order.igstAmount
  );
  const netItems = roundINR(
    Math.max(0, order.subtotal - order.discountAmount)
  );
  const discountFactor = order.subtotal > 0 ? netItems / order.subtotal : 1;

  // Compute itemized taxable base, rate %, and tax amount cleanly
  const lineRows = order.items.map((item) => {
    const gstRate = item.product?.gstRate ?? 18;
    const netLine = roundINR(item.lineTotal * discountFactor);
    const taxableValue = roundINR(netLine / (1 + gstRate / 100));
    const taxAmount = roundINR(netLine - taxableValue);
    const unitTaxableRate = roundINR(
      taxableValue / Math.max(1, item.quantity)
    );
    return {
      ...item,
      gstRate,
      unitTaxableRate,
      taxableValue,
      taxAmount,
      netLine,
    };
  });

  const totalTaxable = roundINR(
    Math.max(0, netItems - totalTax)
  );

  const isUnpaidOnlineOrder =
    order.paymentMethod !== "COD" &&
    order.paymentStatus !== "PAID" &&
    order.paymentStatus !== "PARTIALLY_REFUNDED";

  return (
    <div className="bg-[#F9FAFB] py-8 print:bg-white print:py-0">
      <style>{`@media print { @page { size: A4; margin: 12mm; } header, footer, nav { display: none !important; } }`}</style>

      <div className="mx-auto max-w-4xl space-y-4 px-4 print:max-w-none print:px-0">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href={`/orders/${encodeURIComponent(order.orderNumber)}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] hover:text-[#D97706] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Order Summary
          </Link>
          <PrintInvoiceButton />
        </div>

        {isUnpaidOnlineOrder && (
          <div className="rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] px-4 py-3 text-xs font-semibold text-[#92400E]">
            PROFORMA SUMMARY — Payment is {order.paymentStatus}. Official GST Tax Invoice becomes valid only after payment is verified and order is confirmed.
          </div>
        )}

        {/* Printable A4 Tax Invoice */}
        <div className="rounded-md border border-[#E5E7EB] bg-white p-4 shadow-sm sm:p-8 print:border-0 print:shadow-none print:p-0">
          {/* Header: Seller & Invoice Meta */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#111827] pb-5">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#D97706]">
                {isUnpaidOnlineOrder
                  ? "PROFORMA ORDER SUMMARY · PAYMENT PENDING"
                  : "TAX INVOICE · ORIGINAL FOR RECIPIENT"}
              </p>
              <h1 className="mt-1 text-xl font-extrabold text-[#111827] sm:text-2xl">
                {siteContent.legalCompanyName}
              </h1>
              <p className="mt-1 text-xs text-[#4B5563]">
                {siteContent.address}
              </p>
              <p className="font-mono text-xs font-semibold text-[#111827]">
                Seller GSTIN: {siteContent.sellerGstin} · State:{" "}
                {siteContent.warehouseState}
              </p>
            </div>

            <div className="space-y-1 text-left text-xs sm:text-right">
              <p>
                Invoice / Order No:{" "}
                <strong className="font-mono text-sm text-[#111827]">
                  INV-{order.orderNumber.replace("#", "")} ({order.orderNumber})
                </strong>
              </p>
              <p>
                Invoice Date:{" "}
                <strong>
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </strong>
              </p>
              <p>
                Payment Mode:{" "}
                <strong>{formatPaymentMethodLabel(order.paymentMethod)}</strong> (
                {order.paymentStatus})
              </p>
            </div>
          </div>

          {/* Buyer Billing & Shipping Details */}
          <div className="grid grid-cols-1 gap-6 border-b border-[#E5E7EB] py-4 text-xs sm:grid-cols-2">
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wider text-[#6B7280]">
                Details of Receiver (Billed To)
              </p>
              <p className="font-bold text-[#111827]">
                {order.companyName ?? order.customerName}
              </p>
              {order.gstin ? (
                <p className="font-mono font-bold text-[#111827]">
                  Buyer GSTIN: {order.gstin}
                </p>
              ) : (
                <p className="text-[#6B7280]">
                  Unregistered Consumer / Retail GST Invoice
                </p>
              )}
              <p className="text-[#4B5563]">
                Contact: {order.customerName} · +91-{order.customerPhone}
              </p>
              <p className="text-[#4B5563]">{order.customerEmail}</p>
            </div>

            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wider text-[#6B7280]">
                Place of Supply &amp; Shipping Address
              </p>
              {address && (
                <>
                  <p className="font-bold text-[#111827]">
                    {address.fullName}
                  </p>
                  <p className="text-[#4B5563]">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                  </p>
                  <p className="text-[#4B5563]">
                    {address.city}, <strong>{address.state}</strong> -{" "}
                    {address.pincode}
                  </p>
                  <p className="text-[#6B7280]">
                    Supply Type:{" "}
                    {isInterState
                      ? "Inter-State (IGST)"
                      : `Intra-State ${siteContent.warehouseState} (CGST + SGST)`}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Itemized GST Table */}
          <div className="overflow-x-auto py-4">
            <table className="w-full min-w-[640px] border-collapse text-left text-[11px]">
              <thead className="border-y border-[#111827] bg-[#F9FAFB] text-[#111827]">
                <tr>
                  <th className="px-2 py-2.5">#</th>
                  <th className="px-2 py-2.5">Description &amp; SKU</th>
                  <th className="px-2 py-2.5">HSN/SAC</th>
                  <th className="px-2 py-2.5 text-right">Qty</th>
                  <th className="px-2 py-2.5 text-right">Unit Rate</th>
                  <th className="px-2 py-2.5 text-right">Taxable Value</th>
                  <th className="px-2 py-2.5 text-right">
                    {isInterState ? "IGST %" : "CGST/SGST %"}
                  </th>
                  <th className="px-2 py-2.5 text-right">Tax Amt</th>
                  <th className="px-2 py-2.5 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody>
                {lineRows.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#E5E7EB] last:border-b-0"
                  >
                    <td className="px-2 py-2.5 font-mono">{idx + 1}</td>
                    <td className="px-2 py-2.5">
                      <p className="font-semibold text-[#111827]">
                        {item.titleSnapshot}
                      </p>
                      <p className="text-[10px] text-[#6B7280]">
                        {item.variantSnapshot} · SKU: {item.skuSnapshot}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 font-mono">
                      {item.hsnSnapshot}
                    </td>
                    <td className="px-2 py-2.5 text-right">{item.quantity}</td>
                    <td className="px-2 py-2.5 text-right font-mono">
                      {formatINR(item.unitTaxableRate)}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono">
                      {formatINR(item.taxableValue)}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono">
                      {isInterState
                        ? `${item.gstRate}%`
                        : `${item.gstRate / 2}% + ${item.gstRate / 2}%`}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono">
                      {formatINR(item.taxAmount)}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono font-bold text-[#111827]">
                      {formatINR(item.netLine)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals in Figures & Words + Authorized Signatory */}
          <div className="grid grid-cols-1 gap-6 border-t border-[#E5E7EB] pt-5 text-xs sm:grid-cols-12">
            <div className="space-y-2 sm:col-span-7">
              <div className="rounded border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                  Invoice Grand Total (In Words)
                </p>
                <p className="mt-1 font-bold text-[#111827]">
                  {amountInWordsINR(order.totalAmount)}
                </p>
              </div>
              <p className="text-[11px] text-[#4B5563]">
                Declaration: We declare that this invoice shows the actual
                price of the CNC tooling goods described and that all
                particulars are true and correct. Subject to{" "}
                {siteContent.warehouseState} Jurisdiction.
              </p>
            </div>

            <div className="space-y-1.5 sm:col-span-5">
              <div className="flex justify-between text-[#4B5563]">
                <span>Gross Items Subtotal</span>
                <span className="font-mono">{formatINR(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-[#065F46]">
                  <span>Discount ({order.couponCode})</span>
                  <span className="font-mono">
                    -{formatINR(order.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>Total Taxable Value</span>
                <span className="font-mono">{formatINR(totalTaxable)}</span>
              </div>
              {isInterState ? (
                <div className="flex justify-between text-[#4B5563]">
                  <span>IGST (18%)</span>
                  <span className="font-mono">
                    {formatINR(order.igstAmount)}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-[#4B5563]">
                    <span>CGST (9%)</span>
                    <span className="font-mono">
                      {formatINR(order.cgstAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#4B5563]">
                    <span>SGST (9%)</span>
                    <span className="font-mono">
                      {formatINR(order.sgstAmount)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>Shipping &amp; Handling</span>
                <span className="font-mono">
                  {order.shippingFee === 0
                    ? "FREE"
                    : formatINR(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t-2 border-[#111827] pt-2 text-sm font-extrabold text-[#111827]">
                <span>Grand Total</span>
                <span className="font-mono">
                  {formatINR(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Authorized Signatory Footer */}
          <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-[#E5E7EB] pt-6 text-xs">
            <p className="text-[11px] text-[#6B7280]">
              Computer-generated GST Tax Invoice · Customer Care:{" "}
              {siteContent.phone}
            </p>
            <div className="text-right">
              <p className="font-bold text-[#111827]">
                For {siteContent.legalCompanyName}
              </p>
              <div className="my-4 ml-auto w-44 border-b border-dashed border-[#9CA3AF]" />
              <p className="font-semibold text-[#374151]">
                Authorized Signatory
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
