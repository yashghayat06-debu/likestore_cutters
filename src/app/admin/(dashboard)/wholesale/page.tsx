import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import {
  WholesaleManagerClient,
  type AdminContactTicketRow,
  type AdminWholesaleRow,
} from "@/components/admin/wholesale-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminWholesalePage() {
  await requireAdminPage("/admin/wholesale");

  const [inquiries, tickets] = await Promise.all([
    prisma.wholesaleInquiry.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactTicket.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const serializedInquiries: AdminWholesaleRow[] = inquiries.map((i) => ({
    id: i.id,
    contactName: i.contactName,
    companyName: i.companyName,
    gstin: i.gstin,
    phone: i.phone,
    email: i.email,
    requirementsText: i.requirementsText,
    status: i.status,
    createdAt: i.createdAt.toISOString(),
  }));

  const serializedTickets: AdminContactTicketRow[] = tickets.map((t) => ({
    id: t.id,
    ticketNumber: t.ticketNumber,
    name: t.name,
    email: t.email,
    phone: t.phone,
    orderNumber: t.orderNumber,
    subject: t.subject,
    message: t.message,
    status: t.status,
    createdAt: t.createdAt.toISOString(),
  }));

  return (
    <WholesaleManagerClient
      initialInquiries={serializedInquiries}
      initialTickets={serializedTickets}
    />
  );
}
