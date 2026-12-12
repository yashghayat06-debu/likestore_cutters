import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-4xl space-y-5 px-4">
        <Link
          href="/policies"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] hover:text-[#D97706]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Legal Policies
        </Link>

        <Card>
          <CardHeader className="border-b border-[#E5E7EB] bg-[#FAF6E8]/60">
            <CardTitle className="flex items-center gap-2 text-2xl font-extrabold text-[#111827]">
              <ShieldCheck className="h-6 w-6 text-[#D97706]" />
              Privacy Policy
            </CardTitle>
            <p className="text-xs text-[#4B5563]">
              Likestore Cutters Industrial Tooling Pvt. Ltd. · Effective
              December 2026
            </p>
          </CardHeader>
          <CardContent className="space-y-4 pt-6 text-sm leading-relaxed text-[#374151]">
            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                1. Information We Collect
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                When you register an account, request a wholesale quote, or
                place an order at Likestore Cutters, we collect your name,
                company name, optional 15-character GSTIN, delivery address,
                email address, and Indian mobile phone number solely to fulfill
                orders, issue GST-compliant invoices, and notify you of shipment
                updates.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                2. Payment Card &amp; UPI Security
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                Likestore Cutters never stores debit card, credit card, CVV, or
                UPI PIN credentials on our servers. Online transactions are
                processed through PCI-DSS compliant Razorpay Checkout with
                server-side HMAC signature verification.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                3. Cookies &amp; Authentication
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                We use signed HTTP-only session cookies to maintain secure
                customer sign-in and cart persistence. Passwords are hashed
                using cryptographic bcrypt and are never accessible in plain
                text.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-[#111827]">
                4. Data Requests &amp; Grievance Officer
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                For account deletion or data correction inquiries, email{" "}
                <a
                  href="mailto:support@likestorecutters.in"
                  className="font-semibold text-[#111827] underline"
                >
                  support@likestorecutters.in
                </a>{" "}
                or call +91-11-4500-8800 (Monday to Saturday, 10:00 AM – 7:00 PM
                IST).
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
