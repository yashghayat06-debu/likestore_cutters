import type { Metadata } from "next";
import { ResetPasswordClient } from "@/components/store/reset-password-client";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Set New Password",
  description:
    "Set a new password for your Likedesign Cutters industrial tooling account.",
  canonicalPath: "/reset-password",
  noIndex: true,
  follow: false,
  noCache: true,
});

export default function ResetPasswordPage() {
  return <ResetPasswordClient />;
}
