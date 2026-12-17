"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  PhoneCall,
  Mail,
  CheckCircle2,
  Send,
  Clock,
  MessageCircle,
} from "lucide-react";

import { formatPaymentMethodLabel, OWNER_RAZORPAY_PAYMENT_LINK } from "@/lib/payment-constants";

interface StoreFooterProps {
  address?: string;
  phone?: string;
  email?: string;
  whatsappNumber?: string;
  operatingHours?: string;
  paymentLink?: string;
}

const PAYMENT_METHODS = [
  "UPI",
  "Visa",
  "Mastercard",
  "RuPay",
  "Paytm",
  "PhonePe",
  "BHIM",
  "NetBanking",
  "Razorpay",
  "Razorpay.me",
  "Cash on Delivery",
];

export function StoreFooter({
  address = "B-410, 4th Floor, Jasmin Spring Garden, Phase II, Gat No. 191, Borhadewadi, Moshi, Alandi, Pune, Maharashtra - 412105",
  phone = "+91-9611025054",
  email = "Thelikedesign@gmail.com",
  whatsappNumber = "919611025054",
  operatingHours = "10:00 AM to 07:00 PM Monday to Saturday",
  paymentLink = OWNER_RAZORPAY_PAYMENT_LINK,
}: StoreFooterProps) {
  const [subEmail, setSubEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subEmail }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Invalid email address");
      } else {
        setStatus("success");
        setFeedback(data.message ?? "Subscribed!");
        setSubEmail("");
      }
    } catch {
      setStatus("error");
      setFeedback("Unable to subscribe right now.");
    }
  };

  return (
    <footer className="mt-auto bg-[#000000] text-zinc-300 print:hidden">
      {/* Top Support & Operating Hours Strip matching Jaibros */}
      <div className="border-b border-white/15">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFD400] font-mono text-sm font-black text-[#111827]">
              LC
            </div>
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                LIKEDESIGN <span className="text-[#FFD400]">CUTTERS</span>
              </p>
              <p className="text-xs text-zinc-400">
                Direct B2B &amp; B2C CNC Tooling Partner across India
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2 text-zinc-300">
              <Clock className="h-4 w-4 text-[#FFD400]" />
              <span>Operating Hours: {operatingHours}</span>
            </div>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                "Hello Likedesign Cutters Support, I need help with CNC tooling."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-bold text-[#052E16] hover:bg-[#22C55E]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main 4 Columns */}
      <div className="mx-auto max-w-7xl px-4 py-9">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Contact & Address */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Registered Office &amp; Hub
            </h4>
            <p className="text-xs leading-relaxed text-zinc-400">
              Likedesign Cutters Industrial Tooling Pvt. Ltd. supplies genuine
              ISO carbide inserts, DIN6499B ER collets, BT-40 holders, and
              calibrated metrology across 28 states &amp; 8 UTs.
            </p>
            <div className="space-y-2 text-xs text-zinc-300">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD400]" />
                <span>{address}</span>
              </p>
              <p className="flex items-center gap-2">
                <PhoneCall className="h-3.5 w-3.5 shrink-0 text-[#FFD400]" />
                <a
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  className="hover:text-[#FFD400]"
                >
                  {phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#FFD400]" />
                <a href={`mailto:${email}`} className="hover:text-[#FFD400]">
                  {email}
                </a>
              </p>
            </div>
          </div>

          {/* Column 2: Help & Policies */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Help &amp; Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/policies/privacy-policy" className="hover:text-[#FFD400]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/refund-cancellation" className="hover:text-[#FFD400]">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms-conditions" className="hover:text-[#FFD400]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/shipping-fee" className="hover:text-[#FFD400]">
                  Shipping &amp; Delivery Tiers
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#FFD400]">
                  Track Your Order (#LSC1001)
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#FFD400]">
                  My Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Our Company & Catalog */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Our Company
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about-us" className="hover:text-[#FFD400]">
                  About Likedesign Cutters
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:text-[#FFD400]">
                  Contact Us &amp; Support
                </Link>
              </li>
              <li>
                <Link href="/wholesale" className="hover:text-[#FFD400]">
                  Wholesale &amp; Bulk GST RFQ
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[#FFD400]">
                  CNC Technical Blog
                </Link>
              </li>
              <li>
                <Link href="/brands" className="hover:text-[#FFD400]">
                  Authorized Brands (A–Z)
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#FFD400]">
                  Customer Login / Register
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-[#FFD400]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter Signup with Rounded Pill Input */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Newsletter
            </h4>
            <p className="text-xs text-zinc-400">
              Sign up for exclusive offers, carbide grade updates, and B2B bulk
              price lists.
            </p>
            <form
              onSubmit={(e) => void handleSubscribe(e)}
              className="flex items-center rounded-full bg-white p-1"
            >
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="Your email"
                aria-label="Newsletter email"
                className="h-8 flex-1 min-w-0 bg-transparent px-3 text-xs text-[#111827] placeholder:text-[#6B7280] focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#FFD400] px-3.5 text-xs font-bold text-[#111827] hover:bg-[#F2C600] cursor-pointer shrink-0"
              >
                <Send className="h-3 w-3" />
                <span>Join</span>
              </button>
            </form>

            {feedback && (
              <p
                className={`flex items-center gap-1.5 text-[11px] ${
                  status === "success" ? "text-[#34D399]" : "text-[#FCA5A5]"
                }`}
              >
                {status === "success" && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                )}
                {feedback}
              </p>
            )}
          </div>
        </div>

        {/* Payment Methods Strip & Copyright */}
        <div className="mt-9 border-t border-white/15 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {PAYMENT_METHODS.map((method) =>
                method === "Razorpay.me" ? (
                  <a
                    key={method}
                    href={paymentLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={formatPaymentMethodLabel("RAZORPAY_LINK")}
                    className="rounded border border-[#FFD400]/50 bg-white/15 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide text-[#FFD400] hover:bg-white/25"
                  >
                    {method} ↗
                  </a>
                ) : (
                  <span
                    key={method}
                    className="rounded border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide text-white"
                  >
                    {method}
                  </span>
                )
              )}
            </div>
            <p className="text-[11px] text-zinc-400">
              Shipping: ≤₹500 (₹100) · ₹500–₹2,000 (₹50) · &gt;₹2,000 (FREE)
            </p>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 text-[11px] text-zinc-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} Likedesign Cutters Industrial Tooling
              Pvt. Ltd. All rights reserved.
            </p>
            <p>18% GST Tax Invoices · Genuine Industrial Supply</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
