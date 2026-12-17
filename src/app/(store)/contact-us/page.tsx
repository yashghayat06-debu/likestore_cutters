import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { ContactUsClient } from "@/components/store/contact-us-client";
import { buildBreadcrumbJsonLd, buildSeoMetadata, toAbsoluteUrl } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Contact Us & Technical Tooling Support",
  description:
    "Reach the Likestore Cutters sales and technical desk in New Delhi (+91-9611025054, Thelikedesign@gmail.com) for carbide grade guidance, order updates, and GST invoices.",
  canonicalPath: "/contact-us",
  keywords: [
    "Likestore Cutters contact",
    "CNC tooling helpline India",
    "New Delhi industrial tool support",
  ],
});

export default function ContactUsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact-us" },
  ]);

  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Likestore Cutters Support",
    url: toAbsoluteUrl("/contact-us"),
  };

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd, contactJsonLd]} />
      <ContactUsClient />
    </>
  );
}
