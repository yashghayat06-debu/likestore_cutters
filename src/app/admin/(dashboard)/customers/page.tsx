import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import {
  CustomersManagerClient,
  type AdminCustomerRow,
} from "@/components/admin/customers-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireAdminPage("/admin/customers");

  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      companyName: true,
      gstin: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
      isActive: true,
      createdAt: true,
      orders: {
        where: {
          fulfillmentStatus: { notIn: ["CANCELLED", "PENDING_PAYMENT"] },
          paymentStatus: { not: "FAILED" },
        },
        select: { totalAmount: true },
      },
    },
  });

  const serialized: AdminCustomerRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    companyName: u.companyName,
    gstin: u.gstin,
    emailVerified: Boolean(u.emailVerifiedAt),
    phoneVerified: Boolean(u.phoneVerifiedAt),
    isActive: u.isActive,
    orderCount: u.orders.length,
    totalSpend: u.orders.reduce((sum, o) => sum + o.totalAmount, 0),
    createdAt: u.createdAt.toISOString(),
  }));

  return <CustomersManagerClient initialCustomers={serialized} />;
}
