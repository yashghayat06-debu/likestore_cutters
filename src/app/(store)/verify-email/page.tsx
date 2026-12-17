import type { Metadata } from "next";
import { VerifyEmailClient } from "@/components/store/verify-email-client";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Verify Email Address",
  description:
    "Verify your email address for Likestore Cutters order notifications and GST invoices.",
  canonicalPath: "/verify-email",
  noIndex: true,
  follow: false,
  noCache: true,
});

export default function VerifyEmailPage() {
  return <VerifyEmailClient />;
}
