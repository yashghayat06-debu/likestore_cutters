import { StoreHeader } from "@/components/store/store-header";
import { TrustStrip } from "@/components/store/trust-strip";
import { StoreFooter } from "@/components/store/store-footer";
import { MobileBottomNav } from "@/components/store/mobile-bottom-nav";
import { WhatsAppWidget } from "@/components/store/whatsapp-widget";
import { JsonLd } from "@/components/seo/json-ld";
import { getAllBrands, getMegaMenuCategories } from "@/lib/catalog";
import { getSession } from "@/lib/auth";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo";
import { getShippingConfig, getSiteContentConfig } from "@/lib/store-settings";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, brands, session, siteContent, shippingConfig] = await Promise.all([
    getMegaMenuCategories(),
    getAllBrands(),
    getSession(),
    getSiteContentConfig(),
    getShippingConfig(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111827] pb-16 lg:pb-0 print:pb-0">
      <JsonLd
        data={[
          buildOrganizationJsonLd(siteContent),
          buildWebSiteJsonLd(siteContent.brandName),
        ]}
      />
      <StoreHeader
        categories={categories}
        brands={brands}
        userName={session?.name ?? null}
        userRole={session?.role ?? null}
        announcementText={siteContent.announcementText}
        announcementCode={siteContent.announcementCode}
        phone={siteContent.phone}
        shippingConfig={shippingConfig}
        warehouseState={siteContent.warehouseState}
      />
      <main className="flex-1">{children}</main>
      <TrustStrip />
      <StoreFooter
        address={siteContent.address}
        phone={siteContent.phone}
        email={siteContent.email}
        whatsappNumber={siteContent.whatsappNumber}
        operatingHours={siteContent.operatingHours}
        paymentLink={siteContent.razorpayPaymentLink}
      />
      <WhatsAppWidget whatsappNumber={siteContent.whatsappNumber} />
      <MobileBottomNav
        userName={session?.name ?? null}
        userRole={session?.role ?? null}
      />
    </div>
  );
}
