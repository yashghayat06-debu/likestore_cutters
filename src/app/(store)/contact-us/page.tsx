import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { ContactUsClient } from "@/components/store/contact-us-client";
import { buildBreadcrumbJsonLd, buildSeoMetadata, toAbsoluteUrl } from "@/lib/seo";
import { getSiteContentConfig } from "@/lib/store-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildSeoMetadata({
  title: "Contact Us & Technical Tooling Support",
  description:
    "Reach the Likedesign Cutters sales and technical desk in Pune, Maharashtra (+91-9611025054, Thelikedesign@gmail.com) for carbide grade guidance, order updates, and GST invoices.",
  canonicalPath: "/contact-us",
  keywords: [
    "Likedesign Cutters contact",
    "CNC tooling helpline India",
    "Pune industrial tool support",
  ],
});

export default async function ContactUsPage() {
  const siteContent = await getSiteContentConfig();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact-us" },
  ]);

  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Likedesign Cutters Support",
    url: toAbsoluteUrl("/contact-us"),
  };

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd, contactJsonLd]} />
      <ContactUsClient
        legalCompanyName={siteContent.legalCompanyName}
        address={siteContent.address}
        phone={siteContent.phone}
        email={siteContent.email}
        whatsappNumber={siteContent.whatsappNumber}
        operatingHours={siteContent.operatingHours}
      />
    </>
  );
}
