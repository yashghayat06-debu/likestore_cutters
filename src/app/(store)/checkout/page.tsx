import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getRazorpayConfig } from "@/lib/razorpay";
import { buildSeoMetadata } from "@/lib/seo";
import { getShippingConfig, getSiteContentConfig } from "@/lib/store-settings";
import { CheckoutClient } from "@/components/store/checkout-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildSeoMetadata({
  title: "Secure GST Checkout",
  description:
    "Complete your CNC tooling order with Razorpay UPI/Cards, Cash on Delivery, tiered shipping calculation, and 18% GST B2B/B2C tax invoicing.",
  canonicalPath: "/checkout",
  noIndex: true,
  follow: false,
  noCache: true,
});

export default async function CheckoutPage() {
  const [session, rzpConfig, shippingConfig, siteContent] = await Promise.all([
    getSession(),
    Promise.resolve(getRazorpayConfig()),
    getShippingConfig(),
    getSiteContentConfig(),
  ]);

  const razorpayStatus = {
    isConfigured: rzpConfig.isConfigured,
    mode: rzpConfig.mode,
  };

  if (!session) {
    return (
      <CheckoutClient
        initialUser={null}
        savedAddresses={[]}
        razorpayStatus={razorpayStatus}
        paymentLink={siteContent.razorpayPaymentLink}
        shippingConfig={shippingConfig}
        warehouseState={siteContent.warehouseState}
      />
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      companyName: true,
      gstin: true,
      addresses: {
        orderBy: [{ isDefault: "desc" }, { id: "asc" }],
      },
    },
  });

  return (
    <CheckoutClient
      initialUser={
        user
          ? {
              id: user.id,
              name: user.name,
              email: user.email,
              phone: user.phone,
              companyName: user.companyName,
              gstin: user.gstin,
            }
          : null
      }
      savedAddresses={user?.addresses ?? []}
      razorpayStatus={razorpayStatus}
      paymentLink={siteContent.razorpayPaymentLink}
      shippingConfig={shippingConfig}
      warehouseState={siteContent.warehouseState}
    />
  );
}
