import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";
import {
  DEFAULT_SHIPPING_CONFIG,
  getStoreWarehouseState,
  type ShippingConfig,
} from "@/lib/gst";
import { sanitizeRazorpayPaymentLink } from "@/lib/payment-constants";
import {
  CURRENT_STORE_ADDRESS,
  normalizeLegacySiteContent,
} from "@/lib/store-address.mjs";

export interface SiteContentConfig {
  brandName: string;
  legalCompanyName: string;
  sellerGstin: string;
  warehouseState: string;
  address: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  operatingHours: string;
  announcementText: string;
  announcementCode: string;
  razorpayPaymentLink: string;
}

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  brandName: "Likedesign Cutters",
  legalCompanyName: "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
  sellerGstin: "07AABCL1234K1Z8",
  warehouseState: getStoreWarehouseState(),
  address: CURRENT_STORE_ADDRESS,
  phone: "+91-9611025054",
  email: "Thelikedesign@gmail.com",
  whatsappNumber: "919611025054",
  operatingHours: "10:00 AM to 07:00 PM Monday to Saturday",
  announcementText: "Get Rs.100 Flat Discount on your First order. Use code:",
  announcementCode: "FIRST100",
  razorpayPaymentLink: sanitizeRazorpayPaymentLink(
    process.env.RAZORPAY_PAYMENT_LINK
  ),
};

export async function getShippingConfig(): Promise<ShippingConfig> {
  try {
    const row = await prisma.storeSetting.findUnique({
      where: { key: "shipping_config" },
    });
    if (!row) return DEFAULT_SHIPPING_CONFIG;
    const parsed = safeJsonParse<Partial<ShippingConfig>>(row.valueJson, {});
    return {
      tier1Max:
        typeof parsed.tier1Max === "number" && parsed.tier1Max >= 0
          ? parsed.tier1Max
          : DEFAULT_SHIPPING_CONFIG.tier1Max,
      baseFeeUnder500:
        typeof parsed.baseFeeUnder500 === "number" &&
        parsed.baseFeeUnder500 >= 0
          ? parsed.baseFeeUnder500
          : DEFAULT_SHIPPING_CONFIG.baseFeeUnder500,
      midTierFee:
        typeof parsed.midTierFee === "number" && parsed.midTierFee >= 0
          ? parsed.midTierFee
          : DEFAULT_SHIPPING_CONFIG.midTierFee,
      freeThreshold:
        typeof parsed.freeThreshold === "number" && parsed.freeThreshold >= 0
          ? parsed.freeThreshold
          : DEFAULT_SHIPPING_CONFIG.freeThreshold,
      standardLabel:
        parsed.standardLabel?.trim() || DEFAULT_SHIPPING_CONFIG.standardLabel,
      freeLabel: parsed.freeLabel?.trim() || DEFAULT_SHIPPING_CONFIG.freeLabel,
    };
  } catch {
    return DEFAULT_SHIPPING_CONFIG;
  }
}

export async function getSiteContentConfig(): Promise<SiteContentConfig> {
  try {
    const row = await prisma.storeSetting.findUnique({
      where: { key: "site_content" },
    });
    if (!row) return DEFAULT_SITE_CONTENT;
    const parsed = safeJsonParse<Partial<SiteContentConfig>>(row.valueJson, {});
    const normalizedLocation = normalizeLegacySiteContent(parsed);
    return {
      brandName: parsed.brandName?.trim() || DEFAULT_SITE_CONTENT.brandName,
      legalCompanyName:
        parsed.legalCompanyName?.trim() ||
        DEFAULT_SITE_CONTENT.legalCompanyName,
      sellerGstin:
        parsed.sellerGstin?.trim() || DEFAULT_SITE_CONTENT.sellerGstin,
      warehouseState:
        normalizedLocation.warehouseState || DEFAULT_SITE_CONTENT.warehouseState,
      address: normalizedLocation.address,
      phone: parsed.phone?.trim() || DEFAULT_SITE_CONTENT.phone,
      email: parsed.email?.trim() || DEFAULT_SITE_CONTENT.email,
      whatsappNumber:
        parsed.whatsappNumber?.trim() || DEFAULT_SITE_CONTENT.whatsappNumber,
      operatingHours:
        parsed.operatingHours?.trim() || DEFAULT_SITE_CONTENT.operatingHours,
      announcementText:
        parsed.announcementText?.trim() ||
        DEFAULT_SITE_CONTENT.announcementText,
      announcementCode:
        parsed.announcementCode?.trim() ||
        DEFAULT_SITE_CONTENT.announcementCode,
      razorpayPaymentLink: sanitizeRazorpayPaymentLink(
        parsed.razorpayPaymentLink
      ),
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export async function getActiveHeroBanners() {
  try {
    return await prisma.heroBanner.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    return [];
  }
}
