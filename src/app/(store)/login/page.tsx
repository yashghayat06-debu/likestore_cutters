import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginClient } from "@/components/store/login-client";
import { buildSeoMetadata } from "@/lib/seo";

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export const metadata: Metadata = buildSeoMetadata({
  title: "Customer Login & Registration",
  description:
    "Sign in or register your Likedesign Cutters B2B/B2C account to manage GSTIN billing details, track shipments, and access order invoices.",
  canonicalPath: "/login",
  noIndex: true,
  follow: false,
  noCache: true,
});

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  if (params.redirect && params.redirect.startsWith("/admin")) {
    redirect(`/admin/login?redirect=${encodeURIComponent(params.redirect)}`);
  }

  const session = await getSession();
  const targetRedirect =
    params.redirect &&
    params.redirect.startsWith("/") &&
    !params.redirect.startsWith("//") &&
    !params.redirect.startsWith("/login")
      ? params.redirect
      : "/account";

  if (session && session.role === "CUSTOMER") {
    redirect(targetRedirect);
  }

  const adminSessionNotice =
    session && session.role === "ADMIN"
      ? `Currently signed in as Administrator (${session.email}). Open the Admin Portal or sign out to sign in with a Customer account.`
      : null;

  return (
    <LoginClient
      redirectTo={targetRedirect}
      adminNotice={adminSessionNotice}
    />
  );
}
