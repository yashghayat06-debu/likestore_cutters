"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Truck,
  Clock,
  MapPin,
  ShieldCheck,
  ChevronDown,
  HelpCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const SHIPPING_FAQS = [
  {
    q: "How is my shipping fee calculated at checkout?",
    a: "Shipping is calculated strictly by order subtotal: up to ₹500 = ₹100 Standard; ₹500.01 to ₹2,000 = ₹50 Standard; above ₹2,000 = FREE Expedited Shipping across India.",
  },
  {
    q: "What is the estimated delivery transit timeline?",
    a: "Orders confirmed before 4:00 PM IST dispatch the same working day from New Delhi. Estimated delivery across India is 3–8 business days (1–3 days for major industrial metros).",
  },
  {
    q: "Are shipments insured against transit loss or damage?",
    a: "Yes. Every CNC tool holder, carbide insert box, and metrology instrument is insured in transit. Lost or damaged parcels are replaced 100% free of charge or fully refunded.",
  },
  {
    q: "When will I receive my AWB tracking number?",
    a: "Your BlueDart / Delhivery / DTDC AWB tracking ID is generated within 1–2 business days of order confirmation and can be tracked immediately on our /track-order page.",
  },
];

export default function ShippingFeePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-4xl space-y-6 px-4">
        <Card>
          <CardHeader>
            <h1 className="flex items-center gap-2 text-xl font-semibold leading-snug tracking-tight text-[#111827]">
              <Truck className="h-5 w-5 text-[#D97706]" />
              Pan-India Shipping Fee &amp; Insured Delivery Policy
            </h1>
          </CardHeader>
          <CardContent className="space-y-6 text-sm text-[#374151]">
            <p>
              All orders from Likestore Cutters follow deterministic tiered
              shipping based on your order subtotal:
            </p>

            <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#E5E7EB] bg-[#111827] text-white">
                  <tr>
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3">Order Subtotal Tier</th>
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3">Shipping Fee</th>
                    <th className="px-3 py-2.5 sm:px-4 sm:py-3">Service &amp; Transit Time</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  <tr className="border-b border-[#E5E7EB]">
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#111827]">
                      Up to ₹ 500.00
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-bold text-[#111827]">
                      ₹ 100.00
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                      Standard Shipping (3–8 Business Days)
                    </td>
                  </tr>
                  <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#111827]">
                      ₹ 500.01 – ₹ 2,000.00
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-bold text-[#111827]">
                      ₹ 50.00
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                      Standard Shipping (3–6 Business Days)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#065F46]">
                      Above ₹ 2,000.00
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-extrabold text-[#065F46]">
                      ₹ 0.00 (FREE)
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[#065F46]">
                      Free Expedited Shipping (1–5 Business Days)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-[#E5E7EB] bg-white p-4 text-xs">
                <Clock className="mb-2 h-4 w-4 text-[#D97706]" />
                <p className="font-bold text-[#111827]">3–8 Day Transit</p>
                <p className="mt-1 text-[#6B7280]">
                  Same-day dispatch before 4:00 PM IST; metro hubs in 1–3 days.
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E7EB] bg-white p-4 text-xs">
                <MapPin className="mb-2 h-4 w-4 text-[#D97706]" />
                <p className="font-bold text-[#111827]">28 States &amp; 8 UTs</p>
                <p className="mt-1 text-[#6B7280]">
                  Shipped via BlueDart, Delhivery &amp; DTDC from New Delhi.
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E7EB] bg-white p-4 text-xs">
                <ShieldCheck className="mb-2 h-4 w-4 text-[#D97706]" />
                <p className="font-bold text-[#111827]">
                  Insured &amp; Lost-Package Guarantee
                </p>
                <p className="mt-1 text-[#6B7280]">
                  100% free replacement if a shipment is lost or damaged in
                  transit.
                </p>
              </div>
            </div>

            {/* FAQ Accordion */}
            <div className="space-y-2.5 pt-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#111827]">
                <HelpCircle className="h-4 w-4 text-[#D97706]" />
                Shipping &amp; Delivery FAQs
              </h2>
              <div className="divide-y divide-[#E5E7EB] rounded-md border border-[#E5E7EB] bg-white">
                {SHIPPING_FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-[#111827] hover:bg-[#F9FAFB] cursor-pointer sm:text-sm"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-3 text-xs leading-relaxed text-[#4B5563]">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/collections/all">Browse Industrial Catalog</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/track-order">Track Existing Order</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
