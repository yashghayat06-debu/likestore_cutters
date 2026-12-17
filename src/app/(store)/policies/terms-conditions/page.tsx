import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Terms & Conditions of Sale",
  description:
    "B2B & retail trade terms, INR pricing with 18% GST tax invoicing, industrial machining safety guidelines, and Pune, Maharashtra jurisdiction.",
  canonicalPath: "/policies/terms-conditions",
  keywords: [
    "terms and conditions",
    "B2B GST invoice terms",
    "Likedesign Cutters legal terms",
  ],
});

export default function TermsConditionsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Policies", path: "/policies" },
    { name: "Terms & Conditions", path: "/policies/terms-conditions" },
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
              <FileText className="h-6 w-6 text-[#D97706]" />
              Terms &amp; Conditions of Sale
            </h1>
            <p className="text-xs text-[#4B5563]">
              Likedesign Cutters Industrial Tooling Pvt. Ltd. · B2B &amp; Retail
              Trade Terms
            </p>
          </CardHeader>
          <CardContent className="space-y-4 pt-6 text-sm leading-relaxed text-[#374151]">
            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                1. Pricing, GST &amp; Tax Invoicing
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                All prices listed on Likedesign Cutters are in Indian Rupees
                (INR) inclusive of applicable 18% GST unless explicitly marked.
                Buyers claiming B2B GST Input Tax Credit must enter a valid
                15-character GSTIN prior to order confirmation.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                2. Industrial Machining Safety &amp; Usage
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                High-RPM solid carbide endmills, boring bars, and collet chucks
                must be operated strictly within manufacturer cutting-speed,
                torque, and safety-guard specifications. Liability under any
                circumstance is limited strictly to tool replacement or purchase
                price refund.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                3. Jurisdiction &amp; Governing Law
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                All transactions are governed by the laws of India, with
                exclusive jurisdiction resting with the competent courts of Pune,
                Maharashtra, India.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
