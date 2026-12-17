import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminLoginClient } from "@/components/admin/admin-login-client";
import { buildSeoMetadata } from "@/lib/seo";

interface AdminLoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export const metadata: Metadata = buildSeoMetadata({
  title: "Admin Login — Operations Portal",
  description: "Authorized administrator sign-in for Likedesign Cutters Operations Portal.",
  canonicalPath: "/admin/login",
  noIndex: true,
  follow: false,
  noCache: true,
});

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const session = await getSession();
  const params = await searchParams;
  const targetRedirect =
    params.redirect &&
    params.redirect.startsWith("/admin") &&
    !params.redirect.startsWith("/admin/login")
      ? params.redirect
      : "/admin";

  if (session?.role === "ADMIN") {
    redirect(targetRedirect);
  }

  const nonAdminNotice = session
    ? `Signed in as ${session.email} (${session.role}). Administrator privileges are required to access ${targetRedirect}.`
    : null;

  return (
    <AdminLoginClient
      redirectTo={targetRedirect}
      nonAdminNotice={nonAdminNotice}
    />
  );
}
