import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Admin Operations Portal",
  description:
    "Internal store administration portal for Likedesign Cutters inventory, orders, GST settings, and B2B RFQs.",
  noIndex: true,
  follow: false,
  noCache: true,
});

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPage("/admin");

  return (
    <AdminShell adminName={session.name} adminEmail={session.email}>
      {children}
    </AdminShell>
  );
}
