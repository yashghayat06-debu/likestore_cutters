import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, RotateCcw, FileText, ArrowRight, Truck } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Legal, GST, Return & Shipping Policies",
  description:
    "Read Likedesign Cutters privacy policy, 7-day defective replacement & refund policy, terms & conditions of sale, and Pan-India tiered shipping rates.",
  canonicalPath: "/policies",
  keywords: [
    "Likedesign Cutters policies",
    "GST tax invoice terms",
    "7-day defective replacement",
  ],
});

export default function PoliciesPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Policies", path: "/policies" },
  ]);

  return (
    <div className="bg-[#F9FAFB] py-8">
      <JsonLd data={breadcrumbJsonLd} />
      <div className="mx-auto max-w-4xl space-y-6 px-4">
        <Card>
          <CardHeader className="border-b border-[#E5E7EB] bg-[#FAF6E8]/60">
            <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-[#111827]">
              Likedesign Cutters Legal, GST &amp; Return Policies
            </h1>
            <p className="text-xs text-[#4B5563]">
              Transparent procurement terms, privacy compliance, and defective
              tool return coverage for CNC workshops across India.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 pt-6 text-sm leading-relaxed text-[#374151]">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link
                href="/policies/privacy-policy"
                className="group rounded-xl border border-[#E5E7EB] bg-white p-4 transition-all hover:border-[#FFD400] hover:shadow-sm"
              >
                <ShieldCheck className="mb-2 h-5 w-5 text-[#D97706]" />
                <h2 className="font-bold text-[#111827] group-hover:text-[#D97706]">
                  Privacy Policy
                </h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  How we protect customer GSTIN, delivery addresses, session
                  tokens, and Razorpay payment metadata.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#111827]">
                  Read full policy <ArrowRight className="h-3 w-3" />
                </span>
              </Link>

              <Link
                href="/policies/refund-cancellation"
                className="group rounded-xl border border-[#E5E7EB] bg-white p-4 transition-all hover:border-[#FFD400] hover:shadow-sm"
              >
                <RotateCcw className="mb-2 h-5 w-5 text-[#D97706]" />
                <h2 className="font-bold text-[#111827] group-hover:text-[#D97706]">
                  Refund &amp; Cancellation Policy
                </h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  7-day defective replacement guarantee, same-day cancellation
                  before dispatch, and Razorpay refund timelines.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#111827]">
                  Read full policy <ArrowRight className="h-3 w-3" />
                </span>
              </Link>

              <Link
                href="/policies/terms-conditions"
                className="group rounded-xl border border-[#E5E7EB] bg-white p-4 transition-all hover:border-[#FFD400] hover:shadow-sm"
              >
                <FileText className="mb-2 h-5 w-5 text-[#D97706]" />
                <h2 className="font-bold text-[#111827] group-hover:text-[#D97706]">
                  Terms &amp; Conditions
                </h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  GST Tax Invoice rules, B2B bulk pricing terms, tooling usage
                  safety, and Pune, Maharashtra jurisdiction.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#111827]">
                  Read full terms <ArrowRight className="h-3 w-3" />
                </span>
              </Link>

              <Link
                href="/shipping-fee"
                className="group rounded-xl border border-[#E5E7EB] bg-white p-4 transition-all hover:border-[#FFD400] hover:shadow-sm"
              >
                <Truck className="mb-2 h-5 w-5 text-[#D97706]" />
                <h2 className="font-bold text-[#111827] group-hover:text-[#D97706]">
                  Pan-India Shipping Policy
                </h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Tiered freight calculation (Free Expedited Shipping above
                  ₹2,000.00) and transit insurance terms.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#111827]">
                  View shipping tiers <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
