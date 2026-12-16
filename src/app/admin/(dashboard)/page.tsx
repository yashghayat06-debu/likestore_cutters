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

  const [orders, lowStockVariantsRaw, lowStockCount, inquiries, totalCustomers, recentAuditLogs] =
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
      prisma.user.count({
        where: { role: "CUSTOMER" },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          actorEmail: true,
          action: true,
          entityType: true,
          entityId: true,
          createdAt: true,
        },
      }),
    ]);

  const activeOrders = orders.filter(
    (o) =>
      o.fulfillmentStatus !== "CANCELLED" &&
      o.fulfillmentStatus !== "PENDING_PAYMENT" &&
      o.paymentStatus !== "FAILED"
  );
  const totalRevenue = roundCurrency(
    activeOrders.reduce((sum, o) => sum + o.totalAmount, 0)
  );
  const paidRevenue = roundCurrency(
    activeOrders
      .filter((o) => o.paymentStatus === "PAID" || o.paymentStatus === "PARTIALLY_REFUNDED")
      .reduce((sum, o) => sum + o.totalAmount, 0)
  );
  const refundedRevenue = roundCurrency(
    orders.reduce((sum, o) => sum + o.refundedAmount, 0)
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
        refundedRevenue,
        ordersToday,
        totalOrders: activeOrders.length,
        totalCustomers,
        lowStockCount,
        openRfqsCount,
        newRfqsCount,
      }}
      recentOrders={recentOrders}
      lowStockVariants={lowStockVariants}
      recentAuditLogs={recentAuditLogs.map((log) => ({
        id: log.id,
        actorEmail: log.actorEmail,
        action: log.action,
        entityType: log.entityType,
        createdAt: log.createdAt.toISOString(),
      }))}
    />
  );
}
