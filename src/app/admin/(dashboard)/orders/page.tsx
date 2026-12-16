import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import {
  OrdersManagerClient,
  type AdminOrderRow,
} from "@/components/admin/orders-manager-client";

export const dynamic = "force-dynamic";

interface AdminOrdersPageProps {
  searchParams: Promise<{ orderNumber?: string }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  await requireAdminPage("/admin/orders");

  const params = await searchParams;
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: {
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          provider: true,
          gatewayOrderId: true,
          gatewayPaymentId: true,
          status: true,
          method: true,
        },
      },
    },
  });

  const serialized: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    shippingAddressJson: o.shippingAddressJson,
    companyName: o.companyName,
    gstin: o.gstin,
    subtotal: o.subtotal,
    discountAmount: o.discountAmount,
    shippingFee: o.shippingFee,
    cgstAmount: o.cgstAmount,
    sgstAmount: o.sgstAmount,
    igstAmount: o.igstAmount,
    totalAmount: o.totalAmount,
    refundedAmount: o.refundedAmount,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    fulfillmentStatus: o.fulfillmentStatus,
    courierName: o.courierName,
    awbNumber: o.awbNumber,
    couponCode: o.couponCode,
    createdAt: o.createdAt.toISOString(),
    payments: o.payments,
    items: o.items.map((item) => ({
      id: item.id,
      titleSnapshot: item.titleSnapshot,
      variantSnapshot: item.variantSnapshot,
      skuSnapshot: item.skuSnapshot,
      hsnSnapshot: item.hsnSnapshot,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
  }));

  return (
    <OrdersManagerClient
      initialOrders={serialized}
      initialOrderNumber={params.orderNumber ?? null}
    />
  );
}
