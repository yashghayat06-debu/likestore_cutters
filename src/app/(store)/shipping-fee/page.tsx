import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { ShippingFeeClient } from "@/components/store/shipping-fee-client";
import { SHIPPING_FAQS } from "@/lib/faq-data";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSeoMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Pan-India Shipping Fee Tiers & Insured Delivery Policy",
  description:
    "Deterministic shipping across India: ₹ 100.00 up to ₹ 500, ₹ 50.00 for ₹ 500.01–₹ 2,000, and FREE Expedited Shipping above ₹ 2,000.00 with same-day dispatch before 4 PM IST.",
  canonicalPath: "/shipping-fee",
  keywords: [
    "Likedesign Cutters shipping fee",
    "free CNC tool shipping India",
    "BlueDart Delhivery industrial dispatch",
  ],
});

export default function ShippingFeePage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shipping Policy", path: "/shipping-fee" },
  ]);

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd, buildFaqJsonLd(SHIPPING_FAQS)]} />
      <ShippingFeeClient />
    </>
  );
}
