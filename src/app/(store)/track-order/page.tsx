import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { TrackOrderClient } from "@/components/store/track-order-client";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Track Your Order & AWB Shipment Status",
  description:
    "Track your Likedesign Cutters CNC tooling shipment in real time using your Order ID (#LSC1001) or BlueDart / Delhivery / DTDC AWB tracking number.",
  canonicalPath: "/track-order",
  keywords: [
    "track Likedesign Cutters order",
    "AWB shipment tracking",
    "CNC tool dispatch status",
  ],
});

export default function TrackOrderPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Track Order", path: "/track-order" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <TrackOrderClient />
    </>
  );
}
