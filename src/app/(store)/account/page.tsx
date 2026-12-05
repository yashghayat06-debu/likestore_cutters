import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/format";
import {
  AccountDashboardClient,
  type AccountOrder,
} from "@/components/store/account-dashboard-client";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?redirect=/account");
  }

  const user = await prisma.user.findUnique({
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
  });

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
      const imgs = safeJsonParse<string[]>(item.product.imagesJson, []);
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
        productSlug: item.product.slug,
        imageUrl: imgs[0] ?? "/images/tools/er32-precision-collet.svg",
        vendorTag: item.product.vendorTag,
        gstRate: item.product.gstRate,
        optionName: item.variant.optionName,
        mrp: item.variant.mrp,
        stockQty: item.variant.stockQty,
      };
    }),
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
      }}
      initialAddresses={user.addresses}
      initialOrders={serializedOrders}
    />
  );
}
