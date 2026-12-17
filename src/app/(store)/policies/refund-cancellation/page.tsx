import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "Pre-dispatch 100% order cancellation before 4:00 PM IST, 7-day defective & transit-damage replacement guarantee, and Razorpay / COD refund timelines.",
  canonicalPath: "/policies/refund-cancellation",
  keywords: [
    "refund policy",
    "order cancellation",
    "7-day defective tool replacement",
  ],
});

export default function RefundCancellationPolicyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Policies", path: "/policies" },
    {
      name: "Refund & Cancellation Policy",
      path: "/policies/refund-cancellation",
    },
  ]);

  return (
    <div className="bg-[#F9FAFB] py-8">
      <JsonLd data={breadcrumbJsonLd} />
      <div className="mx-auto max-w-4xl space-y-5 px-4">
        <Link
          href="/policies"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] hover:text-[#D97706]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Legal Policies
        </Link>

        <Card>
          <CardHeader className="border-b border-[#E5E7EB] bg-[#FAF6E8]/60">
            <h1 className="flex items-center gap-2 text-2xl font-extrabold leading-snug tracking-tight text-[#111827]">
              <RotateCcw className="h-6 w-6 text-[#D97706]" />
              Refund &amp; Cancellation Policy
            </h1>
            <p className="text-xs text-[#4B5563]">
              Clear timelines for pre-dispatch cancellations, defective tool
              replacements, and online refunds.
            </p>
          </CardHeader>
          <CardContent className="space-y-4 pt-6 text-sm leading-relaxed text-[#374151]">
            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                1. Order Cancellation (Before Dispatch)
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                Orders may be cancelled for a 100% refund any time before AWB
                pickup (status Pending or Confirmed). Contact our support team
                via{" "}
                <Link href="/contact-us" className="font-semibold underline">
                  Contact Us
                </Link>{" "}
                with your #LSC order number before 4:00 PM IST same day.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                2. 7-Day Defective &amp; Transit-Damage Replacement
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                If any cutting tool, collet, holder, or gauge arrives damaged or
                with manufacturing defects, report it within 7 calendar days of
                delivery with unboxing photos. Sealed carbide insert packs with
                tampered boxes or used/chipped cutting edges due to machine crash
                are ineligible.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                3. Refund Processing Timelines
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                Approved refunds for UPI, cards, and netbanking orders are
                initiated through Razorpay within 2 business days and credit back
                to the original payment source in 5–7 working days. COD order
                refunds are transferred via NEFT/IMPS upon bank verification.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
