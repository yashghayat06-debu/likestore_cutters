import type { Metadata } from "next";
import { ForgotPasswordClient } from "@/components/store/forgot-password-client";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Forgot Password",
  description:
    "Request a secure password reset link for your Likedesign Cutters customer account.",
  canonicalPath: "/forgot-password",
  noIndex: true,
  follow: false,
  noCache: true,
});

export default function ForgotPasswordPage() {
  return <ForgotPasswordClient />;
}
