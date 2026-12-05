import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import {
  WholesaleManagerClient,
  type AdminWholesaleRow,
} from "@/components/admin/wholesale-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminWholesalePage() {
  await requireAdminPage("/admin/wholesale");

  const inquiries = await prisma.wholesaleInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  const serialized: AdminWholesaleRow[] = inquiries.map((i) => ({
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

  return <WholesaleManagerClient initialInquiries={serialized} />;
}
