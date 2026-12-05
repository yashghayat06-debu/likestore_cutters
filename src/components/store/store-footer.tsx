"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, PhoneCall, Mail, CheckCircle2, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function StoreFooter() {
  const [email, setEmail] = useState("");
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
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Invalid email address");
      } else {
        setStatus("success");
        setFeedback(data.message ?? "Subscribed!");
        setEmail("");
      }
    } catch {
      setStatus("error");
      setFeedback("Unable to subscribe right now.");
    }
  };

  return (
    <footer className="mt-auto border-t border-[#E5E7EB] bg-[#0F2942] text-slate-200 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:py-10">
        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Company Info & Industrial Address */}
          <div className="space-y-3">
            <div className="text-base font-extrabold tracking-tight text-white">
              LIKESTORE <span className="text-[#F59E0B]">CUTTERS</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              India&apos;s trusted B2B &amp; B2C industrial storefront for CNC
              carbide inserts, DIN6499B ER collets, BT-40 holders, solid carbide
              cutters, and Insize metrology instruments.
            </p>
            <div className="space-y-1.5 text-xs text-slate-300">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <span>
                  HMRPL Industrial Supply Hub, Plot 44 Okhla Phase III &amp;
                  Chawri Bazar, New Delhi - 110020
                </span>
              </p>
              <p className="flex items-center gap-2">
                <PhoneCall className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <a href="tel:+911145008800" className="hover:text-white">
                  +91-11-4500-8800
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <a
                  href="mailto:sales@jaibrosclone.com"
                  className="hover:text-white"
                >
                  sales@jaibrosclone.com
                </a>
              </p>
            </div>
          </div>

          {/* Column 2: Shop Categories */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Shop Categories
            </h4>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
              <li>
                <Link href="/categories/carbide-insert" className="hover:text-[#F59E0B]">
                  Carbide Insert
                </Link>
              </li>
              <li>
                <Link href="/categories/machine-tools-accessories" className="hover:text-[#F59E0B]">
                  ER Collets &amp; Nuts
                </Link>
              </li>
              <li>
                <Link href="/categories/carbide-cutters" className="hover:text-[#F59E0B]">
                  Carbide Cutters
                </Link>
              </li>
              <li>
                <Link href="/categories/drills" className="hover:text-[#F59E0B]">
                  U Drills &amp; Cobalt
                </Link>
              </li>
              <li>
                <Link href="/categories/measuring-instruments" className="hover:text-[#F59E0B]">
                  Measuring Tools
                </Link>
              </li>
              <li>
                <Link href="/categories/turning" className="hover:text-[#F59E0B]">
                  Boring &amp; Turning
                </Link>
              </li>
              <li>
                <Link href="/categories/hss-tools" className="hover:text-[#F59E0B]">
                  HSS Tools &amp; Taps
                </Link>
              </li>
              <li>
                <Link href="/categories/hand-tools" className="hover:text-[#F59E0B]">
                  Hand Tools
                </Link>
              </li>
              <li>
                <Link href="/categories/router-tools" className="hover:text-[#F59E0B]">
                  Router Tools
                </Link>
              </li>
              <li>
                <Link href="/categories/oils-cleaners" className="hover:text-[#F59E0B]">
                  Oils &amp; Cleaners
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/track-order" className="hover:text-[#F59E0B]">
                  Track your Order (#HMR1001)
                </Link>
              </li>
              <li>
                <Link href="/shipping-fee" className="hover:text-[#F59E0B]">
                  Shipping Fee &amp; Delivery Tiers
                </Link>
              </li>
              <li>
                <Link href="/wholesale" className="hover:text-[#F59E0B]">
                  Wholesale &amp; Bulk GST Quote
                </Link>
              </li>
              <li>
                <Link href="/collections/new-arrivals" className="hover:text-[#F59E0B]">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/deals" className="hover:text-[#F59E0B]">
                  Industrial Deals
                </Link>
              </li>
              <li>
                <Link href="/about-us" className="hover:text-[#F59E0B]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:text-[#F59E0B]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/policies" className="hover:text-[#F59E0B]">
                  Privacy &amp; 7-Day Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F59E0B]">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-[#F59E0B]">
                  Admin Portal Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter Signup & Payment Badges */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Industrial Catalog Alerts
            </h4>
            <p className="text-xs text-slate-300">
              Subscribe for new carbide grade launches, stock alerts, and B2B bulk pricing.
            </p>
            <form onSubmit={(e) => void handleSubscribe(e)} className="flex gap-1.5">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="workshop@company.in"
                aria-label="Newsletter email"
                className="h-9 border-white/20 bg-white text-xs text-[#111827]"
              />
              <Button
                type="submit"
                size="sm"
                disabled={status === "loading"}
                className="h-9 bg-[#F59E0B] px-3 text-[#111827] hover:bg-[#D97706] shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>

            {feedback && (
              <p
                className={`flex items-center gap-1.5 text-[11px] ${
                  status === "success" ? "text-[#34D399]" : "text-[#FCA5A5]"
                }`}
              >
                {status === "success" && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                {feedback}
              </p>
            )}

            <div className="pt-2">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Supported Indian Payments
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["UPI", "Visa", "Mastercard", "RuPay", "NetBanking"].map(
                  (method) => (
                    <span
                      key={method}
                      className="rounded border border-white/20 bg-white/10 px-2 py-1 font-mono text-[10px] font-bold tracking-wide text-white"
                    >
                      {method}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Jaibros | HMRPL Industrial Tooling. All
            rights reserved.
          </p>
          <p>
            Tiered Shipping: ≤₹500 (₹100) · ₹500–₹2,000 (₹50) · &gt;₹2,000 (Free)
          </p>
        </div>
      </div>
    </footer>
  );
}
