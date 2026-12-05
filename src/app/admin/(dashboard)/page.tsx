import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { roundCurrency } from "@/lib/format";
import {
  AdminOverviewClient,
  type LowStockVariantRow,
  type OverviewOrderRow,
} from "@/components/admin/admin-overview-client";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminPage("/admin");

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [orders, lowStockVariantsRaw, lowStockCount, inquiries] =
    await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          items: { select: { id: true } },
        },
      }),
      prisma.productVariant.findMany({
        where: { stockQty: { lt: 10 } },
        orderBy: [{ stockQty: "asc" }, { sku: "asc" }],
        take: 15,
        include: {
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
        },
      }),
      prisma.productVariant.count({
        where: { stockQty: { lt: 5 } },
      }),
      prisma.wholesaleInquiry.findMany({
        select: { id: true, status: true },
      }),
    ]);

  const activeOrders = orders.filter(
    (o) => o.fulfillmentStatus !== "CANCELLED"
  );
  const totalRevenue = roundCurrency(
    activeOrders.reduce((sum, o) => sum + o.totalAmount, 0)
  );
  const paidRevenue = roundCurrency(
    activeOrders
      .filter((o) => o.paymentStatus === "PAID")
      .reduce((sum, o) => sum + o.totalAmount, 0)
  );
  const ordersToday = activeOrders.filter(
    (o) => o.createdAt >= startOfToday
  ).length;

  const openRfqsCount = inquiries.filter((i) => i.status !== "CLOSED").length;
  const newRfqsCount = inquiries.filter((i) => i.status === "NEW").length;

  const recentOrders: OverviewOrderRow[] = orders.slice(0, 8).map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    companyName: o.companyName,
    gstin: o.gstin,
    totalAmount: o.totalAmount,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    fulfillmentStatus: o.fulfillmentStatus,
    itemCount: o.items.length,
    createdAt: o.createdAt.toISOString(),
  }));

  const lowStockVariants: LowStockVariantRow[] = lowStockVariantsRaw.map(
    (v) => ({
      id: v.id,
      sku: v.sku,
      optionName: v.optionName,
      optionValue: v.optionValue,
      price: v.price,
      mrp: v.mrp,
      stockQty: v.stockQty,
      productId: v.product.id,
      productTitle: v.product.title,
      productSlug: v.product.slug,
    })
  );

  return (
    <AdminOverviewClient
      kpis={{
        totalRevenue,
        paidRevenue,
        ordersToday,
        totalOrders: activeOrders.length,
        lowStockCount,
        openRfqsCount,
        newRfqsCount,
      }}
      recentOrders={recentOrders}
      lowStockVariants={lowStockVariants}
    />
  );
}
