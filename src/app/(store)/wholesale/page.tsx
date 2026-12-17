import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { WholesaleClient } from "@/components/store/wholesale-client";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "B2B Wholesale & Bulk CNC Tooling RFQ",
  description:
    "Request bulk B2B quotations for CNC carbide inserts, DIN6499B ER collets, solid carbide endmills, and metrology instruments with volume slabs and 18% GST Input Tax Credit.",
  canonicalPath: "/wholesale",
  keywords: [
    "wholesale CNC cutting tools India",
    "bulk carbide insert quotation",
    "B2B RFQ industrial tooling",
    "18% GST ITC wholesale",
  ],
});

export default function WholesalePage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Wholesale RFQ", path: "/wholesale" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <WholesaleClient />
    </>
  );
}
