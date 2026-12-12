import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { getRazorpayConfig } from "@/lib/razorpay";
import { getEmailProviderStatus } from "@/lib/email";
import { getStorageProviderStatus } from "@/lib/upload-storage";
import { getShippingConfig, getSiteContentConfig } from "@/lib/store-settings";
import { SettingsManagerClient } from "@/components/admin/settings-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdminPage("/admin/settings");

  const [banners, shippingConfig, siteContent] = await Promise.all([
    prisma.heroBanner.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    }),
    getShippingConfig(),
    getSiteContentConfig(),
  ]);

  const rzp = getRazorpayConfig();
  const email = getEmailProviderStatus();
  const storage = getStorageProviderStatus();

  return (
    <SettingsManagerClient
      initialBanners={banners.map((b) => ({
        id: b.id,
        badge: b.badge,
        title: b.title,
        subtitle: b.subtitle,
        ctaLabel: b.ctaLabel,
        ctaHref: b.ctaHref,
        secondaryLabel: b.secondaryLabel ?? "",
        secondaryHref: b.secondaryHref ?? "",
        imageUrl: b.imageUrl,
        themeBg: b.themeBg,
        displayOrder: b.displayOrder,
        isActive: b.isActive,
      }))}
      initialShipping={shippingConfig}
      initialContent={siteContent}
      providerStatus={{
        razorpayConfigured: rzp.isConfigured,
        razorpayMode: rzp.mode,
        razorpayMaskedKey: rzp.maskedKeyId,
        razorpayWebhookConfigured: Boolean(rzp.webhookSecret),
        emailProvider: email.provider,
        emailConfigured: email.configured,
        storageProvider: storage.provider,
      }}
    />
  );
}
