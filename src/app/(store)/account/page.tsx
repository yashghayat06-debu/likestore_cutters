import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DEFAULT_PRODUCT_IMAGE, safeJsonParse } from "@/lib/format";
import {
  AccountDashboardClient,
  type AccountOrder,
} from "@/components/store/account-dashboard-client";
import { buildSeoMetadata } from "@/lib/seo";
import type { ProductCardData } from "@/types/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildSeoMetadata({
  title: "My Account & Order History",
  description:
    "Manage your saved shipping addresses, B2B GSTIN profile, tooling wishlist, and past order invoices on Likedesign Cutters.",
  canonicalPath: "/account",
  noIndex: true,
  follow: false,
  noCache: true,
});

export default async function AccountPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?redirect=/account");
  }

  const [user, wishlistRows] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.userId },
      include: {
        addresses: {
          orderBy: [{ isDefault: "desc" }, { id: "asc" }],
        },
        orders: {
          orderBy: { createdAt: "desc" },
          include: {
            items: {
              include: {
                product: {
                  select: {
                    slug: true,
                    imagesJson: true,
                    vendorTag: true,
                    gstRate: true,
                  },
                },
                variant: {
                  select: {
                    optionName: true,
                    mrp: true,
                    stockQty: true,
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.wishlistItem.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          include: {
            brand: { select: { name: true, slug: true } },
            category: { select: { name: true, slug: true } },
            variants: { orderBy: { price: "asc" } },
          },
        },
      },
    }),
  ]);

  if (!user) {
    redirect("/login?redirect=/account");
  }

  const serializedOrders: AccountOrder[] = user.orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    shippingFee: order.shippingFee,
    cgstAmount: order.cgstAmount,
    sgstAmount: order.sgstAmount,
    igstAmount: order.igstAmount,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    courierName: order.courierName,
    awbNumber: order.awbNumber,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => {
      const imgs = item.product
        ? safeJsonParse<string[]>(item.product.imagesJson, [])
        : [];
      return {
        id: item.id,
        productId: item.productId,
        variantId: item.variantId,
        titleSnapshot: item.titleSnapshot,
        variantSnapshot: item.variantSnapshot,
        skuSnapshot: item.skuSnapshot,
        hsnSnapshot: item.hsnSnapshot,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
        productSlug: item.product?.slug ?? null,
        imageUrl: imgs[0] ?? DEFAULT_PRODUCT_IMAGE,
        vendorTag: item.product?.vendorTag ?? "Likedesign Cutters",
        gstRate: item.product?.gstRate ?? 18,
        optionName: item.variant?.optionName ?? "Option",
        mrp: item.variant?.mrp ?? item.unitPrice,
        stockQty: item.variant?.stockQty ?? 0,
      };
    }),
  }));

  const serializedWishlist: ProductCardData[] = wishlistRows.map((row) => ({
    id: row.product.id,
    slug: row.product.slug,
    skuPrefix: row.product.skuPrefix,
    title: row.product.title,
    vendorTag: row.product.vendorTag,
    hsnCode: row.product.hsnCode,
    gstRate: row.product.gstRate,
    imagesJson: row.product.imagesJson,
    documentsJson: row.product.documentsJson,
    isNewArrival: row.product.isNewArrival,
    isFeatured: row.product.isFeatured,
    rating: row.product.rating,
    reviewCount: row.product.reviewCount,
    brand: row.product.brand,
    category: row.product.category,
    variants: row.product.variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      sku: v.sku,
      optionName: v.optionName,
      optionValue: v.optionValue,
      price: v.price,
      mrp: v.mrp,
      stockQty: v.stockQty,
    })),
  }));

  return (
    <AccountDashboardClient
      initialUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyName: user.companyName,
        gstin: user.gstin,
        emailVerified: Boolean(user.emailVerifiedAt),
        phoneVerified: Boolean(user.phoneVerifiedAt),
      }}
      initialAddresses={user.addresses}
      initialOrders={serializedOrders}
      initialWishlist={serializedWishlist}
    />
  );
}
